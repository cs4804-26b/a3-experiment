// D3 renderers for the three Cleveland–McGill conditions.
//
// Style rules (see README / Plans.md):
//   - grayscale only, thin strokes, no gradients, no shadows
//   - no axis labels, value labels, tooltips, or legends that leak the answer
//   - the two compared elements are marked with a thin line + "1" / "2" label,
//     never with color
//
// Each renderer takes (container, trial) where trial is the object produced by
// A3_datageneration.js:
//   { chartType, values, markedIndices, correctPercentage }

import * as d3 from "https://cdn.jsdelivr.net/npm/d3@7/+esm";

const WIDTH = 420;
const HEIGHT = 340;
const MARGIN = { top: 48, right: 28, bottom: 28, left: 28 };

const INK = "#333";
const FILL = "#9a9a9a";
const PAPER = "#ffffff";

const INNER_WIDTH = WIDTH - MARGIN.left - MARGIN.right;
const INNER_HEIGHT = HEIGHT - MARGIN.top - MARGIN.bottom;

function createSvg(container) {
  container.replaceChildren();
  return d3
    .select(container)
    .append("svg")
    .attr("viewBox", `0 0 ${WIDTH} ${HEIGHT}`)
    .attr("preserveAspectRatio", "xMidYMid meet")
    .attr("role", "img")
    .style("width", "100%")
    .style("height", "auto")
    .style("display", "block");
}

function markLabel(group, x, y, label, anchor = "middle") {
  group
    .append("text")
    .attr("x", x)
    .attr("y", y)
    .attr("text-anchor", anchor)
    .attr("font-size", 13)
    .attr("font-weight", 700)
    .attr("font-family", "system-ui, sans-serif")
    .attr("fill", INK)
    .text(label);
}

// ---------------------------------------------------------------------------
// Bar chart: vertical bars on a common baseline.
// ---------------------------------------------------------------------------
export function renderBar(container, trial) {
  const { values, markedIndices } = trial;
  const svg = createSvg(container);
  const g = svg
    .append("g")
    .attr("transform", `translate(${MARGIN.left},${MARGIN.top})`);

  const x = d3
    .scaleBand()
    .domain(d3.range(values.length))
    .range([0, INNER_WIDTH])
    .paddingInner(0.32)
    .paddingOuter(0.08);

  const max = d3.max(values);
  const y = d3.scaleLinear().domain([0, max]).nice().range([INNER_HEIGHT, 0]);

  // Baseline.
  g.append("line")
    .attr("x1", 0)
    .attr("x2", INNER_WIDTH)
    .attr("y1", INNER_HEIGHT)
    .attr("y2", INNER_HEIGHT)
    .attr("stroke", INK)
    .attr("stroke-width", 1);

  g.selectAll("rect.bar")
    .data(values)
    .join("rect")
    .attr("class", "bar")
    .attr("x", (_, i) => x(i))
    .attr("y", (v) => y(v))
    .attr("width", x.bandwidth())
    .attr("height", (v) => INNER_HEIGHT - y(v))
    .attr("fill", FILL)
    .attr("stroke", INK)
    .attr("stroke-width", 1);

  // Marked elements: a short line just above each bar plus a "1" / "2" label.
  markedIndices.forEach((index, k) => {
    const left = x(index);
    const width = x.bandwidth();
    const top = y(values[index]);

    g.append("line")
      .attr("x1", left + width * 0.12)
      .attr("x2", left + width * 0.88)
      .attr("y1", top - 9)
      .attr("y2", top - 9)
      .attr("stroke", INK)
      .attr("stroke-width", 2);

    markLabel(g, left + width / 2, top - 15, String(k + 1));
  });
}

// ---------------------------------------------------------------------------
// Pie chart: slice angle encodes the value. The two compared slices get a
// radial tick outside the arc, not an exploded offset.
// ---------------------------------------------------------------------------
export function renderPie(container, trial) {
  const { values, markedIndices } = trial;
  const svg = createSvg(container);

  const cx = WIDTH / 2;
  const cy = HEIGHT / 2 + 6;
  const radius = Math.min(WIDTH, HEIGHT) / 2 - 60;

  const g = svg.append("g").attr("transform", `translate(${cx},${cy})`);

  const arcs = d3
    .pie()
    .sort(null)
    .value((v) => v)(values);

  const arc = d3.arc().innerRadius(0).outerRadius(radius);

  g.selectAll("path.slice")
    .data(arcs)
    .join("path")
    .attr("class", "slice")
    .attr("d", arc)
    .attr("fill", FILL)
    .attr("stroke", PAPER)
    .attr("stroke-width", 2);

  // Marked elements: tick line from just outside the arc outward + label.
  markedIndices.forEach((index, k) => {
    const slice = arcs[index];
    const mid = (slice.startAngle + slice.endAngle) / 2;
    // d3 measures angles from 12 o'clock, clockwise.
    const dx = Math.sin(mid);
    const dy = -Math.cos(mid);

    g.append("line")
      .attr("x1", dx * (radius + 4))
      .attr("y1", dy * (radius + 4))
      .attr("x2", dx * (radius + 20))
      .attr("y2", dy * (radius + 20))
      .attr("stroke", INK)
      .attr("stroke-width", 2);

    markLabel(g, dx * (radius + 34), dy * (radius + 34) + 4, String(k + 1));
  });
}

// ---------------------------------------------------------------------------
// Stacked bar chart: one bar split into segments. The marked segments do not
// share a common baseline, which is the perceptual handicap being tested.
// ---------------------------------------------------------------------------
export function renderStacked(container, trial) {
  const { values, markedIndices } = trial;
  const svg = createSvg(container);
  const g = svg
    .append("g")
    .attr("transform", `translate(${MARGIN.left},${MARGIN.top})`);

  const total = d3.sum(values);
  const barWidth = Math.min(140, INNER_WIDTH * 0.4);
  const x0 = (INNER_WIDTH - barWidth) / 2;

  const y = d3.scaleLinear().domain([0, total]).range([INNER_HEIGHT, 0]);

  // Cumulative starts and segment midpoints (in value units).
  const starts = [];
  const midpoints = [];
  let cumulative = 0;
  values.forEach((v) => {
    starts.push(cumulative);
    midpoints.push(cumulative + v / 2);
    cumulative += v;
  });

  g.selectAll("rect.segment")
    .data(values)
    .join("rect")
    .attr("class", "segment")
    .attr("x", x0)
    .attr("y", (v, i) => y(starts[i] + v))
    .attr("width", barWidth)
    .attr("height", (v, i) => y(starts[i]) - y(starts[i] + v))
    .attr("fill", FILL)
    .attr("stroke", PAPER)
    .attr("stroke-width", 2);

  // Outer outline.
  g.append("rect")
    .attr("x", x0)
    .attr("y", 0)
    .attr("width", barWidth)
    .attr("height", INNER_HEIGHT)
    .attr("fill", "none")
    .attr("stroke", INK)
    .attr("stroke-width", 1);

  // Marked elements: tick line to the right of the bar at the segment midpoint.
  markedIndices.forEach((index, k) => {
    const my = y(midpoints[index]);

    g.append("line")
      .attr("x1", x0 + barWidth)
      .attr("x2", x0 + barWidth + 16)
      .attr("y1", my)
      .attr("y2", my)
      .attr("stroke", INK)
      .attr("stroke-width", 2);

    markLabel(g, x0 + barWidth + 24, my + 4, String(k + 1), "start");
  });
}

export function renderChart(container, trial) {
  switch (trial.chartType) {
    case "bar":
      return renderBar(container, trial);
    case "pie":
      return renderPie(container, trial);
    case "stacked-bar":
      return renderStacked(container, trial);
    default:
      throw new Error(`Unknown chart type: ${trial.chartType}`);
  }
}
