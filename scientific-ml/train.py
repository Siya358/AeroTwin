
import os
import torch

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

    os.makedirs("checkpoints", exist_ok=True)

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
            physics_loss
            + boundary_loss
            + initial_loss
        )

        total_loss.backward()

        optimizer.step()

        if (epoch + 1) % 500 == 0:

            print(
                f"Epoch {epoch + 1}/{epochs} | "
                f"Total Loss: {total_loss.item():.8f} | "
                f"Physics Loss: {physics_loss.item():.8f} | "
                f"Boundary Loss: {boundary_loss.item():.8f} | "
                f"Initial Loss: {initial_loss.item():.8f}"
            )

    torch.save(
        model.state_dict(),
        "checkpoints/pinn_model.pth"
    )

    print("\nTraining completed!")
    print("Model saved successfully.")


if __name__ == "__main__":
    train()
