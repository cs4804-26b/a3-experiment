import * as d3 from "https://cdn.jsdelivr.net/npm/d3@7/+esm";

import { surveyBarChart } from "./barchart.js";
import { cluster, clusterMeans } from "./discrete.js";

// Configuration

const subjects = [
  "Math",
  "Science",
  "History",
  "Foreign Language",
  "Computer Science",
  "Engineering",
  "Art",
  "Music",
  "Social Science",
  "P.E (Physical Education)"
];

const shortNames = {
  "Math": "MA",
  "Science": "SCI",
  "History": "HIS",
  "Foreign Language": "LANG",
  "Computer Science": "CS",
  "Engineering": "ENG",
  "Art": "ART",
  "Music": "MUSIC",
  "Social Science": "SOC",
  "P.E (Physical Education)": "PE"
};

const conditions = [
  "Black",
  "Grayscale",
  "Wrong",
  "Correct"
];

const QUESTIONS_PER_CONDITION = 4;
const QUESTION_TYPES = ["single", "grouped"];


// Survey states

let correctColors = {};
let questions = [];
let currentQuestion = 0;
let results = [];
let questionStartTime = 0;


// Helper functions

/**
  * Shuffles an array in place.
  * @param a {any[]} The array to shuffle.
  * @returns {any[]} The shuffled array.
  */
const shuffle = a => {
    for (let i = a.length; i > 0; --i) {
      const j = Math.floor(Math.random() * i);
      const tmp = a[i - 1];
      a[i - 1] = a[j];
      a[j] = tmp;
    }
    return a;
  };

// get a random integer between min and max
const randomInt = (min, max) =>
  Math.floor(Math.random() * (max - min + 1)) + min;

// convert a subject array into abbreviated label
const formatGroup = group =>
  group.map(subject => shortNames[subject]).join(" + ");


// load correct colors from survey 1
async function loadCorrectColors() {
  const csv = await d3.csv("./survey-results.csv");
  for (const subject of subjects) {
    // extract the color responses for this subject
    const responses = csv
      .map(row => row[subject])
      .filter(color =>
        color && d3.color(color)
      );

    if (responses.length === 0) {
      throw new Error(`No valid color responses for ${subject}`);
    }

    // cluster similar colors using discrete.js.
    const clusters = cluster(responses);

    // sort clusters by frequency.
    clusters.sort((a, b) => b.length - a.length);

    // keep the three most frequent clusters
    const topThree = clusters.slice(0, 3);

    // get the average color of each cluster
    correctColors[subject] = clusterMeans(topThree);
  }

  console.log("Correct colors:", correctColors);
}


// Color generation

/**
 * Generates a random color
 * @returns {d3.RGBColor}
 */
const randomColor = _ => d3.rgb(Math.random() * 256, Math.random() * 256, Math.random() * 256);


/**
 * Checks if colors are too close to be wrong.
 * @param a {d3.LabColor} A color to compare.
 * @param b {d3.LabColor} A color to compare.
 * @param distance {number?} The distance which is too close, defaults to 70.
 * @returns {boolean}
 */
const tooClose = (a, b, distance) => {
    return (a.l - b.l) ** 2 + (a.a - b.a) ** 2 + (a.b - b.b) ** 2
      < (typeof distance === "number" ? distance ** 2 : 4900);
  }

/**
 * Gets a random color which is different from the given color.
 * @param subjects {string[]} The colors to map to different colors.
 * @param distance {number?} The minimum distance between the colors, defaults to 70.
 * @returns {string} The different color as a hex string.
 */
const getDifferentColor = (color, distance) => {
    const clab = d3.lab(color);
    let dlab = d3.lab(randomColor());
    while (tooClose(clab, dlab, distance))
      dlab = d3.lab(randomColor());
    return dlab.formatHex();
  };

/**
 * Creates a palette of evenly distributed grays which are in a random order.
 * @param len {number} The number of palette entries.
 * @returns {string[]}
 */
const randomGrayScale = len => {
    if (len == 0) return [];
    if (len == 1) return ["#000000"];
    /** @type {string[]} */
    const a = new Array(len);
    for (let i = 0; i < len; ++i) {
      const v = i / (len - 1) * 192; // 192 is 3/4 of 256
      a[i] = d3.rgb(v, v, v).formatHex();
    }
    return shuffle(a);
  };

/**
 * Creates a palette of len instances of black.
 * @param len {number} The number of palette entires.
 * @returns {string[]}
 */
const blacks = len => new Array(len).fill("#000000");



// Generate random bar values
const generateValues = () => {
  const values = {};
  for (const subject of subjects) {
    values[subject] = randomInt(10, 90);
  }
  return values;
};


// Generate questions
const generateQuestions = () => {
  const generated = [];
  for (const condition of conditions) {

    // Two individual and two grouped questions for each color condition.
    for (const type of QUESTION_TYPES) {
      for (let i = 0; i < 2; i++) {
        const selected = shuffle([...subjects]);

        let leftGroup;
        let rightGroup;

        if (type === "single") {
          leftGroup = [selected[0]];
          rightGroup = [selected[1]];

        } else {
          leftGroup = selected.slice(0, 2);
          rightGroup = selected.slice(2, 4);

        }
        let values;
        let leftValue;
        let rightValue;
        // ensure the two sides have different values
        do {
          values = generateValues();
          leftValue = leftGroup.reduce(
            (sum, subject) => sum + values[subject], 0
          );

          rightValue = rightGroup.reduce(
            (sum, subject) => sum + values[subject], 0
          );

        } while (Math.abs(leftValue - rightValue) < 5);

        generated.push({
          condition,
          type,
          leftGroup,
          rightGroup,
          values,
          leftValue,
          rightValue

        });
      }
    }
  }

  // Randomize the order of all 16 questions
  return shuffle(generated);
};


// Generate bar chart
const generateChart = question => {
  const categories = subjects.map(
    subject => shortNames[subject]
  );
  const values = subjects.map(
    subject => question.values[subject]
  );

  let colors;

  switch (question.condition) {
    case "Black":
      colors = blacks(subjects.length);
      break;
    case "Grayscale":
      colors = randomGrayScale(subjects.length);
      break;
    case "Wrong":
      colors = subjects.map(subject =>
        getDifferentColor(correctColors[subject][0]) //index 0 = most common color cluster
      );
      break;
    case "Correct":
      colors = subjects.map(subject =>
        correctColors[subject][0] //index 0 = most common color cluster
      );
      break;
    default:
      throw new Error("Unknown color condition.");
  }

  const indices = new Array(colors.length);
  for (let i = 0; i < colors.length; ++i)
    indices[i] = i;
  shuffle(indices);

  return surveyBarChart(
    indices.map(e => categories[e]),
    indices.map(e => values[e]),
    indices.map(e => colors[e]),
    100
  );
};


// Display question

const displayQuestion = () => {
  const question = questions[currentQuestion];
  // update progress
  document.getElementById("progress").textContent =
    `Question ${currentQuestion + 1} of ${questions.length}`;
  // Generate and display chart
  const chart = generateChart(question);
  const chartContainer = document.getElementById("chart");
  chartContainer.replaceChildren(chart.node());

  // Format the two comparison groups
  const leftLabel = formatGroup(question.leftGroup);
  const rightLabel = formatGroup(question.rightGroup);
  // Display question
  document.getElementById("question-text").textContent = `Which is larger, ${leftLabel} or ${rightLabel}?`;
  // Update answer buttons
  document.getElementById("answer-left").textContent = leftLabel;
  document.getElementById("answer-right").textContent = rightLabel;

  // Start response timer after the question is displayed
  questionStartTime = performance.now();
};

// record answer

const recordAnswer = selectedSide => {
  const question = questions[currentQuestion];
  const responseTime = Math.round(performance.now() - questionStartTime);
  const answer =
    selectedSide === "left" ? question.leftGroup : question.rightGroup;
  const correctSide = question.leftValue > question.rightValue ? "left" : "right";

  const isCorrect = selectedSide === correctSide;

  // Save participant response
  results.push({
    trial: currentQuestion + 1,
    condition: question.condition,
    question_type: question.type,
    subjects_left: formatGroup(question.leftGroup),
    subjects_right: formatGroup(question.rightGroup),
    value_left: question.leftValue,
    value_right: question.rightValue,
    answer: formatGroup(answer),
    correct: isCorrect,
    response_time_ms: responseTime

  });

  // Move to next question
  currentQuestion++;
  if (currentQuestion < questions.length) {
    displayQuestion();
  } else {
    finishSurvey();
  }
};


// finish survey

const finishSurvey = () => {
  document.getElementById("survey-question").hidden = true;
  document.getElementById("survey-complete").hidden = false;
  downloadCSV(); // Automatically download results
};


// download CSV

const downloadCSV = () => {
  if (results.length === 0) return;
  const columns = [
    "trial",
    "condition",
    "question_type",
    "subjects_left",
    "subjects_right",
    "value_left",
    "value_right",
    "answer",
    "correct",
    "response_time_ms"
  ];
  // Escape values for CSV
  const escapeCSV = value =>
    `"${String(value).replace(/"/g, '""')}"`;
  const csv = [
    columns.map(escapeCSV).join(","),
    ...results.map(row =>
      columns.map(column =>
        escapeCSV(row[column])
      ).join(",")
    )
  ].join("\r\n");
  const blob = new Blob(
    [csv],
    { type: "text/csv;charset=utf-8;" }
  );
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download =
    `color-experiment-results.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000); // release the URL after the download has started
};


// start survey

window.addEventListener("DOMContentLoaded", async () => {
  const startButton =
    document.getElementById("start-survey");

  // Load Survey 1 data before starting
  startButton.disabled = true;
  startButton.textContent = "Loading color data...";

  try {
    await loadCorrectColors();
    startButton.disabled = false;
    startButton.textContent = "Start Survey";

  } catch (error) {
    console.error(error);
    startButton.textContent = "Error loading color data";
    document.getElementById("load-error").textContent =
      "Unable to load survey data.";
    return;
  }

  // Start button
  startButton.addEventListener("click", () => {

    // Generate questions
    questions = generateQuestions();
    currentQuestion = 0;
    results = [];

    // Switch to survey screen
    document.getElementById("survey-start").hidden = true;
    document.getElementById("survey-question").hidden = false;
    displayQuestion();
  });

  // Left answer button
  document.getElementById("answer-left")
    .addEventListener("click", () => {
      recordAnswer("left");
    });

  // Right answer button
  document.getElementById("answer-right")
    .addEventListener("click", () => {
      recordAnswer("right");
    });

  // Manual download button
  document.getElementById("download-results")
    .addEventListener("click", downloadCSV);

});
