# Assignment 3 - Replicating a Classic Experiment  

CRAM: Carley Trudel, Ghav Rajkumar, Anna Towne, Maddie Shaw
* submission name: a3-AnnaTowne-RaghavanRajkumar-MadisonShaw-CarleyTrudel
* Github Pages: https://atowne-802.github.io/a3-Towne-Rajkumar-Shaw-Trudel/

## Experiment

#### Description:

The experiment which we have created aims to find how participants can interpret data across three data visualization types. The visualization types are as follows: Radar Graphs, Stacked Bar Graphs, and Bubble Graphs. Participants were asked to estimate the percentage of a small value compared to a large one. Both of these values were marked and placed within a group of other values. The experiment was conducted across 10 participants, with each participant running 20 trials. This led to 200 total data points. The error of each trial was recorded and compiled in a csv file, where further analysis was completed about the accuracy of different data visualizations, and compared against our hypothesis. Each visualization had its own hypothesis, which are as follows.
- Bubble: Participants will be able to estimate the area of the smaller bar compared to the larger bar within 10% error.
- Radar: Participants will be able to estimate the area of the smaller bar compared to the larger bar within 25% error.
- Stacked bar: Participants will be able to estimate the area of the smaller bar compared to the larger bar within 10% error.

Our experiment is based off of the Cleveland-McGill Graphical Perception experiment. This study compares how people understand data through different visuals in a very similar way to our experiment. We compared the results of our experiment to that of Cleveland-McGraw to find if the data corroborated each other.

#### Radar Graph
![radarGraph](img/radarGraph.png)

#### Stacked Bar Graph
![stackedBarGraph](img/stackedBarGraph.png)

#### Bubble Graph
![bubbleGraph](img/bubbleGraph.png)



## Results (Avg Error)

#### Avg Error per Visualization 

(ranked best to worst, rounded to four decimal places)

| Rank | Visualization | Avg Error |
| --- | --- | --- |
| 1 | Stacked Bar Graph | 2.1171 |
| 2 | Radar Graph | 2.7978 |
| 3 | Bubble Graph | 3.0849 |

#### Graph of Avg Error with Bootstrap 95% Confidence Intervals
[Code to generate graph (R)](https://colab.research.google.com/drive/1By23_lvKQ3EOjmAjC-A9w7OH48XUezmD?usp=sharing):
![error_graph](img/error_graph.png)

## Conclusions

Based on the results of our experiment, the participants were able to interpret the data best when it was presented as a stacked bar graph, followed by a radar graph and then a bubble graph. The average log2 error for the stacked bar was 2.1171, with radar having a 2.7978, and bubble having a 3.0849. When comparing to the Cleveland-McGill study and the recreation of it by Heer and Bostock, we found similar trends. Our stacked bar graph results fell in the same general range, and our bubble performed slightly worse, with it having a score of 2.6 in the replication study. This corroborates the findings that subjects can better interpret values through position and length rather than circular area. The radar graph was not previously tested, and while it was thought it would perform the worst, it ended up performing better than the bubble graph. This further shows that circular area is hard to interpret for the subjects. The 95% confidence intervals also showed overlap between the radar and bubble graphs, while the stacked bar had no overlap with the other graphs. Overall the experiment found results which corroborated the Cleveland-McGill study.

## Design Achievements

- Consistent Minimalistic Styling of UI: Kept all visualizations in the same minimalistic style of only black lines and white backgrounds as to not skew data with unknown variables.
- Progress Bar: Implemented a Progress Bar so participants can see how much of the trial still needs to be completed.
- Data Markers: Implemented a simple and easy to discern data marker so that subjects will be able to focus on the elements which are being compared without cluttering the chart.

## Technical Achievements

- Randomized Data Generation: Generated random values and placed them in random order so as to not introduce bias's to the experiment.
- Radar Graph Implementation: Added the radar graph, a chart which was not in the original Cleveland-McGill study or its replication by Heer and Bostock.
- Automatic Error Calculation: Implemented Cleveland-McGill's log2 error equation to automatically calculate the accuracy of each participant's response
- Automatic CSV Creation: Automatically created and stored all participant data within separate csv files, which were later combined to do data analysis using R and bootstrapped 95% confidence intervals for easy comparison to previous works.

## Resources
- https://gist.github.com/mthh/7e17b680b35b83b49f1c22a3613bd89f
- https://observablehq.com/@d3/bubble-chart/2
- https://observablehq.com/@d3/stacked-bar-chart/2

-----------------------------------
# ORIGINAL INSTRUCTIONS (DELETE BEFORE SUBMITTING)

For the scope of this project, assume the role of a scientist who runs experiments for a living.

For example: 

Q: How do we know that bar charts are "better" than pie charts?  
A: Controlled experiments!

In this assignment you'll implement a simple controlled experiment using some of the visualizations you’ve been building in this class. 
You'll need to develop support code for the experiment sequence, results file output, and other experiment components. 
(These are all simple with Javascript buttons and forms.)
The main goals for you are to a) test at least three competing visualizations or experiment conditions, b) implement data/stimuli generation and error calculation functions (if following the baseline, use Cleveland and McGill's 1984 paper and Heer and Bostock's 2010 replication), c) run the experiment with 10 participants (or equivalent number of trials), and d) do basic analysis and reporting of the results.

For this assignment you should aim to write everything from scratch. For experimentation it is often necessary to control all elements of the chart.
You should definitely *reference* demo programs from books or the web, and if you do please provide a References section with links at the end of your Readme.

Going Beyond Cleveland-McGill
---

Several have expressed interest in conducting surveys of various sorts. I encourage you to move beyond Cleveland and McGill if you can think of other interesting visualization experiment designs and corresponding analyses. 

You might study how people interpret COVID visualizations or design an experiment on shapes or color, for example.
If you decide to go in a custom route, do plan to sync with staff so we can help you set acceptable parameters that would be fair to folks following the original route.

(Basically, we still want you to do a multi-trial study with each participant, to raise the chance that you get solid results.)

How you measure "error" and similar facets also matter. But you can't go wrong with finding a good visualization study online to start from :)

Requirements
---

- Look over Cleveland and McGill's original experiment (see the section below) and [watch this video](https://www.loom.com/share/636660b72d00436a8ae910f91d67a0c7) to get a sense of the experiment structure and where your visualizations will go.
- When viewing the example experiment video, note the following:
    - Trials are in random order.  
    - Each trial has a randomly generated set of 5-10 data points.  
    - Two of these data points are marked.  
    - (Note: the experiment UI and User Experience could be better. Plenty of design achievements here).
- Implement the data generation code **as described in the Cleveland & McGill and Heer & Bostock papers**. 
    - The goal is to generate a set of random datapoints (usually 5 or 10, with values be between 0 and 100) and to mark two of them for comparison in the trial. 
- Add 3 visualizations (i.e. conditions) to your experiment. When you are adding these visualizations, think about *why* these visualizations are interesting to test. In other words, keep in mind a *testable hypothesis* for each of the added visualization. Some good options include bar charts, pie charts, stacked-bar charts, and treemaps. You can also rotate your bar chart to be horizontal or upside-down as one of your conditions. You are encouraged to test unorthodox charts -- radar charts come to mind, but there are MANY possibilities here-- feel free to be creative!
    - Follow the style from Cleveland and McGill closely (e.g. no color, simple lines) unless you are specifically testing a hypothesis (e.g. color versus no color). Pay attention to spacing between elements like bars. Do not mark bars for comparison using color-- this makes the perceptual task too easy.
- After each trial, implement code that grades and stores participant’s responses.
- At the end of the experiment, to get the data, one easy option use Javascript to show the data from the current experiment\* (i.e. a comma separated list in a text box) and copy it into your master datafile. See the Background section below for an example of what this file should look like. (\*Alternately implement a server, if you're experienced with that sort of thing.)

** DATA SCIENTISTS! IT IS YOUR TIME TO SHINE **

- Figure out how to calculate "Error", the difference between the true percentage and the reported percentage.
- Scale this error using Cleveland and McGill’s log-base-2 error equation. For details, see the background section (there’s a figure with the equation). This becomes your “Error” column in the output. Make sure you use whole percentages (not decimal) in the log-base-2 equation. Make sure you handle the case of when a person gets the exact percentage correct (log-base-2 of 1/8 is -3, it is better to set this to 0). 
- Run your experiment with 10 or more participants, or-- make sure you get at least 200 trials **per visualization type** in total.  
    - Grab friends or people in the class.   
    - Run at least 20 trials per visualization type, per participant. This is to ensure that you cover the range of possible answers (e.g. 5%, 10%, ..., 95%)
- Make sure to save the resulting CSV after each participant. Compile the results into a master csv file (all participants, all trials).
- Produce a README with figures that shows the visualizations you tested and results, ordered by best performance to worst performance. Follow the modern Cleveland-McGill figure below -- though note that using names instead of icons is fine.
- To obtain the ranking, calculate and report the average log2Error for each visualization across all trials and participants. This should be straightforward to do in a spreadsheet.
- Use Bootstrapped 95\% confidence intervals for your error upper and lower bounds. Include these in your figures. Bootstrapped confidence intervals are easily implemented in R + ggplot2 using the `stat_summary` geom. You can also use Excel, Python, or many many other tools. Bootstrapped 95% CIs are **very** useful in modern experiment practice.
- Include example images of each visualization as they appeared in your experiment (i.e. if you used a pie chart show the actual pie chart you used in the experiment along with the markings, not an example from Google Images).

## General Requirements

1. Your code should be forked from the GitHub repo and published with GitHub Pages.
2. Your project should use d3 to build visualizations.
3. Your writeup (readme.md in the repo) should contain the following:

- Working link to the experiment hosted on GitHub Pages or some other site.
- Concise description and screenshot of your experiment.
- Description of the technical achievements you attempted with this project.
- Description of the design achievements you attempted with this project.

Background
---

In 1984, William Cleveland and Robert McGill published the results of several controlled experiments that pitted bar charts against pies and stacked-bar variants. 
Their paper, [Graphical Perception: Theory, Experimentation, and Application to the Development of Graphical Methods](https://doi.org/10.1080/01621459.1984.10478080) (Journal of the American Statistical Association, 1984), is considered a key paper in data visualization.
Heer and Bostock replicated it online in 2010: [Crowdsourcing Graphical Perception](https://doi.org/10.1145/1753326.1753357) (CHI 2010).
In particular, they ran a psychology-style experiment where users were shown a series of randomly-generated charts with two graphical elements marked like this:

![cleveland bar chart](img/cleveland-bar.png)

Participants were then asked, "What percentage is the smaller of the larger?". 
This was repeated hundreds of time with varying data and charts. 
By the end of the study, Cleveland and McGill had amassed a large dataset that looked like this:

![cleveland table](img/cleveland-table.png)

__Log-base-2 or "cm-error"__: The true percent is the actual percentage of the smaller to the larger, while the reported percent is what participants reported. 
Cleveland and McGill recognized that their analyses would be biased if they took `abs(ReportedPercent – TruePercent)` as their score for error. 
To compensate, they came up with a logarithmic scale for error with this equation:

![cleveland equation](img/cleveland-equation.png)

You’ll be implementing this error score as part of the lab. 
(Hint: it’s not a trick question, this is just to familiarize you with the experiment protocol). 
With this Cleveland-McGill error score you can better compare the performance of the charts you test to figure out which one performs the best.

As a baseline, compare your average Error scores to the following chart, which include both Cleveland and McGill’s results as well as more recent extensions of this experiment (lower error indicates better performance, and error bars are bootstrapped [95% confidence intervals](https://en.wikipedia.org/wiki/Confidence_interval)):

![cleveland results](img/cleveland-results.png)

GitHub Details
---

- [Fork the GitHub repository](https://docs.github.com/en/pull-requests/how-tos/work-with-forks/fork-a-repo). You now have a copy associated with your username.
- Make changes to index.html to fulfill the project requirements.
- Turn on GitHub Pages for your fork and publish from the `main` branch (Settings → Pages; see [configuring a publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)).
- Edit this README.md with a link to your GitHub Pages site, e.g. https://YourUsernameGoesHere.github.io/a3-experiment/
- Replace this file (README.md) with your writeup and Design/Technical achievements.
- To submit, make a [pull request from your fork](https://docs.github.com/en/pull-requests/how-tos/create-pull-requests/creating-a-pull-request-from-a-fork) on the original repository.
- Name your submission using the following scheme: 
```
a3-FirstLastnameMember1-FirstLastnameMember2-FirstLastnameMember3-...
```
