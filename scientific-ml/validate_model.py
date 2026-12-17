
import os
import torch
import numpy as np

from pinn_model import PINN
from heat_equation import (
    ALPHA,
    exact_temperature,
    denormalize_temperature
)

# Reproducibility
torch.manual_seed(42)

device = torch.device("cpu")
model = PINN().to(device)

# Load trained model
model.load_state_dict(
    torch.load("checkpoints/pinn_model.pth", map_location=device)
)
model.eval()


def calculate_metrics(predicted, actual):
    error = predicted - actual
    mse = torch.mean(error ** 2).item()
    mae = torch.mean(torch.abs(error)).item()
    return mse, mae


# -------------------------------------------------
# 1. PDE / HEAT EQUATION RESIDUAL VALIDATION
# -------------------------------------------------

n = 1000
points = torch.rand(n, 4, device=device, requires_grad=True)

u = model(points)

grads = torch.autograd.grad(
    u,
    points,
    grad_outputs=torch.ones_like(u),
    create_graph=True
)[0]

u_x = grads[:, 0:1]
u_y = grads[:, 1:2]
u_z = grads[:, 2:3]
u_t = grads[:, 3:4]

u_xx = torch.autograd.grad(
    u_x, points, torch.ones_like(u_x), create_graph=True
)[0][:, 0:1]

u_yy = torch.autograd.grad(
    u_y, points, torch.ones_like(u_y), create_graph=True
)[0][:, 1:2]

u_zz = torch.autograd.grad(
    u_z, points, torch.ones_like(u_z), create_graph=True
)[0][:, 2:3]

residual = u_t - ALPHA * (u_xx + u_yy + u_zz)
pde_mse = torch.mean(residual ** 2).item()


# -------------------------------------------------
# 2. BOUNDARY CONDITION VALIDATION
# Check all six faces of the unit cube
# -------------------------------------------------

boundary_errors = []

for axis in range(3):
    for side in [0.0, 1.0]:

        boundary_points = torch.rand(500, 4, device=device)
        boundary_points[:, axis] = side

        with torch.no_grad():
            predicted_u = model(boundary_points)

        # Normalized boundary target is zero
        actual_u = torch.zeros_like(predicted_u)

        mse, mae = calculate_metrics(predicted_u, actual_u)

        # Convert normalized errors to physical temperature units
        mse_physical = mse * 100 ** 2
        mae_physical = mae * 100

        boundary_errors.append((mse_physical, mae_physical))


boundary_mse = np.mean([item[0] for item in boundary_errors])
boundary_mae = np.mean([item[1] for item in boundary_errors])


# -------------------------------------------------
# 3. INITIAL CONDITION VALIDATION
# -------------------------------------------------

initial_points = torch.rand(1000, 4, device=device)
initial_points[:, 3] = 0.0

with torch.no_grad():
    predicted_u = model(initial_points)

    actual_u = exact_temperature(
        initial_points[:, 0:1],
        initial_points[:, 1:2],
        initial_points[:, 2:3],
        initial_points[:, 3:4]
    )

    predicted_temp = denormalize_temperature(predicted_u)
    actual_temp = denormalize_temperature(actual_u)

initial_mse, initial_mae = calculate_metrics(
    predicted_temp, actual_temp
)


# -------------------------------------------------
# 4. DISPLAY AND SAVE RESULTS
# -------------------------------------------------

results = f"""
AEROTWIN - PINN VALIDATION REPORT
=================================

1. PDE VALIDATION
Physics Residual MSE: {pde_mse:.8f}

2. BOUNDARY CONDITION VALIDATION
Boundary Temperature MSE: {boundary_mse:.8f}
Boundary Temperature MAE: {boundary_mae:.8f}

3. INITIAL CONDITION VALIDATION
Initial Temperature MSE: {initial_mse:.8f}
Initial Temperature MAE: {initial_mae:.8f}

All temperature errors are in physical temperature units.
PDE residual is in normalized solution units per unit time.
"""

print(results)

os.makedirs("../results", exist_ok=True)

with open("../results/validation_metrics.txt", "w") as file:
    file.write(results)

print("Validation report saved in results/validation_metrics.txt")
