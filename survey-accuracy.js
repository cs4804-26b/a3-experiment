// survey-accuracy.js
// Merges the color-alignment survey CSVs and plots response accuracy per
// color set (gray / correct colors / incorrect colors) as a bar chart with

import * as d3 from "https://cdn.jsdelivr.net/npm/d3@7/+esm";

// placeholder for the merged file the team will produce from each participant's CSV.
const CSV_FILES = ["survey2-merged.csv"];

// Left-to-right order of the bars. Anything else found in the data is appended.
const SET_ORDER = ["grayscale", "black", "correct", "wrong"];

// Load + merge

async function loadMerged() {
  const tables = await Promise.all(
    CSV_FILES.map(async (file) => {
      const rows = await d3.csv(file);
      return rows.map((r) => ({ ...r, source: file }));
    })
  );
  return d3.merge(tables);
}

// Stats: response time

function summarize(records) {
  return SET_ORDER.map(colors => {
    const values = records.filter(e => e.condition.toLowerCase() === colors);
    const lntime = values.map(e => Math.log10(e.response_time_ms));
    const sorted = lntime.sort();
    return {
      colorSet: colors,
      n: values.length,
      accuracy: values.filter(e => e.correct.toLowerCase() === "true").length / values.length,
      low: sorted[Math.floor(lntime.length / 20)],
      high: sorted[Math.floor(lntime.length - lntime.length / 20)],
      mean: d3.mean(lntime),
    }
  });
}

// 4. Bar chart with error bars

const FILL = { grayscale: "#a0a0a0", black: "#303030", correct: "#40ff40", wrong: "#ff4040" };

function drawChart(summary, container) {
  const margin = { top: 50, right: 20, bottom: 50, left: 60 };
  const width = 840, height = 570;
  const innerW = width - margin.left - margin.right;
  const innerH = height - margin.top - margin.bottom;

  const svg = d3
    .select(container)
    .append("svg")
    .attr("viewBox", `0 0 ${width} ${height}`)
    .attr("width", width)
    .attr("height", height);

  const g = svg.append("g").attr("transform", `translate(${margin.left},${margin.top})`);

  const x = d3.scaleBand().domain(summary.map((d) => d.colorSet)).range([0, innerW]).padding(0.35);
  const y = d3.scaleLinear().domain([0, Math.max(...summary.map(e => e.high))]).range([innerH, 0]);

  g.append("g")
    .attr("transform", `translate(0,${innerH})`)
    .call(d3.axisBottom(x))
    .selectAll("text")
    .attr("font-size", "18px");

  g.append("g").call(d3.axisLeft(y).ticks(5));

  g.append("text")
    .attr("transform", "rotate(-90)")
    .attr("x", -innerH / 2)
    .attr("y", -45)
    .attr("text-anchor", "middle")
    .text("Response time (ln ms)");

  g.append("text")
    .attr("x", innerW / 2)
    .attr("y", innerH + 42)
    .attr("text-anchor", "middle")
    .text("Color set");

  // bars
  g.selectAll("rect.bar")
    .data(summary)
    .join("rect")
    .attr("class", "bar")
    .attr("x", (d) => x(d.colorSet))
    .attr("y", (d) => y(d.mean))
    .attr("width", x.bandwidth())
    .attr("height", (d) => innerH - y(d.mean))
    .attr("fill", (d) => FILL[d.colorSet] ?? "#607d8b")
    .append("title")
    .text((d) => `${d.colorSet}: ${(d.mean * 100).toFixed(1)}% (n=${d.n}), 95% CI ${(d.lo * 100).toFixed(1)}–${(d.hi * 100).toFixed(1)}%`);

  // error bars (vertical line + caps)
  const cap = x.bandwidth() * 0.2;
  const eb = g.selectAll("g.errorbar")
    .data(summary)
    .join("g")
    .attr("class", "errorbar")
    .attr("stroke", "black")
    .attr("stroke-width", 1.5);
  const cx = (d) => x(d.colorSet) + x.bandwidth() / 2;
  eb.append("line").attr("x1", cx).attr("x2", cx).attr("y1", (d) => y(d.low)).attr("y2", (d) => y(d.high));
  eb.append("line").attr("x1", (d) => cx(d) - cap).attr("x2", (d) => cx(d) + cap).attr("y1", (d) => y(d.high)).attr("y2", (d) => y(d.high));
  eb.append("line").attr("x1", (d) => cx(d) - cap).attr("x2", (d) => cx(d) + cap).attr("y1", (d) => y(d.low)).attr("y2", (d) => y(d.low));

  // value labels
  g.selectAll("text.value")
    .data(summary)
    .join("text")
    .attr("class", "value")
    .attr("x", cx)
    .attr("y", (d) => y(d.high) - 12)
    .attr("text-anchor", "middle")
    .attr("font-size", 12)
    .text((d) => `${(d.accuracy * 100).toFixed(0)}%`);

  svg.append("text")
    .attr("x", width / 2)
    .attr("y", margin.top / 4)
    .attr("text-anchor", "middle")
    .attr("font-weight", "bold")
    .attr("font-size", 20)
    .text("Color alignment Survey: Response time by Color Set With 95% Confidence Error Bars");
}

// Go

async function main() {
  const status = document.getElementById("status");
  try {
    const merged = await loadMerged();
    if (merged.length === 0) throw new Error("No usable rows found; check CSV_FILES and COL names.");

    const summary = summarize(merged);
    console.log(summary);
    drawChart(summary, document.getElementById("chart"));

    status.textContent = `${merged.length} trials loaded from ${CSV_FILES.join(", ")}`;

    // Download the merged CSV
    document.getElementById("download-merged").addEventListener("click", () => {
      const blob = new Blob([d3.csvFormat(merged)], { type: "text/csv" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "survey-merged.csv";
      a.click();
      URL.revokeObjectURL(a.href);
    });
  } catch (err) {
    status.textContent = `Error: ${err.message}`;
    console.error(err);
  }
}

main();
