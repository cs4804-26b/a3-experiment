Assignment 3 - Alex Lowczyk & Keagan Hitt's 2026 Midterms
===
Link to Project: https://a3-keaganhitt-alexlowczyk.onrender.com/

# Experiment
---
The experiment that we decided to conduct involved taking common visualizations that are utilized to represent the results of the election and analyze how well people are able to interpret the results of the data solely from the visualization. The method in which we implemented this was that throughout the survey each visualiztion showed up 20 times within random questions of the survey. In each question there would be 2 of those visualization types on the left and right with each having a random percentage being democrat with the rest of the visualization on each side being republican. Then the user would have to answer what is the percentage of the visualization of the smaller total percentage of democrats relative to the visualization with the larger total percentage of democrats. Each question would contain a label of the visualization type, a quick brief about the visualizations followed by the visualizations and the question. The user would then answer their estimate using a slider bar or text box at the bottom. The user can only answer in a number that is a multiple of 5. 

# Visualization 1: The Needle
The first representation we did was the New York Times needle which represents the estimated chance of each party winning. When the needle is further to the left and therefore further into the blue the democrats are more likely to win and vice versa with the needle on the right being further to the right. With this visualization the user needs to estimate based on the needles positioning what is the percentage of the less democratic needle estimate of the larger democratic needle estimate. 
 ![alt text](<Screenshot 2026-11-30 113654.png>)

# Visualization 2: Barbell Graph
The next representation we did was a barbell graph which took the states of Oklahoma and Massachussets and plotted their percentage of democratic voters along the x axis connecting them with a line that had the total of both states population combined democratic voters plotted in the middle. The user needed to estimate what percentage of the state with less democratic voters whether it be MA or OK was within the state with the larger number of democratic voters.
![alt text](<Screenshot 2026-11-30 113638.png>)


# Visualization 3: House of Representative Arch
The third representation was the arch of many small circles that is used to represent how many seats within the house of representatives that each party won. The democrats get a certain number of houses on the left and the republicans fill in the rest of the house seats that the democrats lost. The user took the visualization with less democratic seats and therefore has less blue circles and guess what the percentage of the smaller one is of the arch that has more democratic seats and therefore has more blue circles within it.
![alt text](<Screenshot 2026-11-30 114622.png>)

# Visualization 4: Senate Map
The final visualization is the map of the United States that is used to represent Senate Elections where each state that is voting that year is red or blue based on the majority that won in that specific state. In a typical election not all states vote however in our visualization we decided to have each state represented as either red or blue to make sure users don't have to factor in the idea of how much a neutral state would affect things. Each visualization has a number of red and blue states and the user needs to find the visualization with more blue states and compare it to the map with less blue states and see what the percentage is for the map with less blue states of the map with more blue states
![alt text](<Screenshot 2026-11-30 115819.png>)

# Technical Acheivements:
We added one more visualization than needed containing 4 visualizations instead of 3. We also added a server implementation as well as a database using MongoDB. Instead of using Github Pages we decided to deploy our website on Render.

# Design Acheviments:
Instead of just having generic graphs such as a bar chart or a line graph we added more creative and specific visualizations such as the needle. We followed a specific theme of elections and the typical visualizations used during an election.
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


**Note to grader**: We did not include the 5-10 randomized data points, although we did discuss our plans with Professor Harrison and he did approve our plan to only compare two charts.

## Technical Achievements

## Design Achievements
- **Consistent Color, Font Choice**: Consistently used the same red/blue colors and used Arial for each font. Red: #f50000, Blue: #002df5. In the Needle, various shades of these two colors were used instead with decreasing saturation and/or lightness.
