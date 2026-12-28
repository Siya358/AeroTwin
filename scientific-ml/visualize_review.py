import torch
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from pinn_model import PINN
from collocation_points import generate_collocation_points
from heat_equation import exact_temperature, denormalize_temperature

# Generate collocation points
points = generate_collocation_points(1000)
points_np = points.detach().cpu().numpy()

# Diagram 1: 3D Collocation Points
fig = plt.figure(figsize=(9, 7))
ax = fig.add_subplot(111, projection="3d")

scatter = ax.scatter(
    points_np[:, 0],
    points_np[:, 1],
    points_np[:, 2],
    c=points_np[:, 3],
    cmap="plasma",
    s=10
)

ax.set_xlabel("X")
ax.set_ylabel("Y")
ax.set_zlabel("Z")
ax.set_title("3D Collocation Points")
fig.colorbar(scatter, ax=ax, label="Time (t)")

plt.tight_layout()
plt.savefig("../results/collocation_points_3d.png", dpi=200)
plt.close(fig)

# Load trained PINN model
model = PINN()
model.load_state_dict(
    torch.load("checkpoints/pinn_model.pth", map_location="cpu")
)
model.eval()

# Compare predicted and analytical temperatures
with torch.no_grad():
    predicted = denormalize_temperature(model(points))

    actual = denormalize_temperature(
        exact_temperature(
            points[:, 0:1],
            points[:, 1:2],
            points[:, 2:3],
            points[:, 3:4]
        )
    )

predicted_np = predicted.detach().cpu().numpy().flatten()
actual_np = actual.detach().cpu().numpy().flatten()

# Diagram 2: Temperature Distribution
fig = plt.figure(figsize=(9, 6))

plt.hist(actual_np, bins=30, alpha=0.6, label="Analytical Temperature")
plt.hist(predicted_np, bins=30, alpha=0.6, label="PINN Predicted Temperature")

plt.xlabel("Temperature (K)")
plt.ylabel("Frequency")
plt.title("Temperature Distribution Comparison")
plt.legend()
plt.tight_layout()

plt.savefig("../results/temperature_distribution.png", dpi=200)
plt.close(fig)

print("Both visualization diagrams generated successfully.")
