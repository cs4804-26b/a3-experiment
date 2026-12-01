# Assignment 3: Replicating a Classic Experiment

**Team:** The Visualizers: Aravind Sathappan, Savio Ketnouvong, Mahojaswin Chittamuru

**Live experiment:** https://saviocloud.github.io/a3-experiment-The-Visualizers/

We rebuilt the core of Cleveland and McGill's 1984 graphical perception experiment in d3 and tested three chart types: a bar chart, a pie chart, and a stacked bar chart. Each trial shows one chart with two parts marked **1** and **2**, and asks: *"What percentage is the smaller marked part of the larger one?"*

![Experiment trial screen](img/experiment-ui.png)

## The experiment

- **3 conditions:** bar chart, pie chart, stacked bar chart
- **60 trials per session:** 20 per chart type, shuffled into a random order
- **5 data points per chart**, freshly generated for every trial
- **Two elements marked** with a thin black line and a "1" or "2" label (no color)
- **No feedback** between trials and no time limit
- **10 sessions, 600 trials total, 200 per chart type**

At the end of a session, the page shows the results as CSV, with Download and Copy buttons. Each session was saved to `data/raw/` and merged into `data/master.csv`.

## Conditions and hypotheses

All three charts are plain grayscale with no axes, values, or tooltips, so the only way to answer is by eye.

### Bar chart (baseline)
![Bar chart condition](img/cond-bar.png)

**Hypothesis:** lowest error. Both marked bars sit on a shared baseline, so you only compare heights along one scale, which Cleveland and McGill found to be the most accurate judgment people make.

### Pie chart
![Pie chart condition](img/cond-pie.png)

**Hypothesis:** higher error than bars. Comparing slices means judging angles and areas, which are harder to read precisely than lengths on a shared scale.

### Stacked bar chart
![Stacked bar condition](img/cond-stacked.png)

**Hypothesis:** highest error. It still encodes values as length, but the marked segments sit at different heights inside the stack with no shared baseline, so people have to compare floating lengths.

## Methods

**Data generation** (`A3_datageneration.js`), following Cleveland and McGill:
- Generate 5 random values and scale them to sum to 100
- Reject the set if any value is 3 or below, 39 or above, or within 0.1 of another value
- Pick a target answer for the trial (10% to 95% in steps of 5) and choose a pair of values whose ratio lands within 2.5% of it, which spreads the correct answers across the whole range
- True percent = smaller marked value ÷ larger marked value × 100

**Error** (graded in the browser after every trial and saved in the `error` column):

```
error = log2(|reported percent − true percent| + 1/8)
```

Both percentages are rounded to whole numbers first. An exactly correct answer would give log2(1/8) = −3, so it is set to 0, as the assignment asks.

**Analysis** (`analysis/analyze.py`): merges every file in `data/raw/`, recomputes the error as a check, and calculates the mean error per chart with a **bootstrapped 95% confidence interval** (10,000 resamples, percentile method, fixed seed so it's reproducible). It also draws the results figure and prints the table below.

## Results

Ranked best to worst (lower error is better):

![Results](img/results.png)

| Rank | Chart | Trials | Mean log2 error | 95% CI | Mean absolute error |
|---|---|---|---|---|---|
| 1 | Bar chart | 200 | 2.16 | [1.97, 2.36] | 7.1 points |
| 2 | Pie chart | 200 | 2.75 | [2.55, 2.96] | 11.0 points |
| 3 | Stacked bar | 200 | 3.16 | [2.93, 3.39] | 15.4 points |

**All three hypotheses were supported.** Bars were the most accurate, pies were next, and stacked bars were the least accurate. The bar chart's interval is well clear of the other two, so its advantage is solid. The pie and stacked bar intervals overlap very slightly (2.96 vs 2.93), so the gap between those two is real in our data but smaller and less certain. The order matches what Cleveland and McGill and Heer and Bostock found for these encodings.

Our error values are higher overall than the published baselines. The main reasons are covered under limitations: most sessions came from a small number of people, and several sessions were completed quickly.

As a robustness check, we reran the analysis using only the six slower, more careful sessions (P01 to P05 and P08). The ranking stayed the same, with bar at 1.90, pie at 2.55, and stacked bar at 2.68. In that subset, pie and stacked bar were closer together and their intervals overlapped, so the bar chart's advantage is the clearest result.

## Limitations

- **Small participant pool.** The sessions came from a small group rather than 10 different people, so the results reflect how a few people read charts. Practice across sessions may also have lowered error in later runs.
- **Some fast sessions.** Four sessions (P06, P07, P09, P10) averaged about 2 seconds per answer, with most answers rounded to the nearest 10. Those sessions had higher error for every chart type, which raises our overall numbers. We kept them rather than drop data after seeing it, and the robustness check shows the ranking doesn't depend on them.
- **Uncontrolled setup.** Screen size, distance, and device were not controlled.
- **Occasional misreads.** A few stacked bar trials had very large errors (for example, true 93%, reported 6%), most likely from comparing the wrong segment. These were kept, since misreading which part is which is part of why stacked bars are hard.

## Technical achievements

- **All three charts built from scratch in d3**, with full control over size, spacing, and marking, and no chart library
- **Stimulus generation that matches the papers' constraints** and spreads the correct answers evenly from 10% to 95%, so every session covers the full range
- **Grading in the browser:** each response gets its log2 error immediately, with the exact answer case handled
- **Stable CSV schema** that also stores the raw values, marked indices, and response time, so any trial can be rebuilt and checked later
- **Refresh safe sessions:** progress is saved after every trial in `localStorage`, and the page offers to resume if a tab is reloaded mid session
- **Reproducible analysis pipeline in Python:** one command merges all sessions, validates the trial counts, bootstraps the confidence intervals, and regenerates the figure and table
- **Static site with no backend**, hosted on GitHub Pages

## Design achievements

- **Faithful to Cleveland and McGill's style:** grayscale only, thin strokes, no gridlines or values, and marks that use a line and a number instead of color
- **No answer leakage:** no axes, labels, tooltips, or feedback that could hint at the answer
- **Clear instructions** with a worked example ("if one is half the size of the other, answer 50")
- **Progress bar and trial counter**, so participants always know how far along they are
- **Keyboard friendly:** the answer box is focused automatically, and Enter submits
- **Input validation:** only whole numbers from 0 to 100 are accepted, with an inline message instead of a browser popup
- **Simple export:** Download and Copy buttons plus a visible text box, so data can't be lost at the end of a session

## How to rerun the analysis

```bash
pip install pandas numpy matplotlib
python analysis/analyze.py
```

## References

- Cleveland, W. S., & McGill, R. (1984). Graphical Perception: Theory, Experimentation, and Application to the Development of Graphical Methods. *Journal of the American Statistical Association*, 79(387), 531–554. https://doi.org/10.1080/01621459.1984.10478080
- Heer, J., & Bostock, M. (2010). Crowdsourcing Graphical Perception: Using Mechanical Turk to Assess Visualization Design. *CHI 2010*. https://doi.org/10.1145/1753326.1753357
- D3.js documentation: https://d3js.org/
- Efron, B., & Tibshirani, R. (1993). *An Introduction to the Bootstrap*. Chapman & Hall. (bootstrap confidence intervals)
- Assignment starter repo: https://github.com/cs4804-26b/a3-experiment
