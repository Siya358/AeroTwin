
import torch
import math

ALPHA = 0.01

BASE_TEMPERATURE = 300.0
TEMPERATURE_AMPLITUDE = 100.0


def exact_temperature(x, y, z, t):
    """
    Analytical normalized solution of the
    3D heat equation.

    Output u is normalized temperature.
    Physical temperature = 300 + 100*u.
    """

    decay = torch.exp(
        -3.0 * math.pi**2 * ALPHA * t
    )

    spatial = (
        torch.sin(math.pi * x)
        * torch.sin(math.pi * y)
        * torch.sin(math.pi * z)
    )

    return decay * spatial


def denormalize_temperature(u):
    """
    Convert normalized temperature into
    physical demonstration temperature.
    """
    return BASE_TEMPERATURE + TEMPERATURE_AMPLITUDE * u
