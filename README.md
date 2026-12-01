Assignment 3 - Replicating a Classic Experiment  
===
CS4804: Data Visualization | Worcester Polytechnic Institute | B-Term 2026
# Team: Creative Team Name
## Team Members:
**John Porter** - https://github.com/johnp958

**Jake Dorick** - https://github.com/jdorick

**Jim Murcia Calderon** - https://github.com/jimMC06

Git Page/Live Experiment Website: https://jimmc06.github.io/a3-experiment-Team-creative-team-name-/

# Project Overview
Our goal for Assignment 3 was to replicate the experiment inspired by Cleveland and McGill (1984) and Heer and Bostock (2010).

The experiment was a graphical perception experiment where participants were presented with different visualization types and had to attempt to correctly guess numerical values expressed by each visualization without being given exact numbers.

For our replication we used the following visualization types:
- Bar charts
- Pie charts
- Stacked bar charts

Developed using JavaScript, D3.js, HTML, and CSS

# Methodology
The experiment consisted of 60 trials per participant, with 20 trials for each visualization type in randomized order. Each trial displayed a randomly generated visualization consisting of 5-10 data points. Two of the data values were marked using a dashed outline and a black dot. Participants were then asked to estimate what percentage the smaller marked value was the larger marked value, their response was then recorded along with the true correct value. At the end of the experiment, all participant responses were exported to individual CSV files and submitted to a Supabase database for storage. The collected results were then compiled into a master CSV file to perform statistical analysis.

All in all, the study collected 600 total responses from 10 participants.

# Our Graphs

Tutorial:

![Tutorial](img/tutorial.png)

### Visualizations from Best to Worst Performance
Bar Chart:

![Bar Chart](img/bar-chart.png)

Pie Chart:

![Pie Chart](img/pie-chart.png)

Stacked Bar Chart:

![stacked Bar Chart](img/stacked-bar-chart.png)


# Results and Analysis
Result Mean Error Confidence Intervals of each Graph

![mean error ci](img/mean_error_ci.png)

Participant accuracy was evaluated using the Cleveland–McGill log₂ error calculation, with exact matches assigned an error score of zero. To be specific we used log2(|Judged Percent - True Percent| + 1/8). 

| Visualization | n trials | Mean Log2 Error | 95% Confidence Interval (lower, upper)|
| --- | --- | --- | --- |
| Bar Chart | 200 | 1.111287 | 0.950791 - 1.276657 |
| Pie Chart | 200 | 2.164806 | 1.955202	- 2.378681 |
| Stacked-Bar Chart | 200 | 2.261876 | 2.056438	- 2.460819 |

Our results show bar charts producing the lowest average error, followed by pie charts, and lastly stacked bar charts. This suggests that participants in our experiment were more accurate when perceiving values from bar lengths rather than comparing pie slices or stacked bar segments.

### Limitations
However, due to the fact that we only tested 10 people our data cannot be used to make a concrete statement as our sample size is not large enough to apply to a population. To add upon this our data showed pie charts performing better than stacked bar charts, however, their confidence intervals overlapped. Thus, our results alone do not establish a statistically significant difference between stacked bar charts and pie chart and further statisical testing would need to be conducted to truly come up with a conclusion.

# Design and Technical Achievements

## Design Achievements
- Implemented a simple and dedicated experiment interface with a sidebar for questions and answers inspired by reVISit's interface layout in their Cleveland–McGill experiment.
- Added a progress bar and a trial counter so users dont feel overwhelmed or lost
- Consistent black and white style interface, with all marked indices being marked by both a black dot and a dashed outline
- Added a dedicated tutorial page with a worked through example to help users understand how to participate in the experiment
- Added a dedicated welcome and Goodbye/Thank You page

## Technical Achievements
- Participant responses were recorded (with calculated error scores) using a participant ID and automatically exported to individual CSV files
- Online response submission using Supabase database for storage.
- The collected results were then compiled into a master CSV file for statistical analysis.
- Python used for result statistical analysis and visualization 

---
### References and Sources

Cleveland, W. S., & McGill, R. (1984). Graphical perception: Theory, experimentation, and application to the development of graphical methods. Journal of the American Statistical Association. https://doi.org/10.1080/01621459.1984.10478080

Heer, J., & Bostock, M. (2010). Crowdsourcing graphical perception: Using mechanical turk to assess visualization design. CHI 2010. https://doi.org/10.1145/1753326.1753357

D3.js: https://d3js.org/
Supabase: https://supabase.com/

(**used as reference**) ReVISit: https://revisit.dev

### Running the Experiment Locally
Run through a local server using:

```
npx --yes http-server . -p 8000 -c-1
```

Then open http://localhost:8000/.
