import torch
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from pathlib import Path
from pinn_model import PINN
from collocation_points import generate_collocation_points
from heat_equation import exact_temperature, denormalize_temperature
def main():
    torch.manual_seed(42)# Load trained PINN
    model = PINN()
    model.load_state_dict(
        torch.load(
            "checkpoints/pinn_model.pth",
            map_location="cpu"
        )
    )

    model.eval()

    # Generate evaluation points
    points = generate_collocation_points(1000)

    # Predict and calculate analytical reference
    with torch.no_grad():

        predicted_normalized = model(points)

        actual_normalized = exact_temperature(
            points[:, 0:1],
            points[:, 1:2],
            points[:, 2:3],
            points[:, 3:4]
        )

        predicted = denormalize_temperature(
            predicted_normalized
        )

        actual = denormalize_temperature(
            actual_normalized
        )

        mse = torch.mean((predicted - actual) ** 2).item()

        mae = torch.mean(
            torch.abs(predicted - actual)
        ).item()

    predicted = predicted.cpu().numpy().flatten()
    actual = actual.cpu().numpy().flatten()

    absolute_error = abs(predicted - actual)

    # Create prediction vs reference scatter plot
 
    # Professional AeroTwin research visualization

    plt.rcParams.update({
        "font.family": "DejaVu Sans",
        "font.size": 11
    })

    fig = plt.figure(figsize=(11, 8), facecolor="#0B1220")
    ax = fig.add_subplot(111)

    ax.set_facecolor("#111C2E")

    # Prediction error
    absolute_error = np.abs(predicted - actual)

    # Scatter points
    scatter = ax.scatter(
        actual,
        predicted,
        c=absolute_error,
        cmap="plasma",
        s=42,
        alpha=0.85,
        edgecolors="white",
        linewidths=0.25,
        zorder=3
    )

    # Ideal prediction line
    minimum = min(actual.min(), predicted.min())
    maximum = max(actual.max(), predicted.max())

    ax.plot(
        [minimum, maximum],
        [minimum, maximum],
        color="#FFFFFF",
        linestyle="--",
        linewidth=2,
        label="Ideal Prediction",
        zorder=2
    )

    # Axis labels and title
    ax.set_xlabel(
        "Analytical Reference Temperature (K)",
        color="white",
        fontsize=12,
        labelpad=12
    )

    ax.set_ylabel(
        "PINN Predicted Temperature (K)",
        color="white",
        fontsize=12,
        labelpad=12
    )

    fig.suptitle(
        "AEROTWIN | PINN MODEL VALIDATION",
        color="white",
        fontsize=17,
        fontweight="bold",
        y=0.97
    )

    ax.set_title(
        "Predicted vs Analytical Reference Temperature",
        color="#A9BCD0",
        fontsize=11,
        pad=15
    )

    # Metrics panel
    metrics = (
        f"REFERENCE MSE   {mse:.5f} K²\n"
        f"REFERENCE MAE   {mae:.5f} K\n"
        f"TEST POINTS       {len(actual)}"
    )

    ax.text(
        0.035,
        0.96,
        metrics,
        transform=ax.transAxes,
        color="white",
        fontsize=10,
        verticalalignment="top",
        family="monospace",
        bbox=dict(
            boxstyle="round,pad=0.7",
            facecolor="#1C2B42",
            edgecolor="#526B8A",
            alpha=0.95
        )
    )

    # Colorbar
    colorbar = fig.colorbar(scatter, ax=ax, pad=0.025)
    colorbar.set_label(
        "Absolute Prediction Error (K)",
        color="white",
        fontsize=10
    )
    colorbar.ax.yaxis.set_tick_params(color="white")
    plt.setp(colorbar.ax.get_yticklabels(), color="white")

    # Grid and axes styling
    ax.set_xlim(minimum, maximum)
    ax.set_ylim(minimum, maximum)
    ax.set_aspect("equal", adjustable="box")

    ax.grid(
        True,
        color="#526B8A",
        alpha=0.25,
        linestyle=":"
    )

    ax.tick_params(colors="#D4DFEC")

    for spine in ax.spines.values():
        spine.set_color("#526B8A")

    ax.legend(
        facecolor="#1C2B42",
        edgecolor="#526B8A",
        labelcolor="white",
        loc="lower right"
    )

    plt.tight_layout(rect=[0, 0, 1, 0.94])

    # Save image
    results_dir = Path(__file__).resolve().parent.parent / "results"
    results_dir.mkdir(exist_ok=True)

    output_path = results_dir / "prediction_vs_reference.png"

    plt.savefig(
        output_path,
        dpi=300,
        bbox_inches="tight",
        facecolor=fig.get_facecolor()
    )

    plt.close(fig)

    print("\nProfessional PINN validation graph generated!")
    print("Saved:", output_path)
    print("Reference MSE:", mse)
    print("Reference MAE:", mae)


    # Ideal prediction line
    minimum = min(actual.min(), predicted.min())
    maximum = max(actual.max(), predicted.max())

    ax.plot(
        [minimum, maximum],
        [minimum, maximum],
        "r--",
        linewidth=2,
        label="Ideal Prediction (y = x)"
    )

    ax.set_xlabel("Analytical Reference Temperature (K)")
    ax.set_ylabel("PINN Predicted Temperature (K)")

    ax.set_title(
        "AeroTwin PINN: Prediction vs Analytical Reference",
        pad=18
    )

    ax.legend()

    colorbar = fig.colorbar(scatter, ax=ax)
    colorbar.set_label("Absolute Prediction Error (K)")

    metrics_text = (
        f"Reference MSE: {mse:.6f} K²\n"
        f"Reference MAE: {mae:.6f} K\n"
        f"Evaluation Points: {len(actual)}"
    )

    ax.text(
        0.04,
        0.96,
        metrics_text,
        transform=ax.transAxes,
        verticalalignment="top",
        bbox=dict(
            boxstyle="round",
            facecolor="white",
            alpha=0.85
        )
    )

    ax.set_xlim(minimum, maximum)
    ax.set_ylim(minimum, maximum)
    ax.set_aspect("equal", adjustable="box")
    ax.grid(alpha=0.2)

    plt.tight_layout()

    # Save visualization
    results_dir = Path(__file__).resolve().parent.parent / "results"
    results_dir.mkdir(exist_ok=True)

    output_path = results_dir / "prediction_vs_reference.png"

    plt.savefig(
        output_path,
        dpi=300,
        bbox_inches="tight"
    )

    plt.close()

    print("\nPrediction vs Reference Visualization Generated")
    print("Saved:", output_path)
    print("Evaluation points:", len(actual))
    print("Reference MSE:", mse)
    print("Reference MAE:", mae)


if __name__ == "__main__":
    main()
