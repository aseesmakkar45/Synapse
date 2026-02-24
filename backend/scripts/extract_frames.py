"""
extract_frames.py

Extracts frames from raw cricket videos for YOLO dataset annotation.
Samples frames evenly to ensure diversity across the highlight reels.
"""
import cv2
import os
import glob
from pathlib import Path

# Configuration
INPUT_DIR = r"c:\Users\HP\Desktop\ABCD\Videos"
OUTPUT_DIR = r"c:\Users\HP\Desktop\ABCD\backend\data\cricket_dataset\images\raw"
FRAMES_PER_VIDEO = 500  # Target frames to extract from each video
TARGET_WIDTH = 1280
TARGET_HEIGHT = 720

def setup_output_dir():
    os.makedirs(OUTPUT_DIR, exist_ok=True)
    print(f"Output directory ready: {OUTPUT_DIR}")

def extract_frames_from_video(video_path, video_id):
    cap = cv2.VideoCapture(video_path)
    if not cap.isOpened():
        print(f"Error opening video file: {video_path}")
        return 0

    total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    fps = cap.get(cv2.CAP_PROP_FPS)
    duration = total_frames / fps if fps > 0 else 0
    
    print(f"Processing {os.path.basename(video_path)} | Total Frames: {total_frames} | Duration: {duration:.1f}s")

    # If the video is shorter than our target frame count, take all frames
    # Otherwise, calculate step size to distribute evenly
    if total_frames <= FRAMES_PER_VIDEO:
        step = 1
    else:
        step = total_frames // FRAMES_PER_VIDEO

    extracted_count = 0
    frame_idx = 0
    
    while True:
        ret, frame = cap.read()
        if not ret:
            break
            
        if frame_idx % step == 0 and extracted_count < FRAMES_PER_VIDEO:
            # Resize frame to standard 720p resolution for YOLO training
            resized = cv2.resize(frame, (TARGET_WIDTH, TARGET_HEIGHT))
            
            # Save frame
            out_path = os.path.join(OUTPUT_DIR, f"vid{video_id}_f{frame_idx:05d}.jpg")
            cv2.imwrite(out_path, resized, [cv2.IMWRITE_JPEG_QUALITY, 95])
            extracted_count += 1
            
            if extracted_count % 100 == 0:
                print(f"  Extracted {extracted_count}/{FRAMES_PER_VIDEO} frames...")
                
        frame_idx += 1

    cap.release()
    print(f"Finished {os.path.basename(video_path)}: Extracted {extracted_count} frames.")
    return extracted_count

def main():
    setup_output_dir()
    
    video_files = glob.glob(os.path.join(INPUT_DIR, "*.mp4"))
    if not video_files:
        print(f"No MP4 files found in {INPUT_DIR}")
        return
        
    print(f"Found {len(video_files)} video files. Target: {FRAMES_PER_VIDEO} frames per video.\n")
    
    total_extracted = 0
    for idx, vid_path in enumerate(video_files, start=1):
        count = extract_frames_from_video(vid_path, idx)
        total_extracted += count
        
    print(f"\nExtraction Complete! Total frames extracted: {total_extracted}")
    print(f"Images saved to: {OUTPUT_DIR}")
    print("Next step: Upload these images to Roboflow/CVAT for annotation.")

if __name__ == "__main__":
    main()
