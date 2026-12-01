Randy Gomez
Emilio Burgos
Christopher McGowen
# a3-DataVis-experiment
Website:https://emilioburgos947.github.io/a3-experiment/

# a3
Assginment 3 was to replicate an experiment, a Cleveland and McGill style experiment built with d3.
Two dots are marked in a chart and the participant types what percent the smaller one is of the larger one.

# The Experiment:
Each participant does 60 trials, 20 of each of the 3 charts we have in random order. Every trial has 5 or 10 random values with two marked. Error is log(|reported - true| + 1/8) and is set to 0 when the answer is right. I gave this to the ten people, got the CSV file from each and entered each one to a master file.

# Charts and Hypothesis
Bar chart: Position on a common scale should be the easiest to judge, I expect the lowest error here
Stacked bar: The marks don't share a baseline so I do expect more error here than the bar chart
Pie Chart: Angles are harder to judge than position like in the stacked bar so I expect the highest error here in the pie chart

# Results:
Our Hypothesis was correct but some people eyeballed it cause of time constraints they had in their lives. Despite this discrepancy, however, the results still managed to match our expectations. The fact that this persisted despite extenuating circumstances implies that our hypothesis must have been extremely correct.

# Technical Achievements:
Built all three charts from scratch in d3 and SVG shapes with no library. I used scaleBand for the bars and pie + arc for the pie charts
Trials are all shuffled so each time you reload it will mix every chart
Only checks numbers from 0-100
Results come out as text that is easily convertible into a csv file.

# Design Achievements:
I tried following the original Cleveland-McGill style with the black outlines, no color and using the dot. 
I tried to make good charts for each type to look the most professional.
You can use the numberkeys, backspace, and enter keys.
The charts all have the same size for every trial so the only thing that changes is the type of chart. In other words, the same data can be represented randomly in 3 different visual forms.

<img width="416" height="263" alt="screenshot3" src="https://github.com/user-attachments/assets/2dde4357-bbdb-47dc-84de-756a09a2a1c1" />
<img width="870" height="505" alt="screenshot2" src="https://github.com/user-attachments/assets/bb0c8a2f-ac20-4a5e-ada7-e3b9aedd51e8" />
<img width="428" height="299" alt="screenshot1" src="https://github.com/user-attachments/assets/a067070b-3828-4296-8332-9a1a2084d70a" />
