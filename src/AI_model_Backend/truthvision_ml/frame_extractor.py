"""
TruthVision Frame Extractor Module
Handles decoding video files and sampling a fixed number of frames (default 64) uniformly.
"""

import os
from typing import List, Optional
import cv2
import numpy as np


class FrameExtractionError(Exception):
    """Raised when video decoding or frame extraction fails."""
    pass


def extract_frames(
    video_path: str,
    target_frames: int = 64
) -> List[np.ndarray]:
    """
    Extracts exactly `target_frames` from a video file using uniform sampling.

    Args:
        video_path: Absolute or relative path to the video file.
        target_frames: Number of frames to extract (default: 64).

    Returns:
        List of RGB NumPy arrays representing the sampled frames, each of shape (H, W, 3),
        dtype uint8 (0-255).

    Raises:
        FileNotFoundError: If the video path does not exist.
        FrameExtractionError: If the video cannot be opened or contains zero decodable frames.
    """
    if not os.path.exists(video_path):
        raise FileNotFoundError(f"Video file not found at: {video_path}")

    cap = cv2.VideoCapture(video_path)
    if not cap.isOpened():
        raise FrameExtractionError(f"Could not open video file: {video_path}")

    total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    fps = cap.get(cv2.CAP_PROP_FPS)

    # Some codecs / containers report 0 or negative frame count
    if total_frames <= 0:
        # Fallback: read frame-by-frame
        all_frames = []
        while True:
            ret, frame = cap.read()
            if not ret or frame is None:
                break
            frame_rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            all_frames.append(frame_rgb)
        cap.release()

        if len(all_frames) == 0:
            raise FrameExtractionError(f"No decodable frames found in {video_path}")

        return _sample_from_list(all_frames, target_frames)

    # Compute uniformly spaced frame indices
    if total_frames >= target_frames:
        indices = np.linspace(0, total_frames - 1, num=target_frames, dtype=int)
    else:
        # If video is shorter than target_frames, sample all and pad by looping
        indices = np.array([i % total_frames for i in range(target_frames)], dtype=int)

    extracted_frames = []
    for idx in indices:
        cap.set(cv2.CAP_PROP_POS_FRAMES, int(idx))
        ret, frame = cap.read()
        if ret and frame is not None:
            frame_rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            extracted_frames.append(frame_rgb)
        else:
            # If seek fails, reuse the last extracted frame or try sequential read
            if extracted_frames:
                extracted_frames.append(extracted_frames[-1].copy())
            else:
                # Seek failed on first frame; fallback to reading sequentially
                cap.set(cv2.CAP_PROP_POS_FRAMES, 0)
                ret_seq, frame_seq = cap.read()
                if ret_seq and frame_seq is not None:
                    extracted_frames.append(cv2.cvtColor(frame_seq, cv2.COLOR_BGR2RGB))

    cap.release()

    if len(extracted_frames) == 0:
        raise FrameExtractionError(f"Failed to decode frames from: {video_path}")

    # Ensure exactly target_frames by padding if needed
    while len(extracted_frames) < target_frames:
        extracted_frames.append(extracted_frames[-1].copy())

    return extracted_frames[:target_frames]


def _sample_from_list(frames: List[np.ndarray], target_frames: int) -> List[np.ndarray]:
    """Uniformly samples target_frames from an in-memory list of frames."""
    n = len(frames)
    if n >= target_frames:
        indices = np.linspace(0, n - 1, num=target_frames, dtype=int)
        return [frames[i] for i in indices]
    else:
        # Loop / repeat frames until target_frames is reached
        return [frames[i % n] for i in range(target_frames)]
