
import torch


def generate_collocation_points(n_points):
    """
    Generate random spatial and temporal points.
    x, y, z, t are between 0 and 1.
    """
    points = torch.rand(n_points, 4)
    return points


def generate_boundary_points(n_points):
    """
    Generate points on the six faces of a unit cube.
    """
    points = torch.rand(n_points, 4)

    face = torch.randint(0, 6, (n_points,))

    for i in range(n_points):
        axis = face[i].item() // 2
        value = face[i].item() % 2
        points[i, axis] = float(value)

    return points


def generate_initial_points(n_points):
    """
    Generate points at initial time t = 0.
    """
    points = torch.rand(n_points, 4)
    points[:, 3] = 0.0

    return points
