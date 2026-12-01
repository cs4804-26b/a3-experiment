import { select, scaleBand, pie, arc, range, shuffle, sum, csvFormat } from "https://cdn.jsdelivr.net/npm/d3@7/+esm";

const width = 300;
const height = 300;
const participantId = Math.random().toString(36).slice(2, 8);
const chartTypes = ["Bar", "StackedBar", "Pie"];

const answerBox = document.getElementById("answer");
const submitButton = document.getElementById("submit");
const message = document.getElementById("message");

function drawDot(svg, x, y) {
  svg.append("circle")
    .attr("cx", x)
    .attr("cy", y)
    .attr("r", 3);
}

function drawBox(svg, x, y, w, h) {
  svg.append("rect")
    .attr("x", x)
    .attr("y", y)
    .attr("width", w)
    .attr("height", h)
    .attr("fill", "none")
    .attr("stroke", "black");
}

// the three charts

function drawBarChart(svg, values, marked) {
  const xScale = scaleBand(range(values.length), [30, width]).padding(0.15);

  // axis on the left and a line along the bottom
  svg.append("path")
    .attr("d", "M24,0H30V" + height + "H24")
    .attr("fill", "none")
    .attr("stroke", "black");
  svg.append("line")
    .attr("x1", 30).attr("x2", width)
    .attr("y1", height).attr("y2", height)
    .attr("stroke", "black");
  svg.append("text").attr("x", 20).attr("y", 5)
    .attr("text-anchor", "end").attr("font-size", 12).text("100");
  svg.append("text").attr("x", 20).attr("y", height + 4)
    .attr("text-anchor", "end").attr("font-size", 12).text("0");

  for (let i = 0; i < values.length; i++) {
    const barHeight = values[i] * 3;
    drawBox(svg, xScale(i), height - barHeight, xScale.bandwidth(), barHeight);
    if (marked.includes(i)) {
      drawDot(svg, xScale(i) + xScale.bandwidth() / 2, height - 6);
    }
  }
}

function drawStackedBar(svg, values, marked) {
  const scale = height / sum(values);
  let y = height;

  for (let i = 0; i < values.length; i++) {
    const segmentHeight = values[i] * scale;
    y = y - segmentHeight;
    drawBox(svg, width / 2 - 35, y, 70, segmentHeight);
    if (marked.includes(i)) {
      drawDot(svg, width / 2, y + segmentHeight / 2);
    }
  }
}

function drawPieChart(svg, values, marked) {
  const makeArc = arc().innerRadius(0).outerRadius(140);
  const makePie = pie().sort(null);
  const slices = makePie(values);

  // move the pie to the middle of the svg
  svg.attr("transform", "translate(" + width / 2 + "," + height / 2 + ")");

  for (let i = 0; i < slices.length; i++) {
    svg.append("path")
      .attr("d", makeArc(slices[i]))
      .attr("fill", "none")
      .attr("stroke", "black");
    if (marked.includes(i)) {
      const center = makeArc.centroid(slices[i]);
      drawDot(svg, center[0] * 1.2, center[1] * 1.2);
    }
  }
}

// 20 trials for each chart
function makeTrials() {
  const trials = [];
  for (let c = 0; c < chartTypes.length; c++) {
    const percents = range(5, 100, 5);
    percents.push(1 + Math.floor(Math.random() * 99));
    for (let p = 0; p < percents.length; p++) {
      trials.push({ chart: chartTypes[c], percent: percents[p] });
    }
  }
  return shuffle(trials); // random order
}

// makes 5 or 10 random values and marks two of them
function makeData(percent) {
  let count = 5;
  if (Math.random() < 0.5) {
    count = 10;
  }

  const big = 50 + Math.floor(Math.random() * 51);
  const small = Math.max(1, Math.round(big * percent / 100));

  const values = [];
  for (let i = 0; i < count; i++) {
    values.push(10 + Math.floor(Math.random() * 91));
  }

  const marked = shuffle(range(count)).slice(0, 2);
  values[marked[0]] = big;
  values[marked[1]] = small;

  const truePercent = Math.round(small / big * 100);
  return { values: values, marked: marked, truePercent: truePercent };
}

const trials = makeTrials();
const results = [];
let trialNumber = 0;
let current = null;

function showTrial() {
  // trials done -> make a CV
  if (trialNumber === trials.length) {
    document.body.innerHTML =
      "<textarea rows=25 cols=70>" + csvFormat(results) + "</textarea>";
    return;
  }

  const trial = trials[trialNumber];
  current = makeData(trial.percent);

  select("#chart").html("");
  const svg = select("#chart")
    .append("svg")
    .attr("width", width)
    .attr("height", height + 12)
    .append("g")
    .attr("transform", "translate(0,6)");

  if (trial.chart === "Bar") {
    drawBarChart(svg, current.values, current.marked);
  } else if (trial.chart === "StackedBar") {
    drawStackedBar(svg, current.values, current.marked);
  } else {
    drawPieChart(svg, current.values, current.marked);
  }

  answerBox.value = "";
  message.textContent = "";
}

function submitAnswer() {
  const reported = Number(answerBox.value);

  if (answerBox.value === "" || !Number.isInteger(reported) || reported < 0 || reported > 100) {
    message.textContent = "Enter a whole number 0-100";
    return;
  }

  // error percentage thing from Cleveland and McGill in the readme
  const difference = Math.abs(reported - current.truePercent);
  let error = 0;
  if (difference !== 0) {
    error = Math.log2(difference + 1 / 8);
  }

  results.push({
    ParticipantID: participantId,
    TrialNum: trialNumber,
    Vis: trials[trialNumber].chart,
    TruePercent: current.truePercent,
    ReportedPercent: reported,
    Error: error
  });

  trialNumber++;
  showTrial();
}

// keyboard
submitButton.addEventListener("click", submitAnswer);

document.addEventListener("keydown", function (event) {
  if (/^[0-9]$/.test(event.key) && answerBox.value.length < 3) {
    answerBox.value = answerBox.value + event.key;
  } else if (event.key === "Backspace") {
    answerBox.value = answerBox.value.slice(0, -1);
  } else if (event.key === "Enter") {
    submitAnswer();
  }
});

showTrial();
