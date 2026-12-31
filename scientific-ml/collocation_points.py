import torch
def _create_generator(seed=None):
    """Create a random generator for reproducible sampling."""
    if seed is None:
        return None

    generator = torch.Generator()
    generator.manual_seed(seed)
    return generator


def _validate_points(n_points):
    """Validate the requested number of points."""
    if not isinstance(n_points, int) or isinstance(n_points, bool):
        raise TypeError("n_points must be an integer.")

    if n_points <= 0:
        raise ValueError("n_points must be greater than zero.")


def generate_collocation_points(n_points, seed=None):
    """
    Generate random spatial and temporal points.
    x, y, z, t are between 0 and 1.
    """
    _validate_points(n_points)
    generator = _create_generator(seed)

    points = torch.rand(n_points, 4, generator=generator)
    return points


def generate_boundary_points(n_points, seed=None):
    """
    Generate points on the six faces of a unit cube.
    """
    _validate_points(n_points)
    generator = _create_generator(seed)

    points = torch.rand(n_points, 4, generator=generator)

    # Randomly select one of the six boundary faces.
    face = torch.randint(0, 6, (n_points,), generator=generator)

    # Map each face to its spatial axis and boundary value.
    axes = face // 2
    values = face % 2

    # Set the selected spatial coordinate to 0 or 1.
    indices = torch.arange(n_points)
    points[indices, axes] = values.float()

    return points


def generate_initial_points(n_points, seed=None):
    """
    Generate points at initial time t = 0.
    """
    _validate_points(n_points)
    generator = _create_generator(seed)

    points = torch.rand(n_points, 4, generator=generator)
    points[:, 3] = 0.0

    return points
