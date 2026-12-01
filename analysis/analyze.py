"""
A3 analysis: merge participant CSVs, compute log2 error, bootstrap 95% CIs,
and draw the ranked Cleveland & McGill style results figure.

Usage (from the repo root):
    python analysis/analyze.py                  (real data in data/raw)
    python analysis/analyze.py data/fake_raw    (test run on fake data)

Inputs:   data/raw/*.csv   (one file per participant, exported by the experiment)
Outputs:  data/master.csv
          analysis/summary.csv
          img/results.png

Each raw CSV needs at least these columns:
    participant_id, trial_index, condition, true_percent, reported_percent
Any extra columns (values, time, etc.) are kept in master.csv untouched.
"""

import sys
from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

ROOT = Path(__file__).resolve().parent.parent
RAW_DIR = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else ROOT / "data" / "raw"
MASTER = ROOT / "data" / "master.csv"
SUMMARY = ROOT / "analysis" / "summary.csv"
FIGURE = ROOT / "img" / "results.png"

N_BOOT = 10_000
SEED = 42
MIN_TRIALS_PER_CONDITION = 200

# Pretty names for the figure. Unknown conditions fall back to their raw name.
LABELS = {"bar": "Bar chart", "pie": "Pie chart",
          "stacked-bar": "Stacked bar", "stacked": "Stacked bar"}


def log2_error(true_pct, reported_pct):
    """Cleveland & McGill (1984): log2(|reported - true| + 1/8), whole percents.
    An exact answer would give log2(1/8) = -3, so it is set to 0 instead."""
    t = np.round(true_pct)
    r = np.round(reported_pct)
    err = np.log2(np.abs(r - t) + 1 / 8)
    return np.where(r == t, 0.0, err)


def load_raw():
    files = sorted(RAW_DIR.glob("*.csv"))
    if not files:
        raise SystemExit(f"No CSV files found in {RAW_DIR}")
    frames = []
    for f in files:
        df = pd.read_csv(f)
        df["source_file"] = f.name
        frames.append(df)
        print(f"  {f.name}: {len(df)} trials")
    return pd.concat(frames, ignore_index=True)


def bootstrap_ci(x, rng):
    """Percentile bootstrap 95% CI of the mean."""
    idx = rng.integers(0, len(x), size=(N_BOOT, len(x)))
    means = x[idx].mean(axis=1)
    return np.percentile(means, [2.5, 97.5])


def summarize(df):
    rng = np.random.default_rng(SEED)
    rows = []
    for cond, g in df.groupby("condition"):
        x = g["log2_error"].to_numpy()
        lo, hi = bootstrap_ci(x, rng)
        rows.append({"condition": cond, "n": len(x), "mean": x.mean(),
                     "ci_low": lo, "ci_high": hi,
                     "mean_abs_error": g["abs_error"].mean()})
    return pd.DataFrame(rows).sort_values("mean").reset_index(drop=True)


def plot(summary):
    # Best (lowest error) on top, like the Cleveland & McGill results figure.
    s = summary.iloc[::-1].reset_index(drop=True)
    fig, ax = plt.subplots(figsize=(7, 0.7 * len(s) + 1.4), dpi=200)
    y = np.arange(len(s))
    ax.hlines(y, s["ci_low"], s["ci_high"], color="black", linewidth=1.5)
    ax.plot(s["mean"], y, "o", color="black", markersize=6)
    for yi, (_, r) in zip(y, s.iterrows()):
        ax.text(r["ci_high"] + 0.05, yi, f"{r['mean']:.2f}", va="center", fontsize=9)
    ax.set_yticks(y)
    ax.set_yticklabels([f"{LABELS.get(c, c)} (n={n})" for c, n in zip(s["condition"], s["n"])])
    ax.set_xlabel("Mean log2 error (lower is better), with bootstrapped 95% CI")
    ax.set_ylim(-0.6, len(s) - 0.4)
    lo = min(0, s["ci_low"].min() - 0.2)
    ax.set_xlim(lo, s["ci_high"].max() + 0.5)
    for side in ("top", "right"):
        ax.spines[side].set_visible(False)
    fig.tight_layout()
    FIGURE.parent.mkdir(parents=True, exist_ok=True)
    fig.savefig(FIGURE)
    print(f"Saved {FIGURE.relative_to(ROOT)}")


def main():
    print("Loading participant files:")
    df = load_raw()

    # Recompute error here so the ranking never depends on the browser's math.
    df["abs_error"] = (df["reported_percent"].round() - df["true_percent"].round()).abs()
    df["log2_error"] = log2_error(df["true_percent"], df["reported_percent"])

    MASTER.parent.mkdir(parents=True, exist_ok=True)
    df.to_csv(MASTER, index=False)
    print(f"\nSaved {MASTER.relative_to(ROOT)} "
          f"({df['participant_id'].nunique()} participants, {len(df)} trials)")

    counts = df["condition"].value_counts()
    short = counts[counts < MIN_TRIALS_PER_CONDITION]
    if len(short):
        print(f"WARNING: under {MIN_TRIALS_PER_CONDITION} trials for: {dict(short)}")

    summary = summarize(df)
    SUMMARY.parent.mkdir(parents=True, exist_ok=True)
    summary.to_csv(SUMMARY, index=False)
    print("\nRanking (best to worst):")
    print(summary.to_string(index=False, float_format=lambda v: f"{v:.3f}"))

    print("\nMarkdown table for the README:\n")
    print("| Rank | Condition | Trials | Mean log2 error | 95% CI |")
    print("|---|---|---|---|---|")
    for i, r in summary.iterrows():
        print(f"| {i + 1} | {LABELS.get(r['condition'], r['condition'])} | {r['n']} | "
              f"{r['mean']:.2f} | [{r['ci_low']:.2f}, {r['ci_high']:.2f}] |")

    plot(summary)


if __name__ == "__main__":
    main()
