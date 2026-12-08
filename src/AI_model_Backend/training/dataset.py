"""
TruthVision Training Dataset Module
Loads videos, extracts frames, and formats batches for training and evaluation.
"""

import os
from pathlib import Path
from typing import List, Tuple, Optional
import torch
from torch.utils.data import Dataset
import numpy as np

from truthvision_ml.frame_extractor import extract_frames
from truthvision_ml.preprocessor import VideoFramePreprocessor


class TruthVisionVideoDataset(Dataset):
    """
    Dataset that loads video paths, samples frames, and prepares tensors for training.

    Expected directory structure (or pass video_paths and labels explicitly):
        dataset_dir/
            real/
                video1.mp4
                video2.mp4
            fake/
                video3.mp4
                video4.mp4
    """

    def __init__(
        self,
        dataset_dir: Optional[str] = None,
        video_paths: Optional[List[str]] = None,
        labels: Optional[List[int]] = None,
        num_frames: int = 64,
        image_size: int = 384,
        backbone_name: Optional[str] = "google/siglip-so400m-patch14-384"
    ):
        self.num_frames = num_frames
        self.samples: List[Tuple[str, int]] = []
        self.preprocessor = VideoFramePreprocessor(image_size=image_size, backbone_name=backbone_name)

        if dataset_dir:
            self._load_from_dir(dataset_dir)
        elif video_paths and labels:
            if len(video_paths) != len(labels):
                raise ValueError("video_paths and labels must have identical length")
            self.samples = list(zip(video_paths, labels))
        else:
            raise ValueError("Must provide either dataset_dir or (video_paths, labels)")

    def _load_from_dir(self, dataset_dir: str):
        root = Path(dataset_dir)
        real_dir = root / "real"
        fake_dir = root / "fake"

        valid_extensions = {".mp4", ".avi", ".mov", ".mkv", ".webm"}

        if real_dir.exists():
            for p in real_dir.iterdir():
                if p.suffix.lower() in valid_extensions:
                    self.samples.append((str(p), 0))  # 0 = REAL

        if fake_dir.exists():
            for p in fake_dir.iterdir():
                if p.suffix.lower() in valid_extensions:
                    self.samples.append((str(p), 1))  # 1 = FAKE

    def __len__(self) -> int:
        return len(self.samples)

    def __getitem__(self, idx: int) -> Tuple[torch.Tensor, int]:
        video_path, label = self.samples[idx]

        try:
            frames = extract_frames(video_path, target_frames=self.num_frames)
            # Tensor shape: (num_frames, 3, H, W)
            pixel_tensor = self.preprocessor.preprocess_frames(frames, device=torch.device("cpu"))
        except Exception as e:
            # Fallback to zero tensor if video is corrupt during training
            print(f"[Warning] Failed to read {video_path}: {e}")
            pixel_tensor = torch.zeros((self.num_frames, 3, self.preprocessor.image_size, self.preprocessor.image_size))

        return pixel_tensor, label
