"""
Unit test for Frame Extractor module.
Creates a small synthetic video, verifies 64 frames uniform sampling and tensor properties.
"""

import os
import tempfile
import cv2
import numpy as np
import sys
from pathlib import Path

# Add project root to sys.path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from truthvision_ml.frame_extractor import extract_frames


def create_dummy_video(filename: str, num_frames: int = 30, width: int = 128, height: int = 128):
    """Generates a small valid MP4 test video."""
    fourcc = cv2.VideoWriter_fourcc(*"mp4v")
    out = cv2.VideoWriter(filename, fourcc, 15.0, (width, height))
    for i in range(num_frames):
        # Generate random colored frame
        frame = np.full((height, width, 3), fill_value=(i * 8) % 255, dtype=np.uint8)
        out.write(frame)
    out.release()


def test_uniform_64_frame_sampling():
    with tempfile.NamedTemporaryFile(suffix=".mp4", delete=False) as tmp:
        tmp_video_path = tmp.name

    try:
        # Create a 30-frame video
        create_dummy_video(tmp_video_path, num_frames=30)

        # Extract 64 frames
        frames = extract_frames(tmp_video_path, target_frames=64)

        assert len(frames) == 64, f"Expected 64 frames, got {len(frames)}"
        assert isinstance(frames[0], np.ndarray), "Extracted frames should be NumPy arrays"
        assert frames[0].shape == (128, 128, 3), f"Unexpected frame shape: {frames[0].shape}"
        assert frames[0].dtype == np.uint8, "Frames must be uint8"
        print("[PASS] test_uniform_64_frame_sampling passed successfully!")

    finally:
        if os.path.exists(tmp_video_path):
            os.remove(tmp_video_path)


if __name__ == "__main__":
    test_uniform_64_frame_sampling()
