# Color Associations of School Subjects

We wanted to learn about what colors people associate with different school
subjects, and how those associations might affect the readability of data
visualizations.

The experiment was carried out in two phases: an initial phase to learn about
popular color-subject associations, and a secondary phase to test how those
associations affect the readability of charts.

Despite performing a different type of experiment, we still created four
different visualizations: the color chart, the color association bar charts, the
charts which were randomly generated for the survey, and the charts used to
visualize the readability survey.

The website is available at
[https://simirian.github.io/a3-experiment](https://simirian.github.io/a3-experiment).

## Color-Subject Associations

During the first phase, we administered a
[survey](https://form.jotform.com/263136078541053) which asked participants to
associate subjects with colors. The survey listed a subject and provided the
participant with a color picker. The results of this survey were visualized win
RGB, HSL, and LAB color spaces with three.js. The results were also clustered in
LAB color space so that all colors connected to others within 45 units were
grouped together. These clusters were visualized with bar charts per-subject.

![Three different color space visualizations and two of the color-association
bar charts.](img/association-results.png)

## Chart Readability

During the second phase, we administered a
[survey](https://simirian.github.io/a3-experiment/survey2.html) with randomly
generated charts which asked the user to determine which of several bars or
combinations of bars were larger, based on Experiment 1 in Lin et. al.'s paper
*Selecting Semantically Resonant Colors*. Each bar chart had one of four
different color schemes for the bar charts: all black, grayscale,
correctly-associated colors, and random non-associated colors. We tracked the
participant's response time and if their answer was correct or not.

![Example of the black-colored chart.](img/black-chart.png)
![Example of the gray-colored chart.](img/gray-chart.png)
![Example of the correctly-colored chart.](img/correct-chart.png)
![Example of the wrongly-colored chart.](img/wrong-chart.png)

We visualized this data with bar charts that show average response time,
including showing minimum and maximum response time with error bars. The results
shown are the log response times calculated the same as Lin et. al., which is
analagous to Cleveland and McGill's error.

![Results from the readability experiment.](img/readability-results.png)

# Technical Achievements

1. We visualized the raw color data in three.js with dots for each color, which
   clearly shows some trends in color choice. Participants preferred bright
   colors with high saturation. There is a diagonal line in the RGB chart at 0
   saturation which might be there due to the shape of the color picker we
   chose.
2. We collected raw color data that people gave us and clustered it into the
   most-associated colors for each subject, then used this data for the rest of
   our experiments.

# Design Achievements

1. We created two different surveys, neither of which were a direct copy of
   Cleveland and McGill's charts.
2. We based the second survey off the information we gathered from the first,
   which was required for us to actually test how well correct color
   associations affect chart readability.

# References

- https://idl.uw.edu/papers/semantically-resonant-colors
- https://arxiv.org/abs/1908.00220
