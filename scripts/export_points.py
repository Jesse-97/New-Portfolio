"""Export GitRisk merges as the galaxy's star data.

Reads the replayed merges and their features from a GitRisk checkout, scores each
merge with the trained LightGBM model, and writes public/data/points.json:

    {"n": int, "sha": [7-char], "date": ["YYYY-MM-DD"], "conflicted": [0|1], "risk": [0..1]}

sorted oldest to newest, so the spiral grows outward through time.

Usage:
    python scripts/export_points.py --gitrisk ../GitRisk
"""

import argparse
import json
import sys
from pathlib import Path

import joblib
import pandas as pd

FULL = [
    "days_since_divergence",
    "files_changed_1", "files_changed_2",
    "lines_added_1", "lines_added_2",
    "lines_deleted_1", "lines_deleted_2",
    "commits_1", "commits_2",
    "authors_1", "authors_2",
    "n_overlap_files", "n_overlap_dirs",
    "min_hunk_distance", "n_overlapping_hunks",
    "hist_max_past_conflicts", "hist_sum_past_conflicts", "hist_max_conflict_rate",
]


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--gitrisk", type=Path, required=True, help="path to a GitRisk checkout")
    ap.add_argument("--features", type=Path, help="defaults to <gitrisk>/data/features.parquet")
    ap.add_argument("--model", type=Path, help="defaults to <gitrisk>/gitrisk/models/lgbm_full.joblib")
    ap.add_argument("--featured", default="3636c3a", help="sha prefix of the merge the dive flies into")
    ap.add_argument("--out", type=Path, default=Path(__file__).resolve().parents[1] / "public/data/points.json")
    args = ap.parse_args()

    features = args.features or args.gitrisk / "data/features.parquet"
    model_path = args.model or args.gitrisk / "gitrisk/models/lgbm_full.joblib"

    bundle = joblib.load(model_path)  # GitRisk saves {"model": clf, "features": [...]}
    model, cols = bundle["model"], bundle.get("features", FULL)

    df = pd.read_parquet(features)
    missing = [c for c in cols if c not in df.columns]
    if missing:
        sys.exit(f"missing feature columns: {missing}")

    df["risk"] = model.predict_proba(df[cols])[:, 1]
    df = df.sort_values("commit_date", kind="stable", ignore_index=True)
    dates = pd.to_datetime(df["commit_date"], utc=True)

    out = {
        "n": len(df),
        "sha": [s[:7] for s in df["merge_sha"]],
        "date": dates.dt.strftime("%Y-%m-%d").tolist(),
        "conflicted": df["conflicted"].astype(int).tolist(),
        "risk": [round(float(r), 3) for r in df["risk"]],
    }
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(json.dumps(out, separators=(",", ":")))

    # The one merge the "dive" chapter flies into, with every model input shown on the page.
    hit = df[df["merge_sha"].str.startswith(args.featured)]
    if len(hit) != 1:
        sys.exit(f"--featured {args.featured!r} matched {len(hit)} merges")
    row = hit.iloc[0]
    featured = {
        "index": int(hit.index[0]),
        "sha": row["merge_sha"][:7],
        "date": dates[hit.index[0]].strftime("%Y-%m-%d"),
        "subject": row["subject"],
        "conflicted": bool(row["conflicted"]),
        "conflictedFiles": [str(f) for f in row["conflicted_files"]],
        "risk": round(float(row["risk"]), 4),
        "features": {c: (round(float(row[c]), 3) if pd.notna(row[c]) else None) for c in cols},
    }
    (args.out.parent / "featured.json").write_text(json.dumps(featured, indent=1))
    print(f"wrote {out['n']} merges ({sum(out['conflicted'])} conflicted) to {args.out}")


if __name__ == "__main__":
    main()
