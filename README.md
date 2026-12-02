## Data Collection

We collected a total of 600 trials across 10 participant sessions. Each session consisted of 60 trials, with 20 trials for each visualization type. The order of the trials was randomized to reduce potential ordering effects.

| Visualization Type | Total Trials |
|---|---:|
| Bar Chart | 200 |
| Pie Chart | 200 |
| Stacked Bar Chart | 200 |
| **Total** | **600** |

All individual CSV files were combined into a master CSV file for statistical analysis. Participant identifiers were anonymized to protect participant privacy and ensure that each session had a unique identifier.

[View Master CSV File](master_results.csv)

## Results and Analysis

To evaluate the effectiveness of each visualization, we calculated the average log2Error across all trials for each visualization type. Additionally, we calculated bootstrapped 95% confidence intervals using 10,000 resamples at the participant-session level to estimate the uncertainty associated with the average errors.

![Experiment Results](img/experiment_results.png)

| Visualization | Average Log2Error | Lower 95% CI | Upper 95% CI |
|---|---:|---:|---:|
| Bar Chart | 2.035 | 1.557 | 2.534 |
| Pie Chart | 2.556 | 2.157 | 2.913 |
| Stacked Bar Chart | 2.711 | 2.133 | 3.253 |

Our results indicate that bar charts produced the lowest average estimation error, followed by pie charts and stacked bar charts. These findings partially support our original hypothesis that bar charts would perform the best because participants can directly compare the heights of individual bars along a shared baseline.

However, contrary to our original expectations, pie charts performed slightly better than stacked bar charts. One possible explanation is that the lack of a shared baseline in stacked bar charts makes it difficult for participants to accurately compare the lengths of individual segments. Although pie charts require participants to compare angles and areas, the circular structure may provide a useful visual reference for estimating relative proportions.

Our findings regarding bar charts are consistent with Cleveland and McGill's research, which suggests that comparisons based on positions along a common scale generally produce more accurate estimates. However, the confidence intervals of our three visualization types overlap, meaning that further statistical analysis would be necessary to determine whether the observed differences are statistically significant.

## Response Time Analysis

In addition to estimation accuracy, we recorded the time participants took to complete each trial.

| Visualization | Average Response Time |
|---|---:|
| Bar Chart | 10.19 seconds |
| Stacked Bar Chart | 11.14 seconds |
| Pie Chart | 14.09 seconds |

Bar charts produced both the lowest average estimation error and the shortest average response time. Pie charts required the longest average response time but produced slightly lower estimation errors than stacked bar charts. This suggests that the amount of time participants spend interpreting a visualization does not necessarily correspond directly to their estimation accuracy.

## Limitations

One limitation of our experiment is the relatively small sample size. Although we collected 600 trials, these trials came from only 10 participant sessions, which may limit the generalizability of our findings.

Additionally, participants may have different levels of familiarity with each visualization type. Completing 60 trials may also introduce fatigue or reduced concentration. Although we randomized the trial order to minimize ordering effects, these factors may still influence participant performance.

Response time measurements may also be affected by external distractions or interruptions during the experiment.

## Conclusion

Through this experiment, we investigated how different visual encodings influence participants' ability to accurately interpret numerical information. Our results showed that bar charts produced the lowest average estimation error and the fastest average response time among the three visualization types tested.

Although our findings partially supported our original hypotheses, the performance of pie charts compared to stacked bar charts demonstrated that graphical perception can be influenced by multiple aspects of visualization design.

This project allowed us to gain practical experience in experimental design, D3 visualization development, user-centered design, data collection, and statistical analysis while exploring the importance of selecting appropriate visual encodings for effective data communication.
