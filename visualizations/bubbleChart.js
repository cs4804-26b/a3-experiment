import * as d3 from "https://cdn.jsdelivr.net/npm/d3@7/+esm";

/**
 * One trial as a packed bubble chart.
 * - Bubble AREA encodes the value (radius = sqrt(value)).
 * - Bubbles have edges touch (d3.packSiblings, zero padding).
 * - The two marked bubbles get a dot in the center.
 */
export function renderBubbleChart(container, trial) {

  const size = 400, margin = 8, fill = '#dbe4ee';
  const stroke = '#3b4a5a', dotColor = '#111', dotRadius = 3.5;

  // each value in the trails array will be turned into a circle
  const nodes = trial.values.map((value, index) => ({
    value,
    index,
    marked: trial.marked.includes(index),
    r: Math.sqrt(value),
  }));

  // Packs circles so each one touches its neighbors
  d3.packSiblings(nodes);

  // Scale and transform to fit the SVG
  const enclosing = d3.packEnclose(nodes);
  const scaleFactor = (size / 2 - margin) / enclosing.r;
  const tx = size / 2 - enclosing.x * scaleFactor;
  const ty = size / 2 - enclosing.y * scaleFactor;

  const root = d3.select(container);

  const svg = root
    .append('svg')
    .attr('viewBox', `0 0 ${size} ${size}`)
    .attr('width', size)
    .attr('height', size)
    .attr('role', 'img')
    .attr('aria-label', 'Bubble chart');

  const g = svg.append('g').attr('transform', `translate(${tx},${ty})`);

  const bubble = g
    .selectAll('g.bubble')
    .data(nodes)
    .join('g')
    .attr('class', 'bubble')
    .attr('transform', d => `translate(${d.x * scaleFactor},${d.y * scaleFactor})`);

  bubble
    .append('circle')
    .attr('r', d => d.r * scaleFactor)
    .attr('fill', fill)
    .attr('stroke', stroke)
    .attr('stroke-width', 1);

  // Mark the two target bubbles with a center dot
  bubble
    .filter(d => d.marked)
    .append('circle')
    .attr('class', 'marker')
    .attr('r', d => Math.min(dotRadius, d.r * scaleFactor * 0.5))
    .attr('fill', dotColor);

  return svg.node();
}

// what were passing back to the index.html page
export default {
  id: 'bubble',
  goal: 'Estimate what percent the smaller marked bubble is of the larger.',
  render: renderBubbleChart
};
