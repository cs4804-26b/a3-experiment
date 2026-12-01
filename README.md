Assignment 3 - Replicating a Classic Experiment  
===

## Experiment Link
https://amiehuynh2101.github.io/a3-experiment/

---
## Project Overview
The goal of this project is to investigate how different types of visualizations affect people's ability to accurately compare numerical values. Our experiment is based on Cleveland and McGill's 1984 study on graphical perception and Heer and Bostock's 2010 replication.

We implemented three different visualizations using D3.js:
+ Vertical Bar Chart
+ Horizontal Bar Chart
+ Pie Chart

In each trial, participants are presented with a chart containing five to ten data points, with two values marked by black dots. Participants are asked to estimate what percentage the smaller marked value is of the larger marked value.

The experiment consists of 60 randomized trials, with 20 trials for each visualization type.

---
## Research Question and Hypothesis
Research Question: How does the type and orientation of a visualization affect the accuracy of numerical comparison?

Our hypothesis is that vertical and horizontal bar charts will produce lower estimation errors than pie charts because comparing lengths along a common baseline is easier than comparing angles and areas.

We also hypothesized that vertical and horizontal bar charts would have relatively similar performance because both represent numerical values through length.

---
## Experiment Design
## Vertical Bar Chart
<img width="736" height="502" alt="image" src="https://github.com/user-attachments/assets/2ad09eba-02d8-42ee-a8e9-b6f41fb54cb4" />


The vertical bar chart represents numerical values using the heights of bars. Two bars are marked with black dots near the bottom. Participants compare the heights of the marked bars to estimate the percentage.

## Horizontal Bar Chart
<img width="743" height="505" alt="image" src="https://github.com/user-attachments/assets/236bb3c0-5c34-478a-bbc3-b4e2cbeca7a4" />


The horizontal bar chart represents numerical values using the lengths of horizontal bars. Two bars are marked with black dots near the left side. This visualization allows us to investigate whether changing the orientation of a bar chart affects estimation accuracy.

## Pie Chart
<img width="620" height="484" alt="image" src="https://github.com/user-attachments/assets/67dcfbae-5829-41a8-97a6-ac3f3638e31c" />


The pie chart represents numerical values as proportional slices of a circle. Two slices are marked with black dots. Participants compare the sizes of the marked slices to estimate the percentage.

---
## Data Generation
For each trial, five to ten numerical values are generated, and two distinct data points are randomly selected for comparison.

The target percentage ranges from 5% to 95%, increasing in increments of 5%, with an additional 50% trial to provide 20 trials for each visualization type.

The larger marked value is randomly generated between 50 and 100. The smaller marked value is calculated based on the target percentage.

All 60 trials are shuffled before the experiment begins. This reduces the potential influence of chart order and ensures that each visualization type covers the same range of percentages.

---
## Data Collection
Participants enter their names before beginning the experiment and submit their estimated percentages after viewing each visualization.

The experiment automatically records the following information:
+ Participant name
+ Trial number
+ Visualization type
+ True percentage
+ Reported percentage
+ Log2 error

After completing all 60 trials, the participant can download their result as a CSV file. The individual results are then combined into a master dataset for analysis.

The current master dataset contains:
|Category | Number |
| --- | ---|
| Participants | 10 |
| Visualization types | 3 |
| Trials per visualization per participant | 20 |
| Total trials per visualization | 200 |
| Total trials | 600 |

---
## Error Calculation 
We used Cleveland and McGill's logarithmic error equation to measure estimation accuracy. 

The true percentage is calculated by dividing the smaller marked value by the larger marked value and multiplying the result by 100.

When the reported percentage exactly matches the true percentage, the error is set to zero. A lower average log2 error indicates better estimation accuracy.

---
## Result and Analysis
The average log2 error for each visualization type was calculated using the collected data in Excel. Bootstrapped 95% confidence intervals were calculated using 10000 resamples at the participant ID level.

The visualization rankings are: 
| Rank | Visualization | Average Log2 Error | Lower 95% CI | Upper 95% CI
| --- | --- | --- | --- | --- |
| 1 | Vertical Bar Chart | 1.657 | 1.108 | 2.298 |
| 2 | Horizontal Bar Chart | 1.704 | 1.160 | 2.291 |
| 3 | Pie Chart | 2.440 | 1.823 | 3.099 |

<img width="1653" height="993" alt="image" src="https://github.com/user-attachments/assets/11d8d130-b056-46f8-9175-f25a03706be3" />
The vertical bar chart achieved the lowest average error, followed closely by the horizontal bar chart. The pie chart had the highest average error among the three visualization types.

These results are consistent with our hypothesis that comparing lengths is generally easier than comparing the angles and areas of pie chart slices.

The difference between vertical and horizontal bar charts was relatively small. Their confidence intervals also overlap considerably, so the results do not provide strong evidence that one bar chart orientation is better than the other.

Compared with Cleveland and McGill's experiment and the more recent crowdsourced replication, our results show a similar pattern. Both vertical and horizontal bar charts produced lower average errors than the pie chart. This is consistent with previous findings that comparisons based on position and length are generally more accurate than comparisons based on angles. Although the exact error scores differ, the overall ranking is consistent with the findings of the previous studies.

These results are preliminary until the recorded responses have been verified as independent human participant data.

---
## Technical Achievements
+ Implemented three different visualizations from scratch using D3.js
+ Developed a randomized data generation function that covers a consistent range of target percentages
+ Created an automated experiment sequence containing 60 trials
+ Implemented automatic grading using Cleveland and McGill's logarithmic error equation
+ Developed a CSV download feature that stores individual experiment results
+ Added input validation to ensure that reported percentages are between 0 and 100
+ Calculated average errors and bootstrapped 95% confidence intervals to compare visualization performance

---
## Design Achievements
+ Used a simple monochromatic design inspired by Cleveland and McGill's experiment
+ Used black dots instead of colors to identify the values being compared
+ Removed numerical labels and tick values to prevent participants from directly reading the answers
+ Maintained consistent instructions across all three visualization types
+ Added a progress indicator to help participants track their progress throughout the experiment
+ Automatically displayed the next visualization after each submitted answer
+ Automatically cleared and focused the answer input to make the experiment easier to complete
---
### Limitations
The experiment has a relatively small sample size, which may limit how broadly the results can be generalized. Additionally, individual differences in familiarity with charts may influence estimation accuracy.

Although the target percentages are consistent across visualization type, the remaining data values are randomly generated for each trial. Differences in chart composition may also influence participants' estimates.

The three visualization types have slightly different dimensions and visual characteristics, which may introduce additional factors beyond the type of visual encoding being tested.

---
## Conclusion
Our experiment demonstrates how different visualization types can influence the accuracy of numerical estimation. Based on the recorded results, both vertical and horizontal bar charts performed better than pie charts.

The relatively similar performance of the two bar chart orientations suggests that orientation may have less influence on estimation accuracy than the difference between length and angle visualization types.

Overall, the results are consistent with the general finding of Cleveland and McGill's graphical perception research.
