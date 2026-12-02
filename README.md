# Assignment 3 – Replicating a Classic Experiment

## Perception Lab

**Live Website:** [https://jxnyxan.github.io/a3-experiment/](https://jxnyxan.github.io/a3-experiment/)

## Experiment Description

For this assignment, we replicated Cleveland and McGill's graphical perception experiment to investigate how different types of visualizations affect people's ability to accurately interpret numerical information.

We developed an interactive website using HTML, CSS, JavaScript, and D3.js to compare three visualization types: bar charts, pie charts, and stacked bar charts.

For each trial, participants are asked to estimate what percentage the smaller marked value is of the larger marked value. Each participant completes 60 trials, with 20 trials per visualization type. The numerical values, marked data points, and trial order are randomized.

### Experiment Interface

![Experiment Website](img/website.png)

## Visualizations and Hypotheses

### Bar Chart

![Bar Chart](img/bar.png)

We expected bar charts to have the lowest estimation error because participants can directly compare the heights of two bars along a shared baseline.

### Stacked Bar Chart

![Stacked Bar Chart](img/stacked.png)

We expected stacked bar charts to perform worse than regular bar charts because the marked segments do not necessarily share a common baseline, making their lengths more difficult to compare.

### Pie Chart

![Pie Chart](img/pie.png)

We expected pie charts to have the highest estimation error because participants may have difficulty accurately comparing angles and areas.

### Expected Ranking

1. Bar Chart
2. Stacked Bar Chart
3. Pie Chart

## Data Collection

We collected 600 trials across 10 participant sessions. Each session consisted of 60 trials, with 20 trials per visualization type.

| Visualization | Total Trials |
|---|---:|
| Bar Chart | 200 |
| Stacked Bar Chart | 200 |
| Pie Chart | 200 |
| **Total** | **600** |

All participant responses were combined into a master CSV file for statistical analysis. The dataset includes participant IDs, trial numbers, visualization types, true percentages, reported percentages, estimation errors, and response times.

**Master Dataset:** [master_results.csv](master_results.csv)

## Error Calculation

The true percentage was calculated using the following equation:

**True Percentage = (Smaller Value / Larger Value) × 100**

We calculated estimation error using Cleveland and McGill's logarithmic error equation:

**Log2Error = log₂(|Reported Percentage − True Percentage| + 1/8)**

Exactly correct responses receive an error score of zero, following the assignment instructions. A lower average Log2Error indicates better performance under this scoring convention.

## Results and Ranked Visualizations

We calculated the average Log2Error for each visualization type across all participant sessions. We also calculated bootstrapped 95% confidence intervals using 10,000 participant-session-level bootstrap resamples.

### Experimental Results with Error Bars

![Experimental Results](img/experiment_results.png)

The dots represent the average Log2Error for each visualization, while the horizontal error bars represent the bootstrapped 95% confidence intervals.

### Actual Ranking

| Rank | Visualization | Average Log2Error | Lower 95% CI | Upper 95% CI |
|---:|---|---:|---:|---:|
| 1 | Bar Chart | 2.035 | 1.557 | 2.534 |
| 2 | Pie Chart | 2.556 | 2.157 | 2.913 |
| 3 | Stacked Bar Chart | 2.711 | 2.133 | 3.253 |

### Average Absolute Error

| Visualization | Average Absolute Error (Percentage Points) |
|---|---:|
| Bar Chart | 7.16 |
| Pie Chart | 10.47 |
| Stacked Bar Chart | 10.86 |

### Average Response Time

In addition to estimation accuracy, we recorded how long participants took to complete each trial.

| Rank | Visualization | Average Response Time |
|---:|---|---:|
| 1 | Bar Chart | 10.19 seconds |
| 2 | Stacked Bar Chart | 11.14 seconds |
| 3 | Pie Chart | 14.09 seconds |

## Outcome

Our results partially supported our original hypothesis. As expected, bar charts produced the lowest average estimation error because participants could compare the heights of individual bars along a shared baseline.

However, contrary to our expectations, pie charts performed slightly better than stacked bar charts. One possible explanation is that the lack of a shared baseline in stacked bar charts makes comparing the lengths of individual segments more difficult.

| Rank | Expected Results | Actual Results |
|---:|---|---|
| 1 | Bar Chart | Bar Chart |
| 2 | Stacked Bar Chart | Pie Chart |
| 3 | Pie Chart | Stacked Bar Chart |

Bar charts also produced the fastest average response time, making them the most accurate and efficient visualization in our experiment.

Our findings regarding bar charts are consistent with Cleveland and McGill's research, which suggests that people are generally more accurate when comparing values along a common scale.

### Cleveland and McGill's Original Results

![Cleveland and McGill Results](img/cleveland-results.png)

Although our results demonstrate differences in average estimation error, the confidence intervals overlap. Additional statistical testing would be necessary to determine whether these differences are statistically significant.

## Technical Achievements

- **Dynamic D3 Visualizations:** We implemented three visualization types using D3.js. Each visualization dynamically updates based on randomly generated numerical values.

- **Randomized Trial Generation:** We randomized the trial order, numerical values, and marked data points to reduce potential experimental bias.

- **Distributed Target Percentages:** We distributed comparison percentages across intervals between 5% and 95% to provide participants with a variety of comparison tasks.

- **Automated Error Calculation:** We implemented Cleveland and McGill's logarithmic error equation to automatically calculate and record estimation errors after each trial.

- **CSV Export:** We implemented a feature that allows participants to download their experimental results directly from the website after completing all 60 trials.

- **Response Time Tracking:** We recorded the amount of time participants spent on each trial to evaluate visualization efficiency alongside estimation accuracy.

- **Input Validation:** We implemented input validation to prevent participants from submitting invalid percentage values or starting the experiment without a participant ID.

- **Experiment State Management:** The website automatically manages participant responses, current trials, progress, and experiment completion.

- **Statistical Analysis:** We combined participant responses into a master dataset and calculated average errors, response times, and bootstrapped 95% confidence intervals.

## Design Achievements

- **Consistent Visual Theme:** We designed the website using a blue-and-white color palette with consistent typography, spacing, icons, and button styles to create a clean and professional appearance.

- **Sidebar Navigation:** We organized the website into four main sections: Overview, Experiment, Results, and About. The currently selected section is highlighted to improve navigation.

- **Visual Hierarchy:** We separated the experiment interface into sections for progress tracking, visual comparison, and response submission. Participants can observe the visualization and enter their responses side by side.

- **Progress Tracking:** We implemented a dynamic progress bar, completion percentage, and trial counter to help participants understand how much of the experiment remains.

- **Minimalist Visualization Design:** We used neutral gray fills, dark outlines, and black dots without numerical labels or unnecessary colors to minimize distractions and maintain consistency across experimental conditions.

- **Consistent Visual Encoding:** All three visualizations use black dots to indicate the values being compared. A legend beneath each visualization explains the meaning of the markings.

- **User-Centered Design:** We incorporated clear instructions, labeled input fields, prominent submission buttons, and consistent layouts to make the experiment straightforward to understand and complete independently.

## Limitations

Although we collected 600 trials, our experiment included only 10 participant sessions. Participants may also have different levels of familiarity with each visualization type.

Completing 60 trials may introduce fatigue, while external distractions may influence response times. A larger sample size and additional statistical testing could help strengthen our findings.

## Conclusion

Through this experiment, we investigated how different visual encodings influence graphical perception. Our results showed that bar charts produced the lowest average estimation error and the fastest average response time.

This project allowed us to gain experience in experimental design, interactive data visualization, user-centered design, data collection, and statistical analysis.