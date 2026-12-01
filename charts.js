import * as d3 from "https://cdn.jsdelivr.net/npm/d3@7/+esm";
import { truePercentOf } from "./results.js";

const margin = 20;
const fullWidth = 800;
const fullHeight = 600;
const width = fullWidth - margin * 2;
const height = fullHeight - margin * 2;

const svg = d3
  .select("#container")
  .append("svg")
  .attr("width", fullWidth)
  .attr("height", fullHeight);

const strokeWidthRect = 4;
svg
  .append("rect")
  .attr("x", margin - strokeWidthRect / 2)
  .attr("y", margin - strokeWidthRect / 2)
  .attr("width", width + strokeWidthRect)
  .attr("height", height + strokeWidthRect)
  .attr("fill", "none")
  .attr("stroke", "#000")
  .attr("stroke-width", strokeWidthRect);

const chart = svg
  .append("g")
  .attr("transform", `translate(${margin}, ${margin})`);

export function genData(numGroups, minSize = 2) {
  const weights = Array.from(
    { length: numGroups },
    () => (1 - Math.random()) ** 2,
  );
  const weightSum = weights.reduce((sum, w) => sum + w, 0);

  const distributable = 100 - numGroups * minSize;
  const values = weights.map((w) =>
    Math.round(minSize + (w / weightSum) * distributable),
  );

  const diff = 100 - values.reduce((sum, v) => sum + v, 0);
  const maxIdx = values.indexOf(Math.max(...values));
  values[maxIdx] += diff;

  return [Object.fromEntries(values.map((v, i) => [`group_${i}`, v]))];
}

const shapeFill = "#fff";
const shapeStroke = "#000";
const shapeStrokeWidth = 1.5;
const padding = 40;

const markRadius = 4;
const markFill = "#000";

function drawMarks(parent, points) {
  parent
    .selectAll("circle.mark")
    .data(points)
    .join("circle")
    .attr("class", "mark")
    .attr("cx", (d) => d[0])
    .attr("cy", (d) => d[1])
    .attr("r", markRadius)
    .attr("fill", markFill);
}

export function genVis(chartType = "stacked") {
  const numGroups = Math.floor(Math.random() * (10 - 5 + 1)) + 5;
  
  let randData, keys, markedKeys, markedValues, truePercent;

  do {
    randData = genData(numGroups);
    keys = Object.keys(randData[0]);
    markedKeys = d3.shuffle(keys.slice()).slice(0, 2);
    markedValues = markedKeys.map((key) => randData[0][key]);
    truePercent = truePercentOf(...markedValues);
  } while (truePercent < 5 || truePercent > 95);

  chart.selectAll("*").remove();

  if (chartType === "stacked") {
    const stackedSeries = d3.stack().keys(keys)(randData);
    const barWidth = 100;
    const barX = (width - barWidth) / 2;

    const y = d3
      .scaleLinear()
      .domain([0, 100])
      .range([height - padding, padding]);

    chart
      .append("g")
      .attr("transform", `translate(${barX - 10}, 0)`)
      .call(d3.axisLeft(y).tickValues([0, 100]));

    chart
      .selectAll("rect.segment")
      .data(stackedSeries)
      .join("rect")
      .attr("class", "segment")
      .attr("x", barX)
      .attr("width", barWidth)
      .attr("y", (d) => y(d[0][1]))
      .attr("height", (d) => y(d[0][0]) - y(d[0][1]))
      .attr("fill", shapeFill)
      .attr("stroke", shapeStroke)
      .attr("stroke-width", shapeStrokeWidth);

    drawMarks(
      chart,
      stackedSeries
        .filter((d) => markedKeys.includes(d.key))
        .map((d) => [barX + barWidth / 2, (y(d[0][0]) + y(d[0][1])) / 2]),
    );
  } else if (chartType === "bar") {
    const entries = keys.map((key) => ({ key, value: randData[0][key] }));

    const x = d3
      .scaleBand()
      .domain(keys)
      .range([padding, width - padding])
      .padding(0.2);

    const y = d3
      .scaleLinear()
      .domain([0, 100])
      .nice()
      .range([height - padding, padding]);

    chart
      .append("g")
      .attr("transform", `translate(0, ${height - padding})`)
      .call(d3.axisBottom(x));

    chart
      .append("g")
      .attr("transform", `translate(${padding}, 0)`)
      .call(d3.axisLeft(y).tickValues([0, 100]));

    chart
      .selectAll("rect.bar")
      .data(entries)
      .join("rect")
      .attr("class", "bar")
      .attr("x", (d) => x(d.key))
      .attr("y", (d) => y(d.value))
      .attr("width", x.bandwidth())
      .attr("height", (d) => y(0) - y(d.value))
      .attr("fill", shapeFill)
      .attr("stroke", shapeStroke)
      .attr("stroke-width", shapeStrokeWidth);

    drawMarks(
      chart,
      entries
        .filter((d) => markedKeys.includes(d.key))
        .map((d) => [x(d.key) + x.bandwidth() / 2, y(d.value) - 10]),
    );
  } else if (chartType === "pie") {
    const entries = keys.map((key) => ({ key, value: randData[0][key] }));
    const radius = Math.min(width, height) / 2 - padding;

    const pie = d3
      .pie()
      .value((d) => d.value)
      .sort(null);

    const arc = d3.arc().innerRadius(0).outerRadius(radius);

    const pieGroup = chart
      .append("g")
      .attr("transform", `translate(${width / 2}, ${height / 2})`);

    const arcs = pie(entries);

    pieGroup
      .selectAll("path.slice")
      .data(arcs)
      .join("path")
      .attr("class", "slice")
      .attr("d", arc)
      .attr("fill", shapeFill)
      .attr("stroke", shapeStroke)
      .attr("stroke-width", shapeStrokeWidth);
    drawMarks(
      pieGroup,
      arcs
        .filter((d) => markedKeys.includes(d.data.key))
        .map((d) => arc.centroid(d)),
    );
  }
  return {
    chartType,
    values: randData[0],
    markedValues,
  };
}
