# Assignment 3 - Replicating a Classic Experiment  
### **Team**: Param Amre, Victoria Pan, Alexa Saur, Garrett Campbell

### Experiment Link: 

https://a3-experiment-b26.edgecompute.app/

---

## **Experiment Description**

Participants looked at scatterplots with 100 points whose size encoded a value from 0 to 99, and answered questions about summary statistics of those values (max, min, median, average). We varied whether the same value was also encoded in color.

Each participant completed 60 trials: 20 per condition, 5 per statistic per condition. Datasets are generated from a per-session seed (uniform integers 0 to 99, 100 points). The task order within each block is shuffled. Block order was fixed: size only, then rainbow-ish, then basic gradient

Participants: 11 total, 660 trials in total, 220 per condition.

### **Hypothesis:** 
Color does have an impact on a user’s ability to distinguish mins/maxes/averages/median, etc. (color makes it easier for users to identify how large or small a data point is on a 1-100 scale).  
* Color gradient lowers error vs. size alone
* Basic gradient lowers error vs. rainbow gradient 

---

### **Conditions/Visualization:**
| Condition | Description | Example |
|---|---|---|
| Size only (no color) | Black points, size encodes value. Served as control. | ![size only](img/a3-none-vis.png) |
| Size + basic gradient | Single-hue sequential ramp, randomly one of Blues, Greens, Greys, Oranges, Purples, Reds, with a color bar legend. | ![basic gradient](img/a3-gradient-vis.png) |
| Size + rainbow | Randomly one of Turbo, Viridis, Inferno, Plasma, Warm, Cool, with a color bar legend. | ![rainbow-ish](img/a3-rainbow-vis.png) |

### **Tasks:**
| Statistic | What the participant does | What is recorded |
|---|---|---|
| Maximum | Clicks the point with the largest value | The value of the clicked point |
| Minimum | Clicks the point with the smallest value | The value of the clicked point |
| Mean | Types a whole number (0 to 99) | The typed number |
| Median | Types a whole number (0 to 99) | The typed number |

---
### Data:
* Participant results compiled into a master csv (data/responses.csv)
* Calculations/analysis done in spreadsheet (data/analysis.csv)

### Metrics:
* Raw error (percentage points): the gap between the clicked point's value and the true value (0 if the right value was clicked)
* Log2 error: set to 0 when the raw error is exactly 0
* Click accuracy: 1 if the clicked value equals the true extreme (value equality, so ties count as correct).
* Confidence intervals: bootstrapped 95% intervals

### **Results:**

Ranking by mean log₂ error (lower is better)

![ranked conditions](img/a3-ranked-conditions-vis.png)

Note: This task is different from the original percentage-of-the-larger task, so we did not compare our log₂ errors with the Cleveland-McGill baseline chart directly.

By Statistic

![stats](img/a3-statistics-vis.png)
* Rainbow was best on the mean but worst on the median 
* Basic gradient was worse on the minimum and better than size on the maximum and mean

---

## **Conclusion:**
Our **hypothesis was not supported** by the analysis: the addition of color did not significantly lower error relative to size alone, and the basic gradient had higher error compared to the rainbow. 

**Limitations:**
* Basic gradient: the lowest value maps to an almost-white color, which is then shown against a white page (in this condition, the smallest points were nearly invisible)
* Median, mean: with uniform values and 100 points, the true mean and median fall within a few points of 50
* Small sample: wide CIs

---

## **Technical Achievements**
- Deployment using cloud provider [Fastly](https://www.fastly.com/), to both serve the page and store data
- Created api that makes each 'random' run through the survey deterministic, using a psuedorandom number generator ([PRNG](https://en.wikipedia.org/wiki/Pseudorandom_number_generator))
  - API returns a 128 bit seed used by the client to generate random numbers when the survey is started. The client uses [this implementation of the sfc32 PRNG](https://github.com/bryc/code/blob/master/jshash/PRNGs.md#sfc32) to then generate data points, and the task type order within each visualization section
- API includes a token that can be used to validate that the submission was completed in under 6 hours, using a SHA-3 checksum.
  - Hash is generated from the a (32 bit, in standard base64) secret key, and the string "a3-survey-v1|*64 bit seed in base16*.*start time in UNIX Seconds*|*participant name*"
  
## **Design Achievements**
- Plots are made with color scales and d3 does not have a built-in colorbar display for plots. Instead, we added repeating rectangles of color to create a color scale for the user to answer questions more easily
- Questions about the plots use both clicking on dots in the plot as well as entering in a number so we could ask a broader range of questions in an intuitive way for the user
- Plot color scales are randomized so that the user doesn't see only one gradient scale and one rainbow scale to better test our hypothesis

---
## References:
* Albers, Correll & Gleicher 2014: https://pmc.ncbi.nlm.nih.gov/articles/PMC4204486/
* Davis et al. 2024: https://arxiv.org/abs/2212.10533
* Hong, Witt & Szafir 2022: https://arxiv.org/abs/2108.03766
* Kim & Heer 2018: https://idl.cs.washington.edu/files/2018-TaskDataEffectiveness-EuroVis.pdf
* Liu & Heer 2018: https://idl.cs.washington.edu/files/2018-QuantitativeColor-CHI.pdf
