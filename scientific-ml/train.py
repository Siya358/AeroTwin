
import os
import csv
import torch
import matplotlib.pyplot as plt

from pathlib import Path

from pinn_model import PINN
from heat_equation import exact_temperature

from collocation_points import (
    generate_collocation_points,
    generate_boundary_points,
    generate_initial_points
)

from physics_loss import (
    calculate_physics_loss,
    calculate_boundary_loss,
    calculate_initial_loss
)


def train():

    torch.manual_seed(42)

    model = PINN()

    optimizer = torch.optim.Adam(
        model.parameters(),
        lr=0.001
    )

    epochs = 5000

    project_root = Path(__file__).resolve().parent.parent
    checkpoint_dir = Path("checkpoints")
    results_dir = project_root / "results"

    checkpoint_dir.mkdir(exist_ok=True)
    results_dir.mkdir(exist_ok=True)

    # Store loss values from every epoch
    history = {
        "epoch": [],
        "total_loss": [],
        "physics_loss": [],
        "boundary_loss": [],
        "initial_loss": []
    }

    for epoch in range(epochs):

        physics_points = generate_collocation_points(512)
        boundary_points = generate_boundary_points(256)
        initial_points = generate_initial_points(256)

        initial_target = exact_temperature(
            initial_points[:, 0:1],
            initial_points[:, 1:2],
            initial_points[:, 2:3],
            initial_points[:, 3:4]
        )

        optimizer.zero_grad()

        physics_loss = calculate_physics_loss(
            model, physics_points
        )

        boundary_loss = calculate_boundary_loss(
            model, boundary_points
        )

        initial_loss = calculate_initial_loss(
            model, initial_points, initial_target
        )

        total_loss = (
            physics_loss + boundary_loss + initial_loss
        )

        total_loss.backward()
        optimizer.step()

        # Record losses
        history["epoch"].append(epoch + 1)
        history["total_loss"].append(total_loss.item())
        history["physics_loss"].append(physics_loss.item())
        history["boundary_loss"].append(boundary_loss.item())
        history["initial_loss"].append(initial_loss.item())

        if (epoch + 1) % 500 == 0:
            print(
                f"Epoch {epoch + 1}/{epochs} | "
                f"Total: {total_loss.item():.8f} | "
                f"Physics: {physics_loss.item():.8f} | "
                f"Boundary: {boundary_loss.item():.8f} | "
                f"Initial: {initial_loss.item():.8f}"
            )

    # Save trained model
    torch.save(
        model.state_dict(),
        checkpoint_dir / "pinn_model.pth"
    )

    # Save training history as CSV
    csv_path = results_dir / "training_history.csv"

    with open(csv_path, "w", newline="") as file:
        writer = csv.DictWriter(
            file,
            fieldnames=history.keys()
        )
        writer.writeheader()

        for i in range(epochs):
            writer.writerow({
                key: history[key][i]
                for key in history
            })

    # Plot convergence curves
    plt.figure(figsize=(12, 7))

    for key in [
        "total_loss",
        "physics_loss",
        "boundary_loss",
        "initial_loss"
    ]:
        plt.plot(
            history["epoch"],
            history[key],
            label=key.replace("_", " ").title()
        )

    plt.xlabel("Training Epoch")
    plt.ylabel("Loss")
    plt.title("AeroTwin PINN Training Convergence")
    plt.yscale("log")
    plt.legend()
    plt.grid(True, alpha=0.3)
    plt.tight_layout()

    graph_path = results_dir / "training_convergence.png"
    plt.savefig(graph_path, dpi=300)
    plt.close()

    print("\nTraining completed!")
    print("Model saved:", checkpoint_dir / "pinn_model.pth")
    print("Training history:", csv_path)
    print("Convergence graph:", graph_path)


if __name__ == "__main__":
    train()
