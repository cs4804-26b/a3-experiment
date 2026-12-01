"""
Makes fake participant CSVs in data/fake_raw/ so the analysis can be tested
before real data exists. Never mix these into data/raw/.

Usage:  python analysis/make_fake_data.py
Then:   python analysis/analyze.py data/fake_raw
"""

from pathlib import Path
import numpy as np
import pandas as pd

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "data" / "fake_raw"
rng = np.random.default_rng(0)

# Rough noise levels so the fake ranking looks like the real papers.
NOISE = {"bar": 5, "pie": 9, "stacked-bar": 12}

OUT.mkdir(parents=True, exist_ok=True)
for p in range(1, 11):
    rows = []
    for cond, sd in NOISE.items():
        for i in range(20):
            true = 10 + (i % 18) * 5 + rng.uniform(-2.5, 2.5)
            guess = int(np.clip(round(true + rng.normal(0, sd)), 0, 100))
            rows.append({"participant_id": f"P{p:02d}", "condition": cond,
                         "true_percent": round(true, 2), "reported_percent": guess})
    df = pd.DataFrame(rows).sample(frac=1, random_state=p).reset_index(drop=True)
    df.insert(1, "trial_index", range(1, len(df) + 1))
    df.to_csv(OUT / f"P{p:02d}.csv", index=False)
print(f"Wrote 10 fake participant files to {OUT.relative_to(ROOT)}")
