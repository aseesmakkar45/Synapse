"""
Heatmap generation module.
Creates matplotlib/seaborn heatmaps overlaid on cricket ground templates.
"""
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import matplotlib.patches as patches
import seaborn as sns
import pandas as pd
import pathlib, json, math

STATIC_DIR = pathlib.Path(__file__).parent.parent / "static"
DATA_DIR = pathlib.Path(__file__).parent.parent / "data" / "generated"
FIELD_RADIUS = 68.0


def _draw_cricket_ground(ax, title=""):
    """Draw a cricket ground template."""
    ax.set_xlim(-80, 80)
    ax.set_ylim(-80, 80)
    ax.set_aspect("equal")
    ax.set_facecolor("#1a2332")

    # Outer boundary
    boundary = plt.Circle((0, 0), FIELD_RADIUS, fill=False, color="#4ade80",
                           linewidth=2, linestyle="--")
    ax.add_patch(boundary)

    # Inner circle (30-yard)
    inner = plt.Circle((0, 0), 27.4, fill=False, color="#60a5fa",
                        linewidth=1.5, linestyle="--")
    ax.add_patch(inner)

    # Pitch
    pitch = patches.Rectangle((-1.5, -10), 3, 20, linewidth=1.5,
                               edgecolor="#fbbf24", facecolor="#fbbf24", alpha=0.3)
    ax.add_patch(pitch)

    # Crease lines
    ax.plot([-2, 2], [10, 10], color="#fbbf24", linewidth=1)
    ax.plot([-2, 2], [-10, -10], color="#fbbf24", linewidth=1)

    # Zone labels
    labels = {
        "Fine Leg": (20, -55), "Square Leg": (45, -35),
        "Mid-wicket": (50, 10), "Mid-on": (25, 50),
        "Mid-off": (-25, 50), "Cover": (-50, 10),
        "Point": (-45, -35), "Third Man": (-20, -55),
    }
    for name, (lx, ly) in labels.items():
        ax.text(lx, ly, name, color="#94a3b8", fontsize=7, ha="center",
                fontweight="bold", alpha=0.7)

    ax.set_title(title, color="white", fontsize=14, fontweight="bold", pad=15)
    ax.tick_params(colors="#475569", labelsize=7)
    for spine in ax.spines.values():
        spine.set_color("#334155")

    return ax


def generate_heatmap_images():
    """Generate all heatmap images and save to static dir."""
    STATIC_DIR.mkdir(parents=True, exist_ok=True)

    tracking_path = DATA_DIR / "tracking_data.csv"
    events_path = DATA_DIR / "fielding_events.csv"

    if not tracking_path.exists():
        return

    tracking = pd.read_csv(tracking_path)
    events = pd.read_csv(events_path)

    # 1. Full-field movement heatmap
    _generate_movement_heatmap(tracking)

    # 2. Boundary leak zones
    _generate_boundary_leak_map(events)

    # 3. Activity density heatmap
    _generate_activity_density(tracking)

    # 4. Risk zone heatmap
    _generate_risk_zones()

    print("  [OK] Generated 4 heatmap images")


def _generate_movement_heatmap(tracking):
    fig, ax = plt.subplots(1, 1, figsize=(10, 10), facecolor="#0f172a")
    _draw_cricket_ground(ax, "Fielder Movement Heatmap")

    x = tracking["x"].values
    y = tracking["y"].values

    # 2D histogram heatmap
    heatmap, xedges, yedges = np.histogram2d(x, y, bins=40,
                                              range=[[-75, 75], [-75, 75]])
    extent = [xedges[0], xedges[-1], yedges[0], yedges[-1]]
    im = ax.imshow(heatmap.T, extent=extent, origin="lower",
                   cmap="inferno", alpha=0.6, interpolation="gaussian")
    plt.colorbar(im, ax=ax, label="Movement Density", shrink=0.7,
                 pad=0.02).ax.yaxis.label.set_color("white")

    plt.tight_layout()
    fig.savefig(STATIC_DIR / "heatmap_movement.png", dpi=150,
                facecolor="#0f172a", bbox_inches="tight")
    plt.close(fig)


def _generate_boundary_leak_map(events):
    fig, ax = plt.subplots(1, 1, figsize=(10, 10), facecolor="#0f172a")
    _draw_cricket_ground(ax, "Boundary Leak Zones")

    # Mark misfields and boundary events
    misfields = events[events["event_type"] == "misfield"]
    catches = events[events["event_type"] == "catch"]

    if len(misfields) > 0:
        ax.scatter(misfields["x"], misfields["y"], c="#ef4444", s=80,
                   alpha=0.7, marker="x", linewidths=2, label="Misfield", zorder=5)
    if len(catches) > 0:
        ax.scatter(catches["x"], catches["y"], c="#22c55e", s=60,
                   alpha=0.6, marker="o", label="Catch", zorder=5)

    # Highlight boundary ring
    for angle in range(0, 360, 5):
        rad = math.radians(angle)
        leak_prob = np.random.uniform(0.1, 0.9)
        color = plt.cm.Reds(leak_prob)
        ax.plot([FIELD_RADIUS * 0.9 * math.cos(rad)],
                [FIELD_RADIUS * 0.9 * math.sin(rad)],
                "s", color=color, markersize=6, alpha=0.5)

    ax.legend(loc="upper right", fontsize=9, facecolor="#1e293b",
              edgecolor="#334155", labelcolor="white")
    plt.tight_layout()
    fig.savefig(STATIC_DIR / "heatmap_boundary.png", dpi=150,
                facecolor="#0f172a", bbox_inches="tight")
    plt.close(fig)


def _generate_activity_density(tracking):
    fig, ax = plt.subplots(1, 1, figsize=(10, 10), facecolor="#0f172a")
    _draw_cricket_ground(ax, "Activity Density Map")

    x = tracking["x"].values
    y = tracking["y"].values

    # KDE plot
    try:
        sns.kdeplot(x=x, y=y, ax=ax, cmap="YlOrRd", fill=True,
                    alpha=0.5, levels=15, bw_adjust=0.8)
    except Exception:
        ax.scatter(x, y, c="#f59e0b", s=2, alpha=0.3)

    plt.tight_layout()
    fig.savefig(STATIC_DIR / "heatmap_density.png", dpi=150,
                facecolor="#0f172a", bbox_inches="tight")
    plt.close(fig)


def _generate_risk_zones():
    fig, ax = plt.subplots(1, 1, figsize=(10, 10), facecolor="#0f172a")
    _draw_cricket_ground(ax, "Zone Risk Scoring")

    # Draw colored zone wedges
    colors_risk = ["#22c55e", "#84cc16", "#eab308", "#f97316",
                   "#ef4444", "#22c55e", "#eab308", "#ef4444"]
    for i in range(8):
        wedge = patches.Wedge((0, 0), FIELD_RADIUS, i * 45, (i + 1) * 45,
                              alpha=0.25, color=colors_risk[i])
        ax.add_patch(wedge)
        # Risk label
        mid_angle = math.radians(i * 45 + 22.5)
        rx, ry = 45 * math.cos(mid_angle), 45 * math.sin(mid_angle)
        risk = np.random.uniform(0.2, 0.9)
        ax.text(rx, ry, f"{risk:.0%}", color="white", fontsize=11,
                ha="center", va="center", fontweight="bold",
                bbox=dict(boxstyle="round,pad=0.3", facecolor=colors_risk[i], alpha=0.7))

    plt.tight_layout()
    fig.savefig(STATIC_DIR / "heatmap_risk.png", dpi=150,
                facecolor="#0f172a", bbox_inches="tight")
    plt.close(fig)


def get_heatmap_data():
    """Return heatmap metadata for the API."""
    zone_file = DATA_DIR / "zone_summary.json"
    zones = []
    if zone_file.exists():
        with open(zone_file) as f:
            zones = json.load(f)

    return {
        "images": {
            "movement": "/static/heatmap_movement.png",
            "boundary_leaks": "/static/heatmap_boundary.png",
            "activity_density": "/static/heatmap_density.png",
            "risk_zones": "/static/heatmap_risk.png",
        },
        "zones": zones,
    }
