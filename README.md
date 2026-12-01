# Description
**Team members**: Allyson Sterling, Catherine Foley, Logan Kippnick, Kamala Greenwood
**Survey link**: https://wpi.qualtrics.com/jfe/form/SV_9Hr4D2j1pTUAGnY

Our team designed a survey to study perception of pie charts in various conditions. We picked a range of percentages, and surveyed participants on different alignments and directions of the pie chart.

## Survey Data Visualization
![Whisker plot: log2 error per pie chart configuration](img/log2Error.png)

_Log2 error per pie chart alignment surveyed_

![Bar chart: average correctness by question](img/avgCorrectnessByQuestion.png)

_Average correctness per survey question_

## Sample Pie Charts: 5 configurations representing 35%
![Pie chart: 35% top aligned and clockwise](charts/top_cw_35.svg)

_Top aligned, clockwise_

![Pie chart: 35% top aligned and counterclockwise](charts/top_ccw_35.svg)

_Top aligned, counterclockwise_

![Pie chart: 35% right aligned and clockwise](charts/right_cw_35.svg)

_Right aligned, clockwise_

![Pie chart: 35% random aligned and clockwise (1)](charts/rand1_cw_35.svg) ![Pie chart: 35% random aligned and clockwise (2)](charts/rand2_cw_35.svg)

_Two different random alignments, clockwise_


# Achievements
## Technical Achievements
We used JavaScript and the d3 library to generate the pie charts for this experiment. JavaScript, however, is designed to run in a browser, and downloading 50 SVGs from a browser is a little crazy. Instead, we used NodeJS to run the program as a script locally and export the generated image paths as files directly into the directory.

The script generates 55 different pie charts, 5 for each configuration of the 11 different percentages we tested. The script ensures that the random alignments generated are at least 10% away from any multiple of 25%. This ensures that the starting edge of the slice is far enough away from any possible orthoginal reference point.

We then designed our survey using Qualtrics. While none of us had experience using Qualtrics, we decided that it would be a reliable source, and a few brief internet sources told us that we would be able to get some particularly useful information quite easily, such as how late into the survey a participant responded to a particular question. Using Although we were unable to automate the generation of questions, Qualtrics saved us a lot of time and will continue to save us time in analysis, and made our survey look more official due to the WPI branding.

After starting to populate our questions, we quickly discovered that Qualtrics does not accept SVG files as images, so we had to convert all of them to PNGs using an in-browser converter that does not require uploading and downloading the images. While we did not design this converter, we found it to be a particularly helpful use of WebAssembly.

Qualtrics allows us to export our data as CSV files, which we then used Excel to process. We automated many parts of the processing, such as calculating average answers, average correctness, standard deviation, and log2 errors per person per question.

## Design Achievements
We were able to design a survey that looked official and people were willing to take. We got 15 responses, which was nice because it meant we were able to remove our own responses while still meeting our requirements, reducing bias in the data sheet.

Our pie chart generator script was also designed in such a way that it was easy to customize, so we could easily change their appearance and agree as a team on how they should look at the survey. We were deciding between the slice having a dot or being shaded, and we ended up finding the shaded version easier, so all we had to do was change a few constants and we were good to go.

In the responses, we noticed that some participants had flipped which slice of the pie chart they were measuring (although the question clearly asked for the shaded section), so we developed a heuristic to detect when such a phenomenon occurred, which we plan to automate to flip values to process on a second Excel sheet. We changed user’s answers when the absolute value of their answer minus the correct answer was smaller than 40, |input - correct_- anwser| >40. We input their answer as the compliment of their input. For example, if the correct answer was 85% and the user said 10% we changed their answer to 90%.


# Room for Improvement
- We noticed that some people struggled to understand which slice they were being asked to measure. We had debated adding the Clevland McGill dot but thought the shaded slice might have been more clear. In retrospect, maybe the dot would have been useful.
- It would be interesting to measure if people tended to switch the slices when the shaded (target) slice is larger than 50%. We hypothesized that some people, when rushing or exhausted after many questions, may tend to default measuring the smaller slice.
- If we had more time, it would be interesting to duplicate our analysis with the data that was not corrected for reading the wrong slice.
- We wanted to be able to make a graph of a person’s accuracy over time, but with the questions being randomized we were not able to figure out how to collect order data. Qualtrics may offer support for this.
- Due to our short timeline after creating the survey, our workflow involved working with an exported .xlsx file. Moving forward, it would be better to move to Python to be able to automate more processes and work with larger data.

# Future Work
We plan to continue collecting and visualizing this data as our final project. We believe the results on this survey can lead us to many interesting conclusions. Our simple interpretations from the Excel spreadsheet proved to us that there is much a story to tell if we’re able to more effectively visualize this data in different ways. For example, certain percentages tended to have more accuracy over others. This was also a very long survey, so we may be able to study accuracy over the duration of the study per participant to study survey fatigue, and possibly offer an explanation for the participants who measured the wrong slice.


# Script Usage: Pie Chart Generation
To generate the pie charts, run `npm install` then `npm run generate`. This will overwrite any existing `.svg` files in the `/charts` directory.
