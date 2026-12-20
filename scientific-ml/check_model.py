import torch
from pinn_model import PINN
from heat_equation import denormalize_temperature

MODEL_PATH = "checkpoints/pinn_model.pth"
def check_model():
    model = PINN()
    model.load_state_dict(
        torch.load(MODEL_PATH, map_location="cpu")
    )
    model.eval()

    # Sample points: x, y, z, and time
    sample_points = torch.rand(100, 4)
    with torch.no_grad():
        normalized_output = model(sample_points)
        temperature = denormalize_temperature(normalized_output)

    assert normalized_output.shape == (100, 1), \
        "Unexpected model output shape."

    assert torch.isfinite(temperature).all(), \
        "Model generated invalid temperature values."

    print("Model loaded successfully.")
    print("Output shape:", tuple(temperature.shape))
    print("Minimum temperature:", temperature.min().item())
    print("Maximum temperature:", temperature.max().item())
    print("All sanity checks passed.")


if __name__ == "__main__":
    check_model()
