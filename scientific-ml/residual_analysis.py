
"""Analyze the distribution of PDE residuals in a trained AeroTwin PINN."""

import json
import torch
import matplotlib.pyplot as plt

from pathlib import Path
from pinn_model import PINN
from heat_equation import ALPHA


def calculate_residual(model, points):
    """Calculate pointwise residual of the 3D heat equation."""

    points = points.clone().detach().requires_grad_(True)

    u = model(points)

    derivatives = torch.autograd.grad(
        u.sum(),
        points,
        create_graph=True
    )[0]

    u_t = derivatives[:, 3:4]

    second_derivatives = []

    for i in range(3):
        second = torch.autograd.grad(
            derivatives[:, i].sum(),
            points,
            create_graph=True
        )[0][:, i:i + 1]

        second_derivatives.append(second)

    laplacian = sum(second_derivatives)

    residual = u_t - ALPHA * laplacian

    return residual.detach()


def main():

    torch.manual_seed(2026)

    base_dir = Path(__file__).resolve().parent
    project_dir = base_dir.parent

    checkpoint = base_dir / "checkpoints" / "pinn_model.pth"
    results_dir = project_dir / "results"
    results_dir.mkdir(exist_ok=True)

    if not checkpoint.exists():
        raise FileNotFoundError(
            f"Trained checkpoint not found: {checkpoint}"
        )

    model = PINN()

    model.load_state_dict(
        torch.load(checkpoint, map_location="cpu")
    )

    model.eval()

    # Independent points: not used for model training
    points = torch.rand(2000, 4)

    residual_batches = []

    # Process in smaller batches to control memory usage
    for batch in points.split(200):

        residual = calculate_residual(model, batch)
        residual_batches.append(residual)

    residuals = torch.cat(residual_batches).flatten()

    absolute_residuals = residuals.abs()

    metrics = {
        "number_of_points": len(residuals),
        "residual_mse": torch.mean(residuals ** 2).item(),
        "mean_absolute_residual": absolute_residuals.mean().item(),
        "maximum_absolute_residual": absolute_residuals.max().item(),
        "residual_standard_deviation": residuals.std().item(),
        "residual_95th_percentile": torch.quantile(
            absolute_residuals, 0.95
        ).item()
    }

    # Save numerical results
    output_json = results_dir / "residual_analysis.json"

    with open(output_json, "w") as file:
        json.dump(metrics, file, indent=4)

    # Visualize absolute residual distribution
    plt.figure(figsize=(9, 6))

    plt.hist(
        absolute_residuals.numpy(),
        bins=40,
        edgecolor="black"
    )

    plt.xlabel("Absolute PDE Residual")
    plt.ylabel("Frequency")
    plt.title("AeroTwin PINN Residual Distribution")
    plt.grid(alpha=0.25)
    plt.tight_layout()

    graph_path = results_dir / "residual_distribution.png"
    plt.savefig(graph_path, dpi=300)
    plt.close()

    print("\nPDE Residual Analysis")
    print("--------------------")

    for key, value in metrics.items():
        print(f"{key}: {value}")

    print("\nSaved:", output_json)
    print("Graph:", graph_path)


if __name__ == "__main__":
    main()
