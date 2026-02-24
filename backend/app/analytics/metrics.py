"""
Fielding performance metrics computation.
"""
import pandas as pd
import numpy as np
import pathlib

DATA_DIR = pathlib.Path(__file__).parent.parent / "data" / "generated"


def compute_fielding_metrics():
    """Compute comprehensive fielding performance metrics."""
    events_path = DATA_DIR / "fielding_events.csv"
    tracking_path = DATA_DIR / "tracking_data.csv"

    if not events_path.exists():
        return _default_metrics()

    events = pd.read_csv(events_path)
    tracking = pd.read_csv(tracking_path)

    # Per-fielder metrics
    fielder_metrics = []
    for name in events["fielder_name"].unique():
        fe = events[events["fielder_name"] == name]
        ft = tracking[tracking["fielder_name"] == name]

        total_events = len(fe)
        successes = len(fe[fe["success"] == True])
        misfields = len(fe[fe["event_type"] == "misfield"])

        avg_reaction = fe["reaction_time_ms"].mean()
        avg_distance = fe["distance_covered_m"].mean()
        avg_speed = fe["chase_speed_ms"].mean()

        pickup_throws = fe[fe["pickup_release_s"].notna()]
        avg_pickup_release = pickup_throws["pickup_release_s"].mean() if len(pickup_throws) > 0 else None

        throws = fe[fe["throw_velocity_ms"].notna()]
        avg_throw_vel = throws["throw_velocity_ms"].mean() if len(throws) > 0 else None

        total_distance = ft["speed_ms"].sum() / 30  # approximate total distance
        runs_saved = fe["runs_saved"].sum()

        efficiency = round((successes / total_events) * 100, 1) if total_events > 0 else 0

        fielder_metrics.append({
            "fielder_name": name,
            "total_events": int(total_events),
            "successful_events": int(successes),
            "misfields": int(misfields),
            "avg_reaction_time_ms": round(avg_reaction, 1),
            "avg_distance_covered_m": round(avg_distance, 1),
            "avg_chase_speed_ms": round(avg_speed, 2),
            "avg_pickup_release_s": round(avg_pickup_release, 2) if avg_pickup_release else None,
            "avg_throw_velocity_ms": round(avg_throw_vel, 1) if avg_throw_vel else None,
            "total_distance_covered_m": round(total_distance, 1),
            "runs_saved": int(runs_saved),
            "efficiency_pct": efficiency,
            "misfield_probability": round(misfields / total_events, 3) if total_events > 0 else 0,
        })

    # Team summary
    team_summary = {
        "total_fielding_events": int(len(events)),
        "total_catches": int(len(events[events["event_type"] == "catch"])),
        "total_misfields": int(len(events[events["event_type"] == "misfield"])),
        "avg_reaction_time_ms": round(events["reaction_time_ms"].mean(), 1),
        "avg_chase_speed_ms": round(events["chase_speed_ms"].mean(), 2),
        "team_efficiency_pct": round(
            len(events[events["success"] == True]) / len(events) * 100, 1
        ),
        "total_runs_saved": int(events["runs_saved"].sum()),
        "best_fielder": max(fielder_metrics, key=lambda x: x["efficiency_pct"])["fielder_name"],
    }

    return {
        "team_summary": team_summary,
        "fielder_metrics": sorted(fielder_metrics, key=lambda x: -x["efficiency_pct"]),
    }


def _default_metrics():
    return {
        "team_summary": {
            "total_fielding_events": 0,
            "total_catches": 0,
            "total_misfields": 0,
            "avg_reaction_time_ms": 0,
            "avg_chase_speed_ms": 0,
            "team_efficiency_pct": 0,
            "total_runs_saved": 0,
            "best_fielder": "N/A",
        },
        "fielder_metrics": [],
    }
