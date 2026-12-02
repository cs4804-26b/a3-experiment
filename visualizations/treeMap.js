import * as d3 from "https://cdn.jsdelivr.net/npm/d3@7/+esm";

export function renderTreeMap(container, trial)
{
//  set dimensions and margins 
const margin = {top: 10, right: 10, bottom: 10, left: 10},
    width = 445 - margin.left - margin.right,
    height = 445 - margin.top - margin.bottom;

// append the svg object to the body of the page
const svg = d3.select(container)
    .append("svg")
    .attr("width", width + margin.left + margin.right)
    .attr("height", height + margin.top + margin.bottom)
    .append("g")
    .attr("transform", `translate(${margin.left},${margin.top})`);

    // builds a hierarchy, one root, one leaf per value
    const root = d3.hierarchy({
        children: trial.values.map((value, index) => ({value, index}))
    }).sum(d => d.value);

    // d3.treemap computes the position of each element of the hierarchy
    d3.treemap()
        .size([width, height])
        .padding(0)
        .tile(d3.treemapSquarify)(root);

    // drawing rectangles
    svg
        .selectAll("rect")
        .data(root.leaves())
        .join("rect")
        .attr('x', d => d.x0)
        .attr('y', d => d.y0)
        .attr('width', d => d.x1 - d.x0)
        .attr('height', d => d.y1 - d.y0)
        .attr("fill", "white")
        .attr("stroke", "black")
        .attr("stroke-width", 2)
        .attr("shape-rendering", "crispEdges");

    // mark two sections
    svg
        .selectAll('marker')
        .data(root.leaves().filter(d => trial.marked.includes(d.data.index)))
        .join("circle")
        .attr("class", "marker")
        .attr("cx", d => (d.x0 + d.x1) / 2)
        .attr("cy", d => (d.y0 + d.y1) / 2)
        .attr("r", 4)
        .attr("fill", "black");
}

export default {
  id: 'tree',
  goal: 'Estimate what percent the smaller marked section is of the larger.',
  render: renderTreeMap
};