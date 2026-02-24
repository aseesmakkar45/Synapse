"""
auto_annotate.py

Uses pre-trained YOLOv8 to auto-generate bounding box annotations
for all extracted cricket frames. Detects "person" and "sports ball"
and writes YOLO-format .txt label files.

After running this script:
  - Upload both images/ and labels/ to Roboflow
  - Re-classify "person" (class 0) boxes into fielder/batter/bowler/etc.
  - The tedious box-drawing is already done for you!
"""
import os
import sys
import glob
from pathlib import Path

# ── Configuration ──────────────────────────────────────────────────
IMAGES_DIR = r"c:\Users\HP\Desktop\ABCD\backend\data\cricket_dataset\images"
LABELS_DIR = r"c:\Users\HP\Desktop\ABCD\backend\data\cricket_dataset\labels\raw"

# Pre-trained COCO classes we care about:
#   0  = person       -> we write as class 0 (will become fielder/batter/bowler/keeper/umpire)
#   32 = sports ball  -> we write as class 5 (ball in our cricket ontology)
# Everything else is ignored.

COCO_PERSON_ID = 0
COCO_SPORTSBALL_ID = 32

# Our cricket class mapping (what we write to label files)
CRICKET_PERSON_CLASS = 0      # Generic "person" - user will re-classify in Roboflow
CRICKET_BALL_CLASS = 5        # Ball

CONFIDENCE_THRESHOLD = 0.25   # Minimum confidence to keep a detection
MODEL_NAME = "yolov8m.pt"     # Medium model for better accuracy
# ──────────────────────────────────────────────────────────────────


def main():
    # Lazy import so the script fails fast on config errors
    from ultralytics import YOLO

    os.makedirs(LABELS_DIR, exist_ok=True)

    # Find all images (search recursively in subdirectories too)
    image_files = sorted(
        glob.glob(os.path.join(IMAGES_DIR, "**", "*.jpg"), recursive=True)
        + glob.glob(os.path.join(IMAGES_DIR, "**", "*.png"), recursive=True)
        + glob.glob(os.path.join(IMAGES_DIR, "*.jpg"))
        + glob.glob(os.path.join(IMAGES_DIR, "*.png"))
    )
    # Deduplicate
    image_files = sorted(set(image_files))

    if not image_files:
        print(f"No images found in {IMAGES_DIR}")
        sys.exit(1)

    print(f"Found {len(image_files)} images to auto-annotate.")
    print(f"Loading model: {MODEL_NAME} (this may download ~50MB on first run)...\n")

    model = YOLO(MODEL_NAME)

    total_persons = 0
    total_balls = 0
    skipped = 0

    for i, img_path in enumerate(image_files, 1):
        # Run inference (single image, no display)
        results = model.predict(
            source=img_path,
            conf=CONFIDENCE_THRESHOLD,
            verbose=False,
            device="cpu",
        )

        result = results[0]
        img_w, img_h = result.orig_shape[1], result.orig_shape[0]

        lines = []
        frame_persons = 0
        frame_balls = 0

        for box in result.boxes:
            cls_id = int(box.cls[0])
            conf = float(box.conf[0])

            # Filter: only keep person and sports ball
            if cls_id == COCO_PERSON_ID:
                cricket_cls = CRICKET_PERSON_CLASS
                frame_persons += 1
            elif cls_id == COCO_SPORTSBALL_ID:
                cricket_cls = CRICKET_BALL_CLASS
                frame_balls += 1
            else:
                continue

            # Convert from xyxy (pixel) to YOLO format (cx, cy, w, h) normalized
            x1, y1, x2, y2 = box.xyxy[0].tolist()
            cx = ((x1 + x2) / 2) / img_w
            cy = ((y1 + y2) / 2) / img_h
            w = (x2 - x1) / img_w
            h = (y2 - y1) / img_h

            # Clamp to [0, 1]
            cx = max(0, min(1, cx))
            cy = max(0, min(1, cy))
            w = max(0, min(1, w))
            h = max(0, min(1, h))

            lines.append(f"{cricket_cls} {cx:.6f} {cy:.6f} {w:.6f} {h:.6f}")

        # Write label file
        label_name = Path(img_path).stem + ".txt"
        label_path = os.path.join(LABELS_DIR, label_name)

        if lines:
            with open(label_path, "w") as f:
                f.write("\n".join(lines) + "\n")
        else:
            # Write empty file (no detections = background/negative sample)
            with open(label_path, "w") as f:
                pass
            skipped += 1

        total_persons += frame_persons
        total_balls += frame_balls

        if i % 50 == 0 or i == len(image_files):
            print(f"  Processed {i}/{len(image_files)} images...")

    print(f"\n--- Auto-Annotation Complete ---")
    print(f"Total images processed : {len(image_files)}")
    print(f"Total person boxes     : {total_persons}")
    print(f"Total ball boxes       : {total_balls}")
    print(f"Empty (no detections)  : {skipped}")
    print(f"Labels saved to        : {LABELS_DIR}")
    print(f"\nClass mapping in label files:")
    print(f"  0 = person (re-classify to: fielder/batter/bowler/wicketkeeper/umpire)")
    print(f"  5 = ball")
    print(f"\nNext steps:")
    print(f"  1. Upload images/ and labels/ folders to Roboflow")
    print(f"  2. In Roboflow, re-classify class 0 boxes into specific cricket roles")
    print(f"  3. Export dataset in YOLOv8 format for training")


if __name__ == "__main__":
    main()
