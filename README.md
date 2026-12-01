# Cleveland-McGill Graphical Perception Experiment

## Experiment

[Open the experiment](https://wpi-simontong.github.io/a3-experiment/) or [view its results](https://wpi-simontong.github.io/a3-experiment/analysis.html).

[Full dataset as CSV](https://wpi0-my.sharepoint.com/:x:/g/personal/jakreis_wpi_edu/IQCGKLh0ZoFoSZjG_qx9T5UcAfDBUp59_VHZDfPgn0gMHqM?e=PJjD7q)

This experiment asks participants to estimate what percentage the smaller of two marked values is of the larger. It compares three visual encodings: dot position, stacked-bar height, and square area. Each randomized session contains 60 trials: 20 per visualization.

![Screenshot of a dot-plot estimation trial](img/experiment-dots-screenshot.png)

![Screenshot of a stacked-bar estimation trial](img/experiment-stacked-bar-screenshot.png)

![Screenshot of a square-area estimation trial](img/experiment-square-screenshot.png)

## Results

### 0-Standardized Scaled Results
The README recommended scaling exactly correct answers (-3) to 0:
![Screenshot of 0-Standardized Results](img/0-standardized.png)

### Cleveland-McGill Scale Results
To compare our results to the original Cleveland-McGill results, we will use the same scaling they did so keeping the -3:
![Screenshot of -3-Standardized Results](img/-3-standard.png)

### Original Cleveland-McGill Results
![Screenshot of Cleveland-McGill Results](img/cleveland-results.png)

### Comparison & Analysis

The chart that people were able to read most accurately was the dot chart which simply compared distance across the X-axis. People performed similarly on the stacked bar and square area charts, which was surprising since the original Cleveland-McGill results show people generally performing worse on area-based graphs than length-based graphs.

Based on observations of some trials, it appeared that some users misinterpreted the stacked bar chart as each bar being additive to the values above it, rather than each section being its own individual as intended. This occurred even after adding the examples/tutorial at the start. This shows how users may misinterpret graphs by not reading instructions or keys, something to keep in mind when creating graphs based on real data.

## Technical achievements

- Used D3.js to create SVG charts from randomized five-value datasets. Each session shuffles a balanced schedule of 60 trials (20 per visualization), selects two values to mark, and applies spacing checks to keep the marks distinguishable.
- Integrated Supabase to store and retrieve responses from a cloud-based Postgres database. Each response is saved with a participant ID, trial number, visualization, true percentage reported percentage, and timestamp.
- Built an analysis page that updates in real time with additional responses. Responses are grouped by visualization, ranked by their mean log2Error from lower (better) to higher, and plotted with 95% bootstrap confidence intervals using 2,000 resamples of trial responses. Hovering over a point reveals its mean and interval. The response table can be sorted by each column, including 2-column sorting when the second column selected is the graph type.
- Added empty-data and database-load error messages to the analysis view, and validation that rejects missing or out-of-range answers.
- Configured GitHub Actions to deploy the site to GitHub Pages on pushes to `main`, supplying the Supabase configuration from repository secrets at deployment time.

## Design achievements

- For all three graph types (dot position, stacked-bar, and square area), used consistent language to ask the question, and used graphs with minimal color or other fancy designs to reduce the number of variables affecting how the users perceived the graph.
- Added a pre-test tutorial with example images and explanations for how to read each of the 3 graph types.
- Added a trial counter, required percentage answers between 1 and 100, and allowed for early submission so that users were encouraged to submit data early rather than spamming in junk data or discarding all their previously entered answers if they did not have time to finish the test.
- At the end, the participant summary reports the average signed difference from the true percentage for each visualization, indicating whether the user's answers tended to be higher or lower. While not a deep technical analysis, it allowed people taking the test to feel like they got something out of it; many people that took the test enjoyed seeing how close their guesses were overall to the exact numbers.
- Designed the test layout to display well on both desktop and mobile devices to make it easier to get answers from people regardless of their platform.
- Kept the results graph hidden until requested and made the response table sortable to help visitors browse the results.
- Consistent color theme and styling across pages

## Resources
- https://dl.acm.org/doi/10.1145/1753326.1753357
- https://www.tandfonline.com/doi/abs/10.1080/01621459.1984.10478080
- https://www.loom.com/share/636660b72d00436a8ae910f91d67a0c7

- https://d3-graph-gallery.com/graph/line_confidence_interval.html
- https://d3-graph-gallery.com/scatter.html
- https://d3js.org/d3-hierarchy/pack

- https://supabase.com/docs/reference/javascript/initializing

AI Use: Used AI for help with CSS/design syntax and Supabase setup
