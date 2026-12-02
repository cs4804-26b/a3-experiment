Assignment 3 - Replicating a Classic Experiment  
===
Team Members: Shuying Zhao, Marco Cerritos, Yara Nabih
### Working Link
https://macerritosz.github.io/a3-experiment/

# Description of Experiment
For our experiment, we sought to test how accurately people can compare the ratio between
two segments for different 2D comparison charts. For this, we chose pie charts,
treemaps, and bubble charts. Pie charts are known to be difficult to estimate for people,
so we expect them to have the largest error of the three. Between treemaps and bubble charts,
we hypothesize that they will have roughly the same error.

Upon opening the website, each participant is prompted with a pop-up explaining the
trial. Each trial includes 60 visualizations: 20 of each of the 3 types being explored.
The visualizations follow Cleveland and McGill’s original experiment and include little color,
with the two segments marked with a black dot. Below are screenshots of how the visualizations and the overall website look to a
participant:

![bubbleEx](img/bubbleExample.png)
![tree](img/treemapExample.png)
![pie](img/piechartExample.png)

In total, we were able to get 10 participants, which equated to 600 trials across the 3 visualizations (evenly
split, so 200 per visualization type).

### Error
Before finding the error, we rounded the true ratio to the nearest whole number to resolve exact guesses.
We calculated the error using Cleveland and McGill’s formula: `log2(|judgedPercent - truePercent| + (1/8))`.
Afterward, we made sure any error that had a negative number (as a result of an exact guess) would be replaced with a 0.


# Results
To obtain the ranking among the three visualization types, we calculated the average log2Error for each visualization
across all trials and participants. We also included the bootstrapped 95% intervals to show the upper and lower bounds. Below is the result.
![result](img/resultsA3.png)

Contrary to what our hypothesis suggested, pie charts performed the best, with the
lowest log2 error of the three visualization types. Treemaps had the second-smallest error, and bubble charts had the largest error.

After looking at the results, we looked into [a study done by Robert Kosara](https://www.tableau.com/sites/default/files/2023-01/Kosara-EuroVisShort-2019b.pdf), who had compared 
different types of part-to-whole charts. They did not include bubble charts, unfortunately, but between pie charts 
and treemaps in their study, pie charts also had a lower error.

Additionally, we looked at another paper titled ["VisQuiz: Exploring Feedback Mechanisms to Improve Graphical Perception"](https://arxiv.org/pdf/2207.09534) (which we just
realized had Professor Lane as one of the authors!). This paper did not include treemaps, but had pie charts and bubble charts. In this study as well, pie charts outperformed bubble charts, which
aligns with our results.

As a note, error may have been calculated differently for these papers, but it is still useful in determining how 
our study did in comparison to others.


Interestingly enough, one participant was able to get an exact ratio for 6 visualizations, while another was able to get 5.
The rest of the participants had roughly 1-3 accurate answers. 

### Limitations

The first limitation encountered was the number of participants. It is difficult to 
draw generalized conclusions with a participant pool of 10 people. A small sample size often leads to 
larger margins of error and low statistical significance, which could have been the case for our experiment.

Another possible limitation was participant fatigue. Due to the repetitive, long process of estimating
60 visualizations, it is possible that participants could have felt tired or rushed towards the end. For future work with more time,
 a solution to this limitation could be to decrease the total number of visualizations each participant evaluates.

# Technical Achievements
Rather than storing all the participants' trials in the front end, we created a backend that connected to a MongoDB database.

Encapsulated each part of the assignment to be reused. Data generation is its own script. Each visualization sits in its own script as well.


# Design Achievements
We enhanced the UI to make the user experience better for participants.


First, we included a pop-up at the beginning with instructions for all participants before they begin the trial.
![popup](/img/popup.png)

We recognized that 60 questions are a lot to go through, so we eased it by including a dynamic progress bar and numerical
indication of how far along they are.

![progressbar](img/progressbar.png)


Additionally, we made sure that users could not submit a number that falls outside the range indicated (0-100).


Number in range:

![inside](img/insideRange.png)

Number outside of range:

![outside](img/outsideofrange.png)

# Sources

Used [d3 gallery](https://d3-graph-gallery.com/graph/pie_annotation.html) for help with pie chart rendering