"""
Progress comparison engine using OpenCV.

Approach (no custom-trained model required):
1. Align images (ORB feature matching + homography) to correct for
   camera angle/position differences between capture sessions.
2. Compute a structural similarity (SSIM) map between the aligned
   previous and current images.
3. Threshold the SSIM difference to find "changed" regions -> these
   represent new construction activity (new walls, slabs, material, etc).
4. Combine the "changed area ratio" with YOLO-detected structural
   element counts (see AI/YOLO/detect.py) to estimate a progress %.

This is a heuristic, explainable pipeline suitable for a final-year
project. It does NOT require a labeled construction dataset to run,
unlike a fully custom-trained progress-classification model.
"""

import cv2
import numpy as np
from skimage.metrics import structural_similarity as ssim


def _align_images(img_current, img_previous, max_features=800, good_match_pct=0.15):
    """Align img_current onto img_previous using ORB + homography."""
    gray1 = cv2.cvtColor(img_previous, cv2.COLOR_BGR2GRAY)
    gray2 = cv2.cvtColor(img_current, cv2.COLOR_BGR2GRAY)

    orb = cv2.ORB_create(max_features)
    kp1, des1 = orb.detectAndCompute(gray1, None)
    kp2, des2 = orb.detectAndCompute(gray2, None)

    if des1 is None or des2 is None:
        return img_current  # fall back to unaligned image

    matcher = cv2.BFMatcher(cv2.NORM_HAMMING, crossCheck=False)
    matches = matcher.match(des1, des2)
    matches = sorted(matches, key=lambda m: m.distance)

    num_good = max(int(len(matches) * good_match_pct), 4)
    good_matches = matches[:num_good]

    if len(good_matches) < 4:
        return img_current

    pts1 = np.float32([kp1[m.queryIdx].pt for m in good_matches]).reshape(-1, 1, 2)
    pts2 = np.float32([kp2[m.trainIdx].pt for m in good_matches]).reshape(-1, 1, 2)

    h_matrix, _ = cv2.findHomography(pts2, pts1, cv2.RANSAC)
    if h_matrix is None:
        return img_current

    height, width = img_previous.shape[:2]
    aligned = cv2.warpPerspective(img_current, h_matrix, (width, height))
    return aligned


def compare_images(previous_path: str, current_path: str, diff_output_path: str):
    """
    Compare two site images and return a progress-change estimate.

    Returns a dict:
        change_pct        - percentage of the frame that changed
        diff_image_path    - path to the saved visual diff overlay
        ssim_score          - raw structural similarity score (0-1, 1 = identical)
    """
    img_prev = cv2.imread(previous_path)
    img_curr = cv2.imread(current_path)

    if img_prev is None or img_curr is None:
        raise ValueError("Could not read one or both images")

    # Resize current to match previous dimensions
    img_curr = cv2.resize(img_curr, (img_prev.shape[1], img_prev.shape[0]))

    aligned_curr = _align_images(img_curr, img_prev)

    gray_prev = cv2.cvtColor(img_prev, cv2.COLOR_BGR2GRAY)
    gray_curr = cv2.cvtColor(aligned_curr, cv2.COLOR_BGR2GRAY)

    score, diff = ssim(gray_prev, gray_curr, full=True)
    diff = (diff * 255).astype("uint8")

    # Threshold to find regions of significant change
    thresh = cv2.threshold(diff, 0, 255, cv2.THRESH_BINARY_INV | cv2.THRESH_OTSU)[1]
    thresh = cv2.dilate(thresh, np.ones((5, 5), np.uint8), iterations=2)

    contours, _ = cv2.findContours(thresh, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)

    changed_pixels = 0
    overlay = aligned_curr.copy()
    for c in contours:
        area = cv2.contourArea(c)
        if area < 150:  # ignore tiny noise regions
            continue
        changed_pixels += area
        x, y, w, h = cv2.boundingRect(c)
        cv2.rectangle(overlay, (x, y), (x + w, y + h), (0, 0, 255), 2)

    total_pixels = gray_prev.shape[0] * gray_prev.shape[1]
    change_pct = round((changed_pixels / total_pixels) * 100, 2)

    cv2.imwrite(diff_output_path, overlay)

    return {
        "change_pct": min(change_pct, 100.0),
        "ssim_score": round(float(score), 4),
        "diff_image_path": diff_output_path,
    }


def estimate_progress_pct(change_pct: float, previous_progress_pct: float,
                           detected_element_count: int, elements_expected: int = 10):
    """
    Combine structural change ratio + detected element count into a
    single cumulative progress percentage.

    This is a heuristic weighting, documented here for the project report:
      - 60% weight: cumulative structural change area (capped, since a
        single image comparison rarely shows the whole building at once)
      - 40% weight: proportion of expected structural element classes
        detected so far (excavation, foundation, column, beam, slab,
        brickwork, plastering, painting, roofing, finishing = 10 classes)
    """
    change_component = min(change_pct * 2, 100)  # amplify since change_pct
                                                    # is per-frame, not cumulative
    element_component = min((detected_element_count / elements_expected) * 100, 100)

    incremental = 0.6 * change_component + 0.4 * element_component
    new_progress = previous_progress_pct + (incremental * 0.15)  # smooth increments
    return round(min(new_progress, 100.0), 2)
