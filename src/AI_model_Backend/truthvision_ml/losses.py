"""
TruthVision Losses Module
Implements Attention-Diversity Loss and combined training objectives.
"""

import torch
import torch.nn as nn
import torch.nn.functional as F
from typing import Optional


class AttentionDiversityLoss(nn.Module):
    """
    Attention-Diversity Loss encourages multi-head attention heads to focus
    on diverse temporal patterns rather than collapsing into identical representations.

    Given attention weights of shape (Batch, Heads, Seq_Len, Seq_Len) or (Batch, Heads, Seq_Len),
    it computes the pairwise cosine similarity between attention heads and penalizes
    redundancy.
    """

    def __init__(self, eps: float = 1e-8):
        super().__init__()
        self.eps = eps

    def forward(self, attention_weights: torch.Tensor) -> torch.Tensor:
        """
        Args:
            attention_weights: Tensor of shape (B, H, S, S) or (B, H, S),
                               where B=batch size, H=num heads, S=sequence length.

        Returns:
            Scalar tensor representing the attention diversity penalty (lower means more diverse).
        """
        # If attention has 4 dimensions (B, H, S, S), flatten spatial/temporal dims -> (B, H, S*S)
        if attention_weights.dim() == 4:
            b, h, s1, s2 = attention_weights.shape
            attn_flat = attention_weights.view(b, h, -1)
        elif attention_weights.dim() == 3:
            b, h, s = attention_weights.shape
            attn_flat = attention_weights
        else:
            raise ValueError(
                f"Expected attention weights with 3 or 4 dimensions, got {attention_weights.dim()}"
            )

        if h <= 1:
            # Cannot compute diversity with only 1 head
            return torch.tensor(0.0, device=attention_weights.device)

        # L2-normalize each head's attention vector: shape (B, H, D_flat)
        attn_norm = F.normalize(attn_flat, p=2, dim=-1, eps=self.eps)

        # Pairwise cosine similarity matrix across heads: (B, H, H)
        sim_matrix = torch.bmm(attn_norm, attn_norm.transpose(1, 2))

        # We want to minimize off-diagonal elements (similarity between different heads i != j)
        # Identity matrix for heads: (H, H)
        eye = torch.eye(h, device=attention_weights.device).unsqueeze(0)  # (1, H, H)

        # Off-diagonal similarity
        off_diag = sim_matrix * (1.0 - eye)

        # Average off-diagonal similarity: sum / (H * (H - 1))
        num_pairs = h * (h - 1)
        diversity_loss = off_diag.sum(dim=(1, 2)) / num_pairs

        return diversity_loss.mean()


class TruthVisionCriterion(nn.Module):
    """
    Combined loss for TruthVision training:
    L_total = CrossEntropyLoss + lambda_div * AttentionDiversityLoss
    """

    def __init__(self, lambda_div: float = 0.1, label_smoothing: float = 0.0):
        super().__init__()
        self.lambda_div = lambda_div
        self.cls_loss = nn.CrossEntropyLoss(label_smoothing=label_smoothing)
        self.div_loss = AttentionDiversityLoss()

    def forward(
        self,
        logits: torch.Tensor,
        targets: torch.Tensor,
        attention_weights: Optional[torch.Tensor] = None
    ) -> dict:
        """
        Args:
            logits: Predicted class logits of shape (B, num_classes).
            targets: Ground-truth class labels of shape (B).
            attention_weights: Optional attention weights tensor from the Transformer.

        Returns:
            Dictionary containing 'loss', 'cls_loss', and 'div_loss'.
        """
        c_loss = self.cls_loss(logits, targets)

        d_loss = torch.tensor(0.0, device=logits.device)
        if attention_weights is not None and self.lambda_div > 0:
            d_loss = self.div_loss(attention_weights)

        total_loss = c_loss + (self.lambda_div * d_loss)

        return {
            "loss": total_loss,
            "cls_loss": c_loss.detach(),
            "div_loss": d_loss.detach()
        }
