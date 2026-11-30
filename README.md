People often joke about what the correct color for school subjects are. We
wanted to find out if there's an answer, and if there is does it actually matter
when representing those subjects?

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

From the results, it is clear that the participants in our survey preferred
brighter and more saturated colors. This is especially clear in the HSL color
space visualization, where the maximum saturation side of the cube is where the
vast majority of the participant's colors are. In the Lab visualization, this
can be seen with how the colors cluster around the points most distant from the
vertical central axis, and along lines between those points. It's also
interesting to notice that there is a suspiciously straight line between white
and black in the RGB color cube and in the LAB visualization which is likely an
artifact of our color picker; it allowed users to select perfect grays by
dragging a point to one side of a square.

Several subjects have very strong color associations, most notably science,
computer science, art, and social science. Curiously, PE also has a moderate
bias towards an orange-red color, despite multiple participants saying they
didn't strongly associate it with a color. Math is strongly biased towards
*either* red or blue, both of which are about even in response count.

## Chart Readability

During the second phase, we administered a
[survey](https://simirian.github.io/a3-experiment/survey2.html) with randomly
generated charts which asked the user to determine which of several bars or
combinations of bars were larger, based on Experiment 1 in Lin et al.'s paper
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
shown are the log response times calculated the same as Lin et al., which is
analogous to Cleveland and McGill's error.

![Results from the readability experiment.](img/readability-results.png)

As can be seen in the chart above, there does not appear to be a significant
difference in response time when comparing different coloration schemes. This
could be due to the repetitive colors which appeared in the correctly-colored,
incorrectly-colored, and black charts, though that would not explain why the
grayscale charts also performed nearly equivalent to the rest. Correct colors
have the worst accuracy, which is suspected to be because several subjects had
similar dominant colors.

# Limitations

We didn't have that many survey responses for our color associations, and we
only tried a single clustering algorithm for the sake of time. If we spent more
time to gather more responses and use a different clustering algorithm, we may
have been able to get better results.

In the chart readability survey, the colored charts can have similar colors for
multiple bars. We did not have time to pick an optimal set of colors for the
subjects algorithmically, but with more time we might have added some sort of
repulsive force to separate the similar colors or selected less optimal colors
for each subject.

We initially intended to take into account subdomains like biology, chemistry,
and physics for science, but we did not have the time to properly deal with this
information in our presentation. We also intended for a viewer to be able to
select one of the subjects on the first survey results page to filter the dots
in the 3d visualizations, but we didn't have the time for that either.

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
