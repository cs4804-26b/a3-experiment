Assignment 3 - Replicating a Classic Experiment  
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
