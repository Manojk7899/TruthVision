"""
TruthVision Google Colab Training Script
Trains the Temporal Video Transformer with Attention-Diversity Loss on GPU
and exports the deployment bundle (truthvision_weights.pkl + config.json).
"""

import os
import json
import argparse
from pathlib import Path
import torch
from torch.utils.data import DataLoader, random_split
from torch.optim import AdamW
from torch.optim.lr_scheduler import CosineAnnealingLR
from sklearn.metrics import roc_auc_score, accuracy_score, precision_recall_fscore_support
import numpy as np

import sys
# Add project root to sys.path so truthvision_ml can be imported cleanly
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from truthvision_ml.model import TruthVisionModel
from truthvision_ml.losses import TruthVisionCriterion
from training.dataset import TruthVisionVideoDataset


def train_epoch(model, loader, optimizer, criterion, device):
    model.train()
    total_loss, total_cls, total_div = 0.0, 0.0, 0.0
    all_preds, all_targets = [], []

    for pixel_values, targets in loader:
        pixel_values = pixel_values.to(device)
        targets = targets.to(device)

        optimizer.zero_grad()
        # Request attention weights to compute Attention-Diversity Loss
        logits, attn_weights = model(pixel_values=pixel_values, return_attention=True)

        loss_dict = criterion(logits, targets, attention_weights=attn_weights)
        loss = loss_dict["loss"]

        loss.backward()
        torch.nn.utils.clip_grad_norm_(model.parameters(), max_norm=1.0)
        optimizer.step()

        total_loss += loss.item() * len(targets)
        total_cls += loss_dict["cls_loss"].item() * len(targets)
        total_div += loss_dict["div_loss"].item() * len(targets)

        preds = logits.argmax(dim=-1).detach().cpu().numpy()
        all_preds.extend(preds)
        all_targets.extend(targets.cpu().numpy())

    n = len(loader.dataset)
    acc = accuracy_score(all_targets, all_preds)
    return total_loss / n, total_cls / n, total_div / n, acc


@torch.no_grad()
def evaluate(model, loader, device):
    model.eval()
    all_targets, all_probs, all_preds = [], [], []

    for pixel_values, targets in loader:
        pixel_values = pixel_values.to(device)
        logits, _ = model(pixel_values=pixel_values, return_attention=False)
        probs = torch.softmax(logits, dim=-1)[:, 1].cpu().numpy()  # Fake class prob
        preds = logits.argmax(dim=-1).cpu().numpy()

        all_probs.extend(probs)
        all_preds.extend(preds)
        all_targets.extend(targets.numpy())

    acc = accuracy_score(all_targets, all_preds)
    try:
        auc = roc_auc_score(all_targets, all_probs)
    except Exception:
        auc = 0.5  # Fallback if only 1 class present in evaluation batch

    precision, recall, f1, _ = precision_recall_fscore_support(
        all_targets, all_preds, average="binary", zero_division=0
    )

    return {"accuracy": acc, "auc": auc, "precision": precision, "recall": recall, "f1": f1}


def main():
    parser = argparse.ArgumentParser(description="TruthVision Colab Training")
    parser.add_argument("--data_dir", type=str, required=True, help="Path to dataset with real/ and fake/ folders")
    parser.add_argument("--output_dir", type=str, default="./output_artifacts", help="Folder to save trained artifacts")
    parser.add_argument("--epochs", type=int, default=15, help="Number of training epochs")
    parser.add_argument("--batch_size", type=int, default=4, help="Batch size (GPU dependent)")
    parser.add_argument("--lr", type=float, default=1e-4, help="Learning rate for Transformer")
    parser.add_argument("--lambda_div", type=float, default=0.1, help="Attention-Diversity loss weight")
    parser.add_argument("--num_frames", type=int, default=64, help="Sampled frames per video")
    args = parser.parse_args()

    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    print(f"[TruthVision] Training on device: {device}")

    out_dir = Path(args.output_dir)
    out_dir.mkdir(parents=True, exist_ok=True)

    # 1. Configuration
    config = {
        "model_version": "truthvision_v1",
        "num_classes": 2,
        "num_frames": args.num_frames,
        "image_size": 384,
        "backbone": "google/siglip-so400m-patch14-384",
        "feature_dim": 1152,
        "transformer_layers": 4,
        "transformer_heads": 8,
        "transformer_dim_feedforward": 2048,
        "dropout": 0.1,
        "pooling": "mean"
    }

    # 2. Dataset and Split
    full_dataset = TruthVisionVideoDataset(dataset_dir=args.data_dir, num_frames=args.num_frames)
    val_size = max(1, int(0.2 * len(full_dataset)))
    train_size = len(full_dataset) - val_size
    train_ds, val_ds = random_split(full_dataset, [train_size, val_size])

    train_loader = DataLoader(train_ds, batch_size=args.batch_size, shuffle=True, num_workers=2)
    val_loader = DataLoader(val_ds, batch_size=args.batch_size, shuffle=False, num_workers=2)

    print(f"[TruthVision] Loaded {len(full_dataset)} videos (Train: {train_size}, Val: {val_size})")

    # 3. Model & Loss Initialization
    model = TruthVisionModel(config, load_backbone=True).to(device)

    # Train only the temporal Transformer and classification head (freeze SigLIP backbone)
    trainable_params = [p for p in model.transformer.parameters() if p.requires_grad]
    optimizer = AdamW(trainable_params, lr=args.lr, weight_decay=1e-2)
    scheduler = CosineAnnealingLR(optimizer, T_max=args.epochs)
    criterion = TruthVisionCriterion(lambda_div=args.lambda_div)

    best_auc = 0.0
    best_weights_path = out_dir / "truthvision_weights.pkl"

    # 4. Training Loop
    for epoch in range(1, args.epochs + 1):
        loss, cls_loss, div_loss, train_acc = train_epoch(model, train_loader, optimizer, criterion, device)
        val_metrics = evaluate(model, val_loader, device)
        scheduler.step()

        print(
            f"Epoch [{epoch:02d}/{args.epochs:02d}] "
            f"Loss: {loss:.4f} (Cls: {cls_loss:.4f}, Div: {div_loss:.4f}) | "
            f"Train Acc: {train_acc:.3f} | "
            f"Val Acc: {val_metrics['accuracy']:.3f} | "
            f"Val AUC: {val_metrics['auc']:.3f}"
        )

        if val_metrics["auc"] >= best_auc:
            best_auc = val_metrics["auc"]
            # Save state_dict in .pkl format for download to laptop
            torch.save(model.state_dict(), best_weights_path)
            print(f"  -> Saved new best checkpoint to {best_weights_path} (AUC: {best_auc:.3f})")

    # 5. Export configuration and label mapping alongside the weights
    with open(out_dir / "config.json", "w", encoding="utf-8") as f:
        json.dump(config, f, indent=2)

    with open(out_dir / "labels.json", "w", encoding="utf-8") as f:
        json.dump({"0": "REAL", "1": "FAKE"}, f, indent=2)

    print(f"\n[TruthVision Training Complete!]")
    print(f"Artifacts ready for download in '{out_dir}':")
    print(f"  - truthvision_weights.pkl")
    print(f"  - config.json")
    print(f"  - labels.json")
    print("Download these 3 files and place them into your local 'AI_model_Backend/artifacts/' directory.")


if __name__ == "__main__":
    main()
