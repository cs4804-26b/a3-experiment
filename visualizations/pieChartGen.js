import * as d3 from "https://cdn.jsdelivr.net/npm/d3@7/+esm";

export function renderPieChart(container, trial)
{

    // set the dimensions and margins of the graph
    const width = 450,
        height = 450,
        margin = 40,
        dot_radius = 3.5;

    // The radius of the pieplot is half the width or half the height (smallest one). I subtract a bit of margin.
    const radius = Math.min(width, height) / 2 - margin

    // append the svg object to the div called 'my_dataviz'
    const svg = d3.select(container)
        .append("svg")
        .attr("width", width)
        .attr("height", height)
        .append("g")
        .attr("transform", `translate(${width / 2}, ${height / 2})`);


    // Compute the position of each group on the pie:
    const pie = d3.pie().sort(null).value(d => d.value);
    const slices = pie(trial.values.map((value, index) => ({ value, index })));
    
    // Now I know that group A goes from 0 degrees to x degrees and so on.

    // shape helper to build arcs:
    const arcGenerator = d3.arc()
        .innerRadius(0)
        .outerRadius(radius)

    // Build the pie chart: Basically, each part of the pie is a path that we build using the arc function.
    svg
        .selectAll('mySlice')
        .data(slices)
        .join('path')
        .attr('d', arcGenerator)
        .attr("class", "slice")
        .attr('fill', "white")
        .attr("stroke", "black")
        .style("stroke-width", "2px")
        .style("opacity", 0.7)

    // Now add the annotation. Use the centroid method to get the best coordinates
    svg
        .selectAll('marker')
        .data(slices.filter(d => trial.marked.includes(d.data.index)))
        .join("circle")
        .attr("class", "marker")
        .attr("cx", d => arcGenerator.centroid(d)[0])
        .attr("cy", d => arcGenerator.centroid(d)[1])
        .attr("r", dot_radius)
        .attr("fill", "black");
}

export default {
  id: 'pie',
  goal: 'Estimate what percent the smaller marked slice is of the larger.',
  render: renderPieChart
};