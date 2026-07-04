"""
YOLOv8 structural element detection.

IMPORTANT (documented honestly for the project report):
A generic YOLOv8 model pretrained on COCO does NOT have classes for
"column", "slab", "brickwork", etc. To truly detect construction-specific
elements, you need to fine-tune YOLOv8 on a labeled construction-phase
dataset (see dataset/README.md for the recommended labeling scheme).

This module is built so that swapping in a custom-trained model is a
one-line change (CUSTOM_WEIGHTS_PATH). Until then, it runs YOLOv8n
pretrained on COCO to detect generic objects useful as a proxy signal:
- "person"      -> worker presence / activity on site
- vehicle/truck  -> material delivery / equipment presence
- and returns bounding boxes for the visual overlay.

The detected_element_count returned is a stand-in signal for the
progress heuristic in progress_compare.py, and should be replaced with
real structural-class counts once a fine-tuned model is trained.
"""

import os
from ultralytics import YOLO

CUSTOM_WEIGHTS_PATH = os.environ.get("YOLO_CUSTOM_WEIGHTS")  # set once fine-tuned
DEFAULT_WEIGHTS = os.environ.get("YOLO_WEIGHTS", "yolov8n.pt")

_model_cache = {}


def _get_model(weights_path):
    if weights_path not in _model_cache:
        _model_cache[weights_path] = YOLO(weights_path)
    return _model_cache[weights_path]


def detect_elements(image_path: str, conf_threshold: float = 0.35):
    """
    Run detection on an image. Returns:
      {
        "elements": {"person": 2, "truck": 1, ...},
        "boxes": [{"class": "person", "conf": 0.87, "xyxy": [..]}],
        "count": 3,
        "model": "pretrained-coco" | "custom-construction"
      }
    """
    weights = CUSTOM_WEIGHTS_PATH if CUSTOM_WEIGHTS_PATH else DEFAULT_WEIGHTS
    model_label = "custom-construction" if CUSTOM_WEIGHTS_PATH else "pretrained-coco"

    model = _get_model(weights)
    results = model.predict(source=image_path, conf=conf_threshold, verbose=False)

    elements = {}
    boxes = []
    for r in results:
        for box in r.boxes:
            cls_id = int(box.cls[0])
            cls_name = model.names[cls_id]
            conf = float(box.conf[0])
            xyxy = [float(v) for v in box.xyxy[0]]

            elements[cls_name] = elements.get(cls_name, 0) + 1
            boxes.append({"class": cls_name, "conf": round(conf, 3), "xyxy": xyxy})

    return {
        "elements": elements,
        "boxes": boxes,
        "count": len(boxes),
        "model": model_label,
    }


# Structural classes expected once a custom model is trained -
# used elsewhere (progress heuristic, report generator) as reference
CONSTRUCTION_CLASSES = [
    "excavation", "foundation", "column", "beam", "slab",
    "brickwork", "plastering", "painting", "roofing", "finishing",
]
