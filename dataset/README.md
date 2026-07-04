# Dataset Guide (for a future custom-trained model)

This project ships **without** a custom-labeled construction-phase dataset — see the main README's "AI Model Notes" for why, and what runs instead.

If you want to extend this project with a real fine-tuned YOLOv8 model, here's the recommended path.

## Recommended class list

Matches the 10 phases named in the project brief:

```
0 excavation
1 foundation
2 column
3 beam
4 slab
5 brickwork
6 plastering
7 painting
8 roofing
9 finishing
```

## Labeling format

YOLOv8 expects YOLO-format `.txt` label files (one per image), each line:

```
<class_id> <x_center> <y_center> <width> <height>
```

All values normalized 0–1 relative to image dimensions. Tools like [Roboflow](https://roboflow.com) or [LabelImg](https://github.com/heartexlab/labelImg) export this format directly.

## Suggested folder layout

```
dataset/
├── images/
│   ├── train/
│   └── val/
├── labels/
│   ├── train/
│   └── val/
└── data.yaml
```

`data.yaml`:

```yaml
train: dataset/images/train
val: dataset/images/val
nc: 10
names: ['excavation','foundation','column','beam','slab','brickwork','plastering','painting','roofing','finishing']
```

## Getting real images

Options, roughly in order of practicality for a student project:
1. **Your own site visits** — the most reliable source if you have access to an active construction site (even a small one). 100–200 images per class is a reasonable starting target for a project-scale (not production-scale) model.
2. **Public datasets** — search for construction-site or building-progress datasets on Roboflow Universe or Kaggle; check the license before using.
3. **Synthetic/augmented data** — augmenting a small real set (rotation, brightness, crop) can stretch limited data, but won't substitute for real variety.

## Training command (once labeled)

```bash
pip install ultralytics
yolo train data=dataset/data.yaml model=yolov8n.pt epochs=100 imgsz=640
```

Then point `server/AI/YOLO/detect.py` at the resulting weights via the `YOLO_CUSTOM_WEIGHTS` environment variable — the code is already written to prefer a custom model when that variable is set.

## Being honest about this in your report/viva

It's completely normal for a final-year project to document "dataset collection and model fine-tuning" as future work rather than a finished deliverable — collecting a labeled construction dataset alone is often a multi-week effort. Presenting the OpenCV-based working system plus a clear, correct plan for the fine-tuned model is a stronger position than an unverifiable claim of high accuracy on a model that wasn't actually trained.
