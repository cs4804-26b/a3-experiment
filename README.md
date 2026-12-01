# CS 4804 A3: How Does Visual Encoding Affect Value Comparison?

**Experiment link:** https://a3-experiment.onrender.com 

## Deployment

1. In Supabase SQL Editor, run [supabase.sql](supabase.sql) after creating the
   `participants` and `responses` tables. It works whether or not the earlier
   sequence setup was applied. Participants are created on first visit.
2. In Render, create a Node **Web Service** linked to this repository.
   Use `npm install` as the build command and `npm start` as the start command.
3. Set `SUPABASE_URL` to your Supabase project URL and `SUPABASE_SECRET_KEY`
   to its server-side `sb_secret_…` key in the Render service's Environment settings.
4. Open the deployed URL in a test browser profile. Answer one question and
   reload to check that the next question appears. Finish the run and check
   that Supabase shows 60 responses and a completion timestamp for that ID.
   Use a separate browser profile to verify that a new visitor gets a new ID.

For a local run, set the same environment variables and run `npm start`
with Node 22 or newer. Open `http://localhost:3000`.

## Research question

Which visual encoding makes it easiest for people to estimate the relative sizes of two values?

This experiment compares three conditions: a vertical bar chart, a single stacked bar, and a pie chart. It is based on the Cleveland and McGill graphical perception experiment.

## Hypotheses

1. **Bar chart:** Lowest average error, since the bars share a baseline.
2. **Stacked bar:** Higher error, because users compare segment lengths at different positions.
3. **Pie chart:** Highest error, because users compare angles.

## Design and procedure

- A trial shows 5–10 randomly generated values between 1 and 100.
- Two values are marked with black dots; the remaining values are distractors.
- The participant estimates what percentage the smaller marked value is of the larger.
- For each chart type, 20 randomized trials are shown (60 trials total).
- Target ratios cover 5%, 10%, ..., 95% with one additional randomly chosen target per chart condition. Rounding may make the actual ratio differ slightly from the target; scoring always uses the actual ratio.
- Conditions and trial order are shuffled for each participant.
- No correctness feedback is shown between trials.
- Each answer is saved in the participant's browser. After question 60,
  the app uploads the answers to Supabase and offers a backup CSV.

### Scoring

`true_percent = 100 * min(marked1, marked2) / max(marked1, marked2)`

`absolute_error = abs(reported_percent - true_percent)`

`log2_error = 0 if absolute_error == 0 else log2(absolute_error + 1/8)`

Percentages are represented on the 0–100 scale, not the 0–1 scale.

## Experiment screenshots

- Bar chart: ![bar chart experiment](img/bar_chart_exp.png)
- Stacked bar: ![stacked bar chart experiment](img/stacked_bar_chart_exp.png)
- Pie chart: ![pie chart experiment](img/pie_chart_exp.png)

## Participant data and analysis

Collect results from **11 participants**, with 20 trials per visualization per participant. This gives **220 trials per condition** (660 total). 

1. Export the `responses` table from Supabase as a CSV.
2. Put the export in the `results/` directory. Use a participant's backup CSV
   only if their data is missing from the export.
3. Run `python analyze_results.py` from this project's folder.
4. Insert `analysis/error_comparison.png` below.

### Results

![analysis error comparison chart](analysis/error_comparison.png)

- Our Hypothesis is correct, The bar chart had a mean_log2_error of 1.6207195454545456, the stacked bar had 2.412196818181818, and pie chart had 2.5861522727272725, making the Bar chart the best for data comparison when isolated. 

## Technical achievements

- Implemented all three chart types with **D3** in a single HTML file.
- Randomly generated values, chosen two unique marked elements, and randomized trial order.
- Automatically calculated true percentages, absolute errors, and Cleveland–McGill log2 errors.
- Recorded anonymous IDs, chart types, trial numbers, raw data, indices, estimates, and errors.
- Added client-side CSV downloads and a separate Python analysis script for average errors and bootstrap confidence intervals.
- Integrated Canvas Confetti to trigger a completion animation after the server confirms a successful submission.
- Implemented dynamic completion screen styling based on the upload status.
- Added reduced-motion support to respect participants' accessibility preferences.
- Survey is hosted on Render, participants' responses are saved in a Supabase DB --> no longer need to manually download CSV and send it to interviewers after completion.

## Design achievements

- Kept the charts in grayscale with identical black-dot markings, so color does not affect the comparison.
- Used one question and one input field across all trials, changing only the visualization type.
- Included instructions, a progress bar, numeric input validation, and a completion/download screen.
- Avoided showing correctness feedback during the experiment, reducing the chance of learning across trials.
- Redesigned the welcome screen with a clearer information hierarchy and more organized instructions to reduce cognitive load.
- Added a simple text-based example to clarify the estimation task without favoring any of the three visualization types.
- Improved visual feedback by distinguishing normal participant status messages from error messages.
- Redesigned the completion screen with a completed progress bar, a success indicator, and clear instructions on when participants can safely close the page.
- Added a celebratory confetti animation to provide positive feedback upon successful submission.
- Redesigned the CSV download button to communicate that downloading results is now an optional backup.


## References

- [Cleveland and McGill (1984) - Graphical Perception](https://doi.org/10.1080/01621459.1984.10478080)
- [D3.js](https://d3js.org/)
- [Canvas Confetti](https://github.com/catdad/canvas-confetti) - Used for the successful submission animation.