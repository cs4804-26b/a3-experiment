Assignment 3 - Alex Lowczyk & Keagan Hitt's 2026 Midterms
===
Link to Project: https://a3-keaganhitt-alexlowczyk.onrender.com/

# Experiment
The experiment that we decided to conduct involved taking common visualizations that are utilized to represent the results of the election and analyze how well people are able to interpret the results of the data solely from the visualization. The method in which we implemented this was that throughout the survey each visualization showed up 20 times within randomized questions of the survey. In each question there would be 2 of those visualization types - one on the left and one on the right, with each having a random percentage being democrat with the rest of the visualization on each side being republican. Then, the user would have to answer what is the percentage of the visualization of the smaller total of democrats relative to the visualization with the larger total of democrats. Each question would contain a label of the visualization type, a quick brief about the visualizations followed by the visualizations and the question. The user would then answer their estimate using a slider bar or text box at the bottom. The user can only answer in a number that is a multiple of 5. 

We did end up having 10 participants and we achieved 200 trials per visualization. Our data file is labeled "experiment_results.csv". These trials were in random order.

# Visualization 1: The Needle
The first representation we did was the New York Times needle which represents the estimated chance of each party winning. When the needle is further to the left and therefore further into the blue the Democrats are more likely to win and vice versa with the needle on the right being more likely for Republicans to win. With this visualization the user needs to estimate based on the needles positioning what is the percentage of the less Democratic needle estimate of the larger Democratic needle estimate. 

Hypothesis: The accuracy on this graph will be somewhat low, similar to a pie chart, as it primarily is a measure of angle.

 ![NYT Needle](<img/Screenshot 2026-11-30 113654.png>)

# Visualization 2: Barbell Graph
The next representation we did was a barbell graph which took the states of Oklahoma and Massachussets and plotted their percentage of democratic voters along the x axis, connecting them with a line that had the total of both states population combined democratic voters plotted in the middle. The user needed to estimate what percentage the proportion of the state with less democratic voters, whether it be MA or OK, was of the proportion from the state with the larger number of democratic voters.

Hypothesis: The accuracy on this graph will be the highest of the four, as it has a clearly labeled axis and the points correspond to a point on the axis. This will likely be similar to a bar graph. 

![Barbell Graph](<img/Screenshot 2026-11-30 113638.png>)


# Visualization 3: House of Representative Arch
The third representation was the arch of many small circles that is used to represent how many seats within the house of representatives that each party won. The democrats get a certain number of houses on the left and the republicans fill in the rest of the house seats that the democrats lost. The user took the visualization with less democratic seats and therefore has less blue circles and guess what the percentage of the smaller one is of the arch that has more democratic seats and therefore has more blue circles within it.

Hypothesis: This will have similar accuracy to the Needle, as it is another angle measurement chart. However, the accuracy is expected to be somewhat higher, as seats can be counted. 

![House Map](<img/Screenshot 2026-11-30 114622.png>)

# Visualization 4: Senate Map
The final visualization is the map of the United States that is used to represent Senate Elections where each state that is voting that year is red or blue based on the majority that won in that specific state. In a typical election not all states vote, however, in our visualization we decided to have each state represented as either red or blue to make sure users don't have to factor in the idea of how much a neutral state would affect things. Each visualization has a number of red and blue states and the user needs to find the visualization with more blue states and compare it to the map with less blue states and see what the percentage is for the map with less blue states of the map with more blue states

Hypothesis: The accuracy of this chart will be the lowest by far, as the area of each data point appears to weight it more although each state counts the same. Additionally, the states are mixed with each other, so it creates a type of noise that may be hard to sift through. This is expected to be lower accuracy than any chart in the original Cleveland-McGill experiment because of these distraction items.

![Senate Map](<img/Screenshot 2026-11-30 115819.png>)

# Results
It was recommended in the README to scale exactly correct answers to 0, so here are our results when that is considered:  
![Results (Scaled to 0)](<img/Results 0.png>)  

However, to compare with the original Cleveland-McGill experiment, we also reported our error using that scaling equation - meaning exactly correct answers have an error of -3:  
![Results (Scaled to -3)](<img/Results Cleveland.png>)  
Original Cleveland-McGill Results:  
![Original Results](<img/cleveland-results.png>)  

The results were somewhat different than expeted, particularly in the Needle. One likely reason for the Needle's error being much higher than we predicted is that many people expected the Needle leaning more to the right to equal a higher percentage, so their error would be very high. If there was an axis on the needle it would likely have been far more accurate, but our goal was to replicate the original NYTimes Needle. The Barbell graph might also have been less accurate than expected, despite being the most accurate, as it was similar to the House graph. This may also be due to confusing directions, as we included a "total votes" mostly for the theming, but some participants assumed this was part of the question. 

The House was somewhat more accurate than expected, similar to the stacked bar charts in the original experiment. This could be because the ability to count the circles made the visualization far more accurate than a simple area-based visualization. Meanwhile, the Senate map was not the least accurate visualization, which could additionally be due to the ability to count states. Most people would not count states if there were 10-40 states, but it was very simple to count 5 states and obtain relatively accurate numbers from that. Still, it wasn't very accurate, as it was mostly similar to the area-based visualizations from the original experiment.

# Technical Acheivements:
- **Extra visualization**: We added one more visualization than needed containing 4 visualizations instead of 3.
- **Server Implementation w/ Express & MongoDB**: We also added a server implementation as well as a database using MongoDB. 
- **Website Deployment w/ Render**: Instead of using Github Pages we decided to deploy our website on Render to maintain a backend database.
- **Python + Matplotlib Results**: Our results were graphed using Python + Matplotlib, in addition to using Scipy for the bootstrapped confidence intervals. 
- **Map visualization**: Built map using TopoJSON library to draw and fill states with colors.

# Design Acheviments:
- **Unique graph types**: Instead of just having generic graphs such as a bar chart or a line graph, we added more creative and specific visualizations such as the Needle.
- **Theming - 2026 Midterms**: We followed a specific theme of elections and the typical visualizations used during an election.
    - *Real Visualizations*: Each visualization shown in our survey is a real visualization that we found used to deliver information about the 2026 Midterms.
- **Consistent Color, Font Choice**: Consistently used the same red/blue colors and used Arial for each font. Red: #f50000, Blue: #002df5. In the Needle, various shades of these two colors were used instead with decreasing saturation and/or lightness.

**Note to grader**: We did not include the 5-10 randomized data points, although we did discuss our plans with Professor Harrison and he did approve our plan to only compare two charts.