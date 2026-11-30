import * as d3 from "https://cdn.jsdelivr.net/npm/d3@7/+esm";

import {generateTrial} from "./dataGenerator.js";


export function drawPie(n, ratioPct)
{


    // set the dimensions and margins of the graph
    const width = 450,
        height = 450,
        margin = 40;

    // The radius of the pieplot is half the width or half the height (smallest one). I subtract a bit of margin.
    const radius = Math.min(width, height) / 2 - margin

    // append the svg object to the div called 'my_dataviz'
    const svg = d3.select("#my_dataviz")
        .append("svg")
        .attr("width", width)
        .attr("height", height)
        .append("g")
        .attr("transform", `translate(${width / 2}, ${height / 2})`);

    // Create dummy data
    const trial = generateTrial(n, ratioPct);
    const data = trial.values;
    const marked = trial.marked;


    // Compute the position of each group on the pie:
    const pie = d3.pie()
        .value(function (d) {
            return d[1]
        })
    const data_ready = pie(Object.entries(data))
    // Now I know that group A goes from 0 degrees to x degrees and so on.

    // shape helper to build arcs:
    const arcGenerator = d3.arc()
        .innerRadius(0)
        .outerRadius(radius)

    // Build the pie chart: Basically, each part of the pie is a path that we build using the arc function.
    svg
        .selectAll('mySlices')
        .data(data_ready)
        .join('path')
        .attr('d', arcGenerator)
        .attr('fill', "white")
        .attr("stroke", "black")
        .style("stroke-width", "2px")
        .style("opacity", 0.7)

    // Now add the annotation. Use the centroid method to get the best coordinates
    svg
        .selectAll('mySlices')
        .data(data_ready.filter(d => marked.includes(d.index)), d => d.index)
        .join("circle")
        .attr("class", "marker")
        .attr("cx", d => arcGenerator.centroid(d)[0])
        .attr("cy", d => arcGenerator.centroid(d)[1])
        .attr("r", 5)
        .attr("fill", "black");

}