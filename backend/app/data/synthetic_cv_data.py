"""
Synthetic CV data generator.
Produces realistic fielder tracking data, match data, and CV detection outputs
so the dashboard works out-of-the-box without real video processing.
"""
import numpy as np
import pandas as pd
import json, pathlib, random, math

DATA_DIR = pathlib.Path(__file__).parent / "generated"

# ── Cricket field constants (meters) ──────────────────────────────
FIELD_RADIUS = 68.0  # outer boundary radius
PITCH_LENGTH = 20.12
INNER_CIRCLE_RADIUS = 27.4

POSITIONS = [
    "Slip", "Gully", "Point", "Cover", "Mid-off",
    "Mid-on", "Mid-wicket", "Square Leg", "Fine Leg",
    "Third Man", "Long-on", "Long-off",
]

FIELDER_NAMES = [
    "Rohit Sharma", "Virat Kohli", "KL Rahul", "Ravindra Jadeja",
    "Jasprit Bumrah", "Hardik Pandya", "Rishabh Pant", "Suryakumar Yadav",
    "Mohammed Siraj", "Yuzvendra Chahal", "Shubman Gill",
]

BOWLER_TYPES = ["Fast", "Fast-Medium", "Medium", "Off-Spin", "Leg-Spin", "Left-Arm Spin"]


def _polar_to_xy(r, theta):
    return r * math.cos(theta), r * math.sin(theta)


def _random_field_pos(zone="outfield"):
    """Generate a random position on the cricket field."""
    if zone == "inner":
        r = random.uniform(5, INNER_CIRCLE_RADIUS)
    elif zone == "boundary":
        r = random.uniform(INNER_CIRCLE_RADIUS + 5, FIELD_RADIUS - 2)
    else:
        r = random.uniform(5, FIELD_RADIUS - 2)
    theta = random.uniform(0, 2 * math.pi)
    return _polar_to_xy(r, theta)


def generate_tracking_data(n_frames=500, n_fielders=11):
    """Generate per-frame fielder tracking data."""
    records = []
    # Initial positions
    positions = {}
    for i in range(n_fielders):
        zone = "inner" if i < 5 else "boundary"
        x, y = _random_field_pos(zone)
        positions[i] = (x, y)

    for frame in range(n_frames):
        for fid in range(n_fielders):
            x, y = positions[fid]
            # Small random walk + occasional sprint
            if random.random() < 0.05:  # chase event
                dx, dy = random.uniform(-3, 3), random.uniform(-3, 3)
            else:
                dx, dy = random.gauss(0, 0.3), random.gauss(0, 0.3)
            nx, ny = x + dx, y + dy
            # Clamp to field
            dist = math.sqrt(nx ** 2 + ny ** 2)
            if dist > FIELD_RADIUS:
                nx, ny = nx * FIELD_RADIUS / dist, ny * FIELD_RADIUS / dist
            positions[fid] = (nx, ny)
            speed = math.sqrt(dx ** 2 + dy ** 2) * 30  # approx m/s at 30fps
            records.append({
                "frame": frame,
                "fielder_id": fid,
                "fielder_name": FIELDER_NAMES[fid % len(FIELDER_NAMES)],
                "position": POSITIONS[fid % len(POSITIONS)],
                "x": round(nx, 2),
                "y": round(ny, 2),
                "speed_ms": round(speed, 2),
                "pixel_x": int(400 + nx * 5),
                "pixel_y": int(400 + ny * 5),
            })
    return pd.DataFrame(records)


def generate_fielding_events(n_events=120):
    """Generate individual fielding events (pickups, throws, catches, misfields)."""
    events = []
    event_types = ["ground_stop", "catch", "pickup_throw", "chase", "misfield", "dive"]
    for i in range(n_events):
        fid = random.randint(0, len(FIELDER_NAMES) - 1)
        etype = random.choice(event_types)
        x, y = _random_field_pos()
        reaction_ms = random.uniform(180, 650)
        distance = random.uniform(2, 35)
        chase_speed = random.uniform(4.0, 9.5)
        pickup_release = random.uniform(0.4, 2.1) if etype in ("pickup_throw", "ground_stop") else None
        throw_vel = random.uniform(18, 42) if etype in ("pickup_throw", "catch") else None
        success = etype != "misfield"
        runs_saved = random.choice([0, 1, 2, 3, 4]) if success else 0
        events.append({
            "event_id": i,
            "over": random.randint(1, 50),
            "ball": random.randint(1, 6),
            "fielder_id": fid,
            "fielder_name": FIELDER_NAMES[fid],
            "position": POSITIONS[fid % len(POSITIONS)],
            "event_type": etype,
            "x": round(x, 2),
            "y": round(y, 2),
            "reaction_time_ms": round(reaction_ms, 1),
            "distance_covered_m": round(distance, 1),
            "chase_speed_ms": round(chase_speed, 2),
            "pickup_release_s": round(pickup_release, 2) if pickup_release else None,
            "throw_velocity_ms": round(throw_vel, 1) if throw_vel else None,
            "success": success,
            "runs_saved": runs_saved,
        })
    return pd.DataFrame(events)


def generate_match_data(n_matches=50):
    """Generate synthetic ball-by-ball match data similar to Cricsheet format."""
    batters = ["V Kohli", "R Sharma", "S Gill", "KL Rahul", "S Yadav",
               "H Pandya", "R Pant", "R Jadeja", "A Patel", "S Iyer"]
    bowlers = ["J Bumrah", "M Siraj", "M Shami", "R Ashwin", "Y Chahal",
               "K Rabada", "P Cummins", "T Boult", "R Jadeja", "A Zampa"]
    shot_types = ["drive", "cut", "pull", "sweep", "flick", "defense",
                  "loft", "scoop", "edge", "straight"]
    records = []
    for match_id in range(n_matches):
        for over in range(1, 21):
            for ball in range(1, 7):
                batter = random.choice(batters)
                bowler = random.choice(bowlers)
                runs = random.choices([0, 1, 2, 3, 4, 6], weights=[35, 30, 15, 3, 12, 5])[0]
                wicket = random.random() < 0.03
                records.append({
                    "match_id": match_id,
                    "innings": random.choice([1, 2]),
                    "over": over,
                    "ball": ball,
                    "batter": batter,
                    "bowler": bowler,
                    "bowler_type": random.choice(BOWLER_TYPES),
                    "runs": runs,
                    "is_boundary": runs >= 4,
                    "is_wicket": wicket,
                    "shot_type": random.choice(shot_types),
                    "shot_angle": round(random.uniform(0, 360), 1),
                    "shot_distance": round(random.uniform(5, 75), 1),
                    "landing_x": round(random.uniform(-60, 60), 1),
                    "landing_y": round(random.uniform(-60, 60), 1),
                })
    return pd.DataFrame(records)


def generate_all_data():
    """Generate all synthetic datasets and save to disk."""
    DATA_DIR.mkdir(parents=True, exist_ok=True)

    tracking = generate_tracking_data()
    tracking.to_csv(DATA_DIR / "tracking_data.csv", index=False)

    events = generate_fielding_events()
    events.to_csv(DATA_DIR / "fielding_events.csv", index=False)

    matches = generate_match_data()
    matches.to_csv(DATA_DIR / "match_data.csv", index=False)

    # Zone summary
    zone_data = _compute_zone_summary(tracking, events)
    with open(DATA_DIR / "zone_summary.json", "w") as f:
        json.dump(zone_data, f, indent=2)

    print(f"  [OK] Generated {len(tracking)} tracking rows, {len(events)} events, {len(matches)} match rows")
    return tracking, events, matches


def _compute_zone_summary(tracking_df, events_df):
    """Divide field into 8 angular zones and compute coverage metrics."""
    zones = []
    for i in range(8):
        angle_start = i * 45
        angle_end = (i + 1) * 45
        # Filter tracking data in this zone
        mask = tracking_df.apply(
            lambda r: angle_start <= (math.degrees(math.atan2(r["y"], r["x"])) % 360) < angle_end, axis=1
        )
        zone_tracking = tracking_df[mask]
        zone_events = events_df[
            events_df.apply(
                lambda r: angle_start <= (math.degrees(math.atan2(r["y"], r["x"])) % 360) < angle_end, axis=1
            )
        ]
        misfields = len(zone_events[zone_events["event_type"] == "misfield"])
        total = len(zone_events) if len(zone_events) > 0 else 1
        zones.append({
            "zone_id": i,
            "angle_start": angle_start,
            "angle_end": angle_end,
            "label": ["Fine Leg", "Square Leg", "Mid-wicket", "Mid-on",
                       "Mid-off", "Cover", "Point", "Third Man"][i],
            "density": len(zone_tracking),
            "events": len(zone_events),
            "misfield_rate": round(misfields / total, 3),
            "boundary_leaks": random.randint(0, 8),
            "risk_score": round(random.uniform(0.1, 0.95), 2),
            "coverage_pct": round(random.uniform(40, 98), 1),
        })
    return zones


if __name__ == "__main__":
    generate_all_data()
