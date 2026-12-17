
import torch

from pinn_model import PINN

from heat_equation import (
    exact_temperature,
    denormalize_temperature
)

from collocation_points import generate_collocation_points

from physics_loss import calculate_physics_loss


def evaluate():

    model = PINN()

    model.load_state_dict(
        torch.load(
            "checkpoints/pinn_model.pth",
            map_location="cpu"
        )
    )

    model.eval()

    test_points = generate_collocation_points(1000)

    residual_loss = calculate_physics_loss(
        model, test_points
    )

    with torch.no_grad():

        predicted_normalized = model(test_points)

        actual_normalized = exact_temperature(
            test_points[:, 0:1],
            test_points[:, 1:2],
            test_points[:, 2:3],
            test_points[:, 3:4]
        )

        predicted = denormalize_temperature(
            predicted_normalized
        )

        actual = denormalize_temperature(
            actual_normalized
        )

        mse = torch.mean(
            (predicted - actual) ** 2
        ).item()

        mae = torch.mean(
            torch.abs(predicted - actual)
        ).item()

    print("\nTemperature Statistics")

    print(
        "Predicted minimum:",
        predicted.min().item()
    )

    print(
        "Predicted maximum:",
        predicted.max().item()
    )

    print(
        "Predicted mean:",
        predicted.mean().item()
    )

    print(
        "Actual minimum:",
        actual.min().item()
    )

    print(
        "Actual maximum:",
        actual.max().item()
    )

    print(
        "Actual mean:",
        actual.mean().item()
    )

    print("\nEvaluation Results")

    print("Physics residual MSE:", residual_loss.item())

    print("Reference solution MSE:", mse)

    print("Reference solution MAE:", mae)


if __name__ == "__main__":
    evaluate()
