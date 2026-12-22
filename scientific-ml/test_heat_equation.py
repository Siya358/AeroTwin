
"""Automated tests for AeroTwin's analytical heat solution."""

import unittest
import torch
import math

from heat_equation import exact_temperature, ALPHA


class TestHeatEquation(unittest.TestCase):

    def test_boundary_conditions(self):
        x = torch.tensor([0.0, 1.0])
        y = torch.tensor([0.4, 0.6])
        z = torch.tensor([0.5, 0.5])
        t = torch.tensor([0.1, 0.2])

        result = exact_temperature(x, y, z, t)

        self.assertTrue(
            torch.allclose(result, torch.zeros_like(result), atol=1e-6)
        )

    def test_initial_condition(self):
        x = torch.tensor([0.5])
        y = torch.tensor([0.5])
        z = torch.tensor([0.5])
        t = torch.tensor([0.0])

        result = exact_temperature(x, y, z, t)

        self.assertAlmostEqual(result.item(), 1.0, places=5)

    def test_finite_temperature(self):
        points = torch.rand(100, 4)

        result = exact_temperature(
            points[:, 0],
            points[:, 1],
            points[:, 2],
            points[:, 3]
        )

        self.assertTrue(torch.isfinite(result).all().item())

    def test_heat_equation_residual(self):
        points = torch.rand(
            20, 4, dtype=torch.float64, requires_grad=True
        )

        u = exact_temperature(
            points[:, 0],
            points[:, 1],
            points[:, 2],
            points[:, 3]
        )

        gradient = torch.autograd.grad(
            u.sum(), points, create_graph=True
        )[0]

        laplacian = torch.zeros_like(u)

        for i in range(3):
            second = torch.autograd.grad(
                gradient[:, i].sum(),
                points,
                create_graph=True
            )[0][:, i]

            laplacian = laplacian + second

        residual = gradient[:, 3] - ALPHA * laplacian

        self.assertTrue(
            torch.allclose(
                residual,
                torch.zeros_like(residual),
                atol=1e-8
            )
        )


if __name__ == "__main__":
    unittest.main()
