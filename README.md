# Assignment 3 - Experiment

Team Members: William Hanlon, Jack Hagerty, John Perveiler, Cole Lentini  
Project link: https://Wjhanlon.github.io/a3-experiment/

We wanted to see how chart type affects how accurately people can judge the ratio between two values. We chose regular bar charts, stacked bar charts, and pie charts because all three can display the same kind of data while giving viewers different ways to compare values. Additionally, these visualizations are extremely popular and recognizable. By choosing these three visualizations we can test exactly how much better each of them are. We expected the regular bar chart to have the lowest error because its bars start at a shared baseline and can be compared side by side.

## Experiment Setup

On each trial, participants saw one chart with two values marked by black dots. They estimated the smaller marked value as a percentage of the larger one and clicked Next. For example, if the marked values were 12 and 30, the correct answer would be 40%.

Each of our 10 participants completed 60 trials, with 20 of each chart. We shuffled the order of trials at the start, so participants saw a mix of chart types, instead of all of the same in a row.

### Data Generation

Each visualization type was chosen at random for each trial. The number of groups in each trial is randomly generated between [5, 10]. All groups add up to 100, with each group value being randomly generated using normalized fair and random weights. Two different chart elements were then randomly selected to be marked.

### Error

We divided the smaller marked value by the larger marked value and multiplied by 100 to get the true percentage. We measured estimation error using the Cleveland and McGill formula, `log₂(|reported percentage − true percentage| + 0.125)`. We kept the true percentage at full decimal precision and recorded an error of zero for an exact match.

## Results and Conclusion

The regular bar chart had the lowest mean log₂ error, followed by the stacked bar chart and then the pie chart.

![Error Chart](./img/master-results.png)

The regular bar chart’s shared baseline makes it possible to compare the heights of the two marked bars side by side. In the stacked bar chart, the marked segments start at different heights, so participants have to judge each segment’s length on its own. In the pie chart, participants compare the sizes of two slices, which can be in different parts of the circle.

The regular bar chart’s performance supports our hypothesis. The bar-versus-pie result also follows the general pattern reported by Cleveland and McGill and by Heer and Bostock. In our experiment, the regular bar chart was the most accurate option on average for estimating how large one value was relative to another.

These results make sense, if you think about it. With the bar chart, you can pretty easily compare sizes horizontally. With a stacked bar chart, it's a bit harder, as there is a degree of separation, and you're not able to compare the height side by side. And finally the pie chart, not only are the sections not necessarily next to one another, but they also can be rotated, which makes it even more difficult to compare. This is why pie charts are often accompanied by percentage labels, and bar charts are one of the better tools for very specific visual comparisons.

## Chart Examples

### Bar Chart

![Bar Chart](./img/bar-chart.png)

### Stacked Bar Chart

![Stacked Bar Chart](./img/stacked-bar-chart.png)

### Pie Chart

![Pie Chart](./img/pie-chart.png)

### Technical Achievements

- **Shared D3 chart code.** All three chart types use the same data-generation and marking logic. The chart code returns the two values it marked, so the experiment scores each response against the pair the participant actually saw.
- **Balanced, randomized trials.** We schedule 20 trials per chart type and shuffle their order for each session. The page validates that the estimate is between 0 and 100, records it, and then draws the next chart.
- **Automatic scoring and CSV export.** The experiment calculates log₂ error as answers are submitted. Each session gets a randomly generated participant ID, and participants can view, copy, or download their results as a CSV.
- **Personal results summary.** After the final trial, the site displays each participant’s average log₂ error for the regular bar, stacked bar, and pie charts.

### Design Achievements

- **Consistent chart styling.** We used black outlines, white fills, and two black dots across all three chart types. Participants could find the values they needed to compare the same way on every trial.
- **Simplified axes.** We removed intermediate vertical tick marks from the regular and stacked bar charts to keep the focus on the marked shapes.
- **Clear trial progression.** The prompt and answer field stay in the same place as the chart changes. A trial counter shows how far along the participant is, and the answer field clears and regains focus after each submission.
- **Visual progress bar.** We added a progress bar below the trial counter. It fills after each submitted answer so participants can see how close they are to finishing.

## Limitations

We balanced the number of trials per chart type. Because we generated the values and marked pairs independently for each trial, one chart type could receive more comparisons at ratios that were easier to estimate. A follow-up experiment could use the same datasets and marked pairs across all three chart types to help control for that difference.
