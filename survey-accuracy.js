// survey-accuracy.js
// Merges the color-alignment survey CSVs and plots response accuracy per
// color set (gray / correct colors / incorrect colors) as a bar chart with
// bootstrapped 95% confidence-interval error bars.

import * as d3 from "https://cdn.jsdelivr.net/npm/d3@7/+esm";

// ---------------------------------------------------------------------------
// CONFIG: edit these to match your files
// ---------------------------------------------------------------------------

// Placeholder for the merged file the team will produce from each
// participant's CSV. Change this name once the real file exists.
const CSV_FILES = ["survey-merged.csv"]; // e.g. ["survey-1.csv", "survey-2.csv"]

// Column headers in the merged file (trial, condition, question_type,
// subjects_left, subjects_right, value_left, value_right, answer,
// correct, response_time_ms)
const COL = {
  colorSet: "condition",       // Correct | Grayscale | Wrong | Black
  correct: "correct",         // TRUE / FALSE
};

// Left-to-right order of the bars. Anything else found in the data is appended.
const SET_ORDER = ["grayscale", "black", "correct", "wrong"];

const BOOTSTRAP_ITERATIONS = 2000;

// ---------------------------------------------------------------------------
// 1. Load + merge
// ---------------------------------------------------------------------------

async function loadMerged() {
  const tables = await Promise.all(
    CSV_FILES.map(async (file) => {
      const rows = await d3.csv(file);
      return rows.map((r) => ({ ...r, source: file }));
    })
  );
  return d3.merge(tables);
}

// ---------------------------------------------------------------------------
// 2. Parse into { colorSet, isCorrect } records
// ---------------------------------------------------------------------------

const TRUTHY = new Set(["true", "1", "yes", "y", "correct"]);
const norm = (s) => String(s ?? "").trim().toLowerCase();

function toRecords(rows) {
  return rows
    .filter((r) => norm(r[COL.colorSet]) !== "" && norm(r[COL.correct]) !== "")
    .map((r) => ({
      colorSet: norm(r[COL.colorSet]),
      isCorrect: TRUTHY.has(norm(r[COL.correct])),
      source: r.source,
    }));
}

// ---------------------------------------------------------------------------
// 3. Stats: accuracy + bootstrapped 95% CI per color set
// ---------------------------------------------------------------------------

function bootstrapCI(values, iterations = BOOTSTRAP_ITERATIONS) {
  const n = values.length;
  const means = new Array(iterations);
  for (let i = 0; i < iterations; i++) {
    let sum = 0;
    for (let j = 0; j < n; j++) sum += values[Math.floor(Math.random() * n)];
    means[i] = sum / n;
  }
  means.sort(d3.ascending);
  return [d3.quantile(means, 0.025), d3.quantile(means, 0.975)];
}

function summarize(records) {
  const groups = d3.group(records, (d) => d.colorSet);
  const keys = [
    ...SET_ORDER.filter((k) => groups.has(k)),
    ...[...groups.keys()].filter((k) => !SET_ORDER.includes(k)),
  ];
  return keys.map((key) => {
    const values = groups.get(key).map((d) => (d.isCorrect ? 1 : 0));
    const [lo, hi] = bootstrapCI(values);
    return { colorSet: key, n: values.length, accuracy: d3.mean(values), lo, hi };
  });
}

// ---------------------------------------------------------------------------
// 4. Bar chart with error bars
// ---------------------------------------------------------------------------

const FILL = { grayscale: "#9e9e9e", black: "#000000", correct: "#2e7d32", wrong: "#c62828" };

function drawChart(summary, container) {
  const margin = { top: 30, right: 20, bottom: 50, left: 60 };
  const width = 560, height = 380;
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
  const y = d3.scaleLinear().domain([0, 1]).range([innerH, 0]);

  g.append("g").attr("transform", `translate(0,${innerH})`).call(d3.axisBottom(x));
  g.append("g").call(d3.axisLeft(y).ticks(5).tickFormat(d3.format(".0%")));

  g.append("text")
    .attr("transform", "rotate(-90)")
    .attr("x", -innerH / 2)
    .attr("y", -45)
    .attr("text-anchor", "middle")
    .text("Response accuracy");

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
    .attr("y", (d) => y(d.accuracy))
    .attr("width", x.bandwidth())
    .attr("height", (d) => innerH - y(d.accuracy))
    .attr("fill", (d) => FILL[d.colorSet] ?? "#607d8b")
    .append("title")
    .text((d) => `${d.colorSet}: ${(d.accuracy * 100).toFixed(1)}% (n=${d.n}), 95% CI ${(d.lo * 100).toFixed(1)}–${(d.hi * 100).toFixed(1)}%`);

  // error bars (vertical line + caps)
  const cap = x.bandwidth() * 0.2;
  const eb = g.selectAll("g.errorbar").data(summary).join("g").attr("class", "errorbar").attr("stroke", "black").attr("stroke-width", 1.5);
  const cx = (d) => x(d.colorSet) + x.bandwidth() / 2;
  eb.append("line").attr("x1", cx).attr("x2", cx).attr("y1", (d) => y(d.lo)).attr("y2", (d) => y(d.hi));
  eb.append("line").attr("x1", (d) => cx(d) - cap).attr("x2", (d) => cx(d) + cap).attr("y1", (d) => y(d.hi)).attr("y2", (d) => y(d.hi));
  eb.append("line").attr("x1", (d) => cx(d) - cap).attr("x2", (d) => cx(d) + cap).attr("y1", (d) => y(d.lo)).attr("y2", (d) => y(d.lo));

  // value labels
  g.selectAll("text.value")
    .data(summary)
    .join("text")
    .attr("class", "value")
    .attr("x", cx)
    .attr("y", (d) => y(d.hi) - 6)
    .attr("text-anchor", "middle")
    .attr("font-size", 12)
    .text((d) => `${(d.accuracy * 100).toFixed(0)}%`);

  svg.append("text")
    .attr("x", width / 2)
    .attr("y", 18)
    .attr("text-anchor", "middle")
    .attr("font-weight", "bold")
    .text("Color alignment survey: accuracy by color set (error bars = bootstrapped 95% CI)");
}

// ---------------------------------------------------------------------------
// 5. Go
// ---------------------------------------------------------------------------

async function main() {
  const status = document.getElementById("status");
  try {
    const merged = await loadMerged();
    const records = toRecords(merged);
    if (records.length === 0) throw new Error("No usable rows found; check CSV_FILES and COL names.");

    const summary = summarize(records);
    drawChart(summary, document.getElementById("chart"));
    
    status.textContent = `${records.length} trials loaded from ${CSV_FILES.join(", ")}`;

    // Download the merged CSV (handy to commit as one file).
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
