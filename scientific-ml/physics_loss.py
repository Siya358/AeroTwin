
import torch
from heat_equation import ALPHA


def calculate_physics_loss(model, points):

    points = points.clone().detach().requires_grad_(True)

    u = model(points)

    first_derivatives = torch.autograd.grad(
        u.sum(),
        points,
        create_graph=True
    )[0]

    du_dx = first_derivatives[:, 0:1]
    du_dy = first_derivatives[:, 1:2]
    du_dz = first_derivatives[:, 2:3]
    du_dt = first_derivatives[:, 3:4]

    d2u_dx2 = torch.autograd.grad(
        du_dx.sum(), points, create_graph=True
    )[0][:, 0:1]

    d2u_dy2 = torch.autograd.grad(
        du_dy.sum(), points, create_graph=True
    )[0][:, 1:2]

    d2u_dz2 = torch.autograd.grad(
        du_dz.sum(), points, create_graph=True
    )[0][:, 2:3]

    residual = du_dt - ALPHA * (
        d2u_dx2 + d2u_dy2 + d2u_dz2
    )

    return torch.mean(residual ** 2)


def calculate_boundary_loss(model, points):

    predicted = model(points)

    # Normalized boundary temperature = 0
    target = torch.zeros_like(predicted)

    return torch.mean((predicted - target) ** 2)


def calculate_initial_loss(model, points, target):

    predicted = model(points)

    return torch.mean((predicted - target) ** 2)
