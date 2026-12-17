
import torch
import numpy as np
import matplotlib.pyplot as plt

from pinn_model import PINN
from heat_equation import exact_temperature, denormalize_temperature

# Load trained model
device = torch.device("cpu")

model = PINN().to(device)
model.load_state_dict(
    torch.load("checkpoints/pinn_model.pth", map_location=device)
)
model.eval()

# Create a 3D grid at a fixed time
n = 20
t_value = 0.1

x = torch.linspace(0, 1, n)
y = torch.linspace(0, 1, n)
z = torch.linspace(0, 1, n)

X, Y, Z = torch.meshgrid(x, y, z, indexing="ij")
T = torch.full_like(X, t_value)

# Prepare model inputs
points = torch.stack(
    [X.reshape(-1), Y.reshape(-1), Z.reshape(-1), T.reshape(-1)],
    dim=1
)

# PINN prediction
with torch.no_grad():
    predicted_u = model(points)

predicted_temp = denormalize_temperature(predicted_u)
predicted_temp = predicted_temp.reshape(n, n, n).numpy()

# Analytical reference
with torch.no_grad():
    actual_u = exact_temperature(
        X.reshape(-1, 1),
        Y.reshape(-1, 1),
        Z.reshape(-1, 1),
        T.reshape(-1, 1)
    )

actual_temp = denormalize_temperature(actual_u)
actual_temp = actual_temp.reshape(n, n, n).numpy()

# Plot a central slice (z = middle)
middle = n // 2

fig, axes = plt.subplots(1, 3, figsize=(16, 5))

im1 = axes[0].imshow(
    actual_temp[:, :, middle].T,
    origin="lower",
    extent=[0, 1, 0, 1],
    cmap="inferno"
)
axes[0].set_title("Analytical Temperature")
axes[0].set_xlabel("X")
axes[0].set_ylabel("Y")
plt.colorbar(im1, ax=axes[0], label="Temperature")

im2 = axes[1].imshow(
    predicted_temp[:, :, middle].T,
    origin="lower",
    extent=[0, 1, 0, 1],
    cmap="inferno"
)
axes[1].set_title("PINN Predicted Temperature")
axes[1].set_xlabel("X")
axes[1].set_ylabel("Y")
plt.colorbar(im2, ax=axes[1], label="Temperature")

error = np.abs(predicted_temp - actual_temp)

im3 = axes[2].imshow(
    error[:, :, middle].T,
    origin="lower",
    extent=[0, 1, 0, 1],
    cmap="viridis"
)
axes[2].set_title("Absolute Prediction Error")
axes[2].set_xlabel("X")
axes[2].set_ylabel("Y")
plt.colorbar(im3, ax=axes[2], label="Absolute Error")

plt.tight_layout()
plt.savefig("../results/temperature_comparison.png", dpi=300)
plt.show()

print("Visualization saved successfully!")
print("Mean absolute error:", error.mean())
