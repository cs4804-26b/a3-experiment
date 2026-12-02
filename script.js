// ========================================
// EXPERIMENT CONFIGURATION
// ========================================

const CHART_TYPES = [
    "bar",
    "pie",
    "stacked"
];

const TRIALS_PER_TYPE = 20;
const TOTAL_TRIALS = CHART_TYPES.length * TRIALS_PER_TYPE;

let participantId = "";
let trials = [];
let responses = [];
let currentTrialIndex = 0;
let trialStartTime = 0;
let experimentStarted = false;
let experimentCompleted = false;


// ========================================
// PAGE NAVIGATION
// ========================================

const pages = document.querySelectorAll(".page");
const navLinks = document.querySelectorAll(".nav-link");

const pageNames = {
    overview: "Overview",
    experiment: "Experiment",
    complete: "Results",
    about: "About"
};

function showPage(pageId) {

    pages.forEach(page => {
        page.hidden = page.id !== pageId;
    });

    navLinks.forEach(link => {
        link.classList.toggle(
            "active",
            link.dataset.page === pageId
        );
    });

    document.getElementById("page-title").textContent =
        pageNames[pageId];

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

}

navLinks.forEach(link => {

    link.addEventListener("click", () => {

        const pageId = link.dataset.page;

        if (
            pageId === "experiment" &&
            !experimentStarted
        ) {
            showPage("overview");

            document.getElementById("participant").focus();

            return;
        }

        if (
            pageId === "experiment" &&
            experimentCompleted
        ) {
            showPage("complete");
            return;
        }

        showPage(pageId);

    });

});


// ========================================
// GET STARTED BUTTON
// ========================================

document.getElementById("get-started")
    .addEventListener("click", () => {

        document.getElementById("start-panel")
            .scrollIntoView({
                behavior: "smooth",
                block: "center"
            });

        document.getElementById("participant").focus({
            preventScroll: true
        });

    });


// ========================================
// RANDOMIZATION
// ========================================

function randomInteger(min, max) {

    return Math.floor(
        Math.random() * (max - min + 1)
    ) + min;

}

function shuffle(array) {

    const result = [...array];

    for (let i = result.length - 1; i > 0; i--) {

        const j = Math.floor(Math.random() * (i + 1));

        [result[i], result[j]] =
            [result[j], result[i]];

    }

    return result;

}


// ========================================
// DATA GENERATION
// ========================================
const CHART_CONFIG = {
    bar:     { stacks: 1, valuesPerStack: 5, partOfWhole: false },
    pie:     { stacks: 1, valuesPerStack: 5, partOfWhole: true },
    stacked: { stacks: 2, valuesPerStack: 5, partOfWhole: true }
};

const WHOLE_TOTAL = 100;

const MIN_VALUE = 3;

// Lower bound for the larger marked value
const MIN_LARGER_VALUE = 20;

function randomValue(min, max) {

    // One decimal place gives smooth variation without long floats.
    return Math.round(
        (min + Math.random() * (max - min)) * 10
    ) / 10;

}

function fillWhole(items) {

    const markedSum = items
        .filter(d => d.marked)
        .reduce((sum, d) => sum + d.value, 0);

    const others = items.filter(d => !d.marked);

    const slack = Math.max(
        0,
        WHOLE_TOTAL - markedSum - others.length * MIN_VALUE
    );

    const extra = slack * Math.random();

    const weights = others.map(() => Math.random());
    const weightSum = weights.reduce((sum, w) => sum + w, 0);

    others.forEach((d, i) => {
        // round down so rounding can never push the total over 100
        d.value = Math.floor(
            (MIN_VALUE + extra * weights[i] / weightSum) * 10
        ) / 10;
    });

}

function generateData(chartType, targetPercentage) {

    const { stacks, valuesPerStack, partOfWhole } =
        CHART_CONFIG[chartType];

    const data = [];

    for (let stack = 0; stack < stacks; stack++) {

        for (let position = 0; position < valuesPerStack; position++) {

            data.push({
                id: data.length,
                stack: stack,
                position: position,
                value: partOfWhole ? 0 : randomValue(MIN_VALUE, 100),
                marked: false
            });

        }

    }

    let markedIndices;

    if (chartType === "stacked") {

        markedIndices = [0, 1].map(stack =>
            stack * valuesPerStack +
            randomInteger(1, valuesPerStack - 1)
        );

    } else {

        markedIndices = shuffle(
            data.map(d => d.id)
        ).slice(0, 2);

    }

    // picks larger value so smaller one stays less than min value
    const largerMin = Math.ceil(
        Math.max(
            MIN_LARGER_VALUE,
            MIN_VALUE * 100 / targetPercentage
        ) * 10
    ) / 10;

    let largerMax = 100;

    if (partOfWhole) {

        const marksPerWhole = stacks === 1 ? 2 : 1;
        const unmarkedPerWhole = valuesPerStack - marksPerWhole;

        largerMax = Math.floor(
            (WHOLE_TOTAL - unmarkedPerWhole * MIN_VALUE) /
            (marksPerWhole === 2 ? 1 + targetPercentage / 100 : 1) * 10
        ) / 10;

    }

    const largerValue = randomValue(largerMin, largerMax);

    const smallerValue =
        largerValue * targetPercentage / 100;

    const markedValues = shuffle([
        largerValue,
        smallerValue
    ]);

    markedIndices.forEach((index, i) => {
        data[index].value = markedValues[i];
        data[index].marked = true;
    });

    if (partOfWhole) {

        for (let stack = 0; stack < stacks; stack++) {
            fillWhole(data.filter(d => d.stack === stack));
        }

    }

    return data;

}


// ========================================
// GENERATE ALL TRIALS
// ========================================
const MIN_PERCENT = 5;
const MAX_PERCENT = 95;

function generateTargetPercentages(count) {

    const span = MAX_PERCENT - MIN_PERCENT + 1;

    const edges = Array.from(
        { length: count + 1 },
        (_, i) => Math.round(MIN_PERCENT + span * i / count)
    );

    return edges.slice(0, -1).map((start, i) =>
        randomInteger(start, edges[i + 1] - 1)
    );

}

function generateTrials() {

    const generatedTrials = [];

    CHART_TYPES.forEach(chartType => {

        generateTargetPercentages(TRIALS_PER_TYPE)
            .forEach(percentage => {

                generatedTrials.push({
                    chartType: chartType,
                    data: generateData(chartType, percentage),
                    truePercentage: percentage
                });

            });

    });

    return shuffle(generatedTrials);

}


// ========================================
// START EXPERIMENT
// ========================================

document.getElementById("start-form")
    .addEventListener("submit", event => {

        event.preventDefault();

        if (experimentStarted && !experimentCompleted) {

            showPage("experiment");
            return;

        }

        if (experimentCompleted) {

            alert(
                "Please download your previous results " +
                "and return to the overview before starting again."
            );

            return;

        }

        participantId = document
            .getElementById("participant")
            .value
            .trim();

        if (!participantId) {
            return;
        }

        trials = generateTrials();
        responses = [];

        currentTrialIndex = 0;
        experimentStarted = true;
        experimentCompleted = false;

        document.getElementById("participant-label")
            .textContent = `Participant: ${participantId}`;

        showPage("experiment");

        displayTrial();

    });


// ========================================
// DISPLAY CURRENT TRIAL
// ========================================

function displayTrial() {

    if (currentTrialIndex >= trials.length) {

        finishExperiment();
        return;

    }

    const trial = trials[currentTrialIndex];

    updateProgress();

    const answerInput =
        document.getElementById("answer");

    answerInput.value = "";

    // Remove previous visualization.

    d3.select("#chart")
        .selectAll("*")
        .remove();

    // Render current visualization.

    switch (trial.chartType) {

        case "bar":
            drawBarChart(trial.data);
            break;

        case "pie":
            drawPieChart(trial.data);
            break;

        case "stacked":
            drawStackedBarChart(trial.data);
            break;

    }

    trialStartTime = performance.now();

}


// ========================================
// UPDATE PROGRESS
// ========================================

function updateProgress() {

    const completed = responses.length;

    const percentage = Math.round(
        completed / TOTAL_TRIALS * 100
    );

    document.getElementById("trial-label")
        .textContent =
        `Trial ${Math.min(currentTrialIndex + 1, TOTAL_TRIALS)} of ${TOTAL_TRIALS}`;

    document.getElementById("progress-label")
        .textContent = `${percentage}%`;

    document.getElementById("progress-bar")
        .style.width = `${percentage}%`;

    document.getElementById("completed-label")
        .textContent =
        `${completed} of ${TOTAL_TRIALS} completed`;

}


// ========================================
// CREATE SVG
// ========================================

function createSVG() {

    return d3.select("#chart")
        .append("svg")
        .attr("viewBox", "0 0 500 350")
        .attr("role", "img")
        .attr(
            "aria-label",
            "A chart with two values marked by black dots"
        );

}


// ========================================
// BAR CHART
// ========================================

function drawBarChart(data) {

    const svg = createSVG();

    const width = 500;
    const height = 350;

    const margin = {
        top: 30,
        right: 40,
        bottom: 40,
        left: 40
    };

    const x = d3.scaleBand()
        .domain(data.map(d => d.id))
        .range([
            margin.left,
            width - margin.right
        ])
        .padding(0.25);

    const y = d3.scaleLinear()
        .domain([0, 100])
        .range([
            height - margin.bottom,
            margin.top
        ]);

    // Draw bars.

    svg.selectAll("rect")
        .data(data)
        .join("rect")
        .attr("x", d => x(d.id))
        .attr("y", d => y(d.value))
        .attr("width", x.bandwidth())
        .attr("height", d =>
            y(0) - y(d.value)
        )
        .attr("fill", "#d1d5db")
        .attr("stroke", "#333333")
        .attr("stroke-width", 1);

    // Draw baseline.

    svg.append("line")
        .attr("x1", margin.left - 5)
        .attr("x2", width - margin.right + 5)
        .attr("y1", y(0))
        .attr("y2", y(0))
        .attr("stroke", "#333333")
        .attr("stroke-width", 1);

    // Mark the two selected bars.

    svg.selectAll("circle")
        .data(data.filter(d => d.marked))
        .join("circle")
        .attr("cx", d =>
            x(d.id) + x.bandwidth() / 2
        )
        .attr("cy", d =>
            (y(d.value) + y(0)) / 2
        )
        .attr("r", 3.5)
        .attr("fill", "#000000");

}


// ========================================
// PIE CHART
// ========================================

function drawPieChart(data) {

    const svg = createSVG();

    const radius = 140;

    const group = svg.append("g")
        .attr("transform", "translate(250,175)");

    const pie = d3.pie()
        .sort(null)
        .value(d => d.value);

    const arcs = pie(data);

    const arc = d3.arc()
        .innerRadius(0)
        .outerRadius(radius);

    // Draw pie slices.

    group.selectAll("path")
        .data(arcs)
        .join("path")
        .attr("d", arc)
        .attr("fill", "#d1d5db")
        .attr("stroke", "#333333")
        .attr("stroke-width", 1.2);

    // Mark the selected slices.

    group.selectAll("circle")
        .data(arcs.filter(d => d.data.marked))
        .join("circle")
        .attr("cx", d => arc.centroid(d)[0])
        .attr("cy", d => arc.centroid(d)[1])
        .attr("r", 3.5)
        .attr("fill", "#000000");

}


// ========================================
// STACKED BAR CHART
// ========================================

function drawStackedBarChart(data) {

    const svg = createSVG();

    const groups = d3.groups(data, d => d.stack)
        .map(([, items]) => items);

    const y = d3.scaleLinear()
        .domain([0, WHOLE_TOTAL])
        .range([310, 30]);

    const barWidth = 85;

    const xPositions = [130, 285];

    groups.forEach((group, groupIndex) => {

        let cumulative = 0;

        group.forEach(item => {

            const bottom = cumulative;
            const top = cumulative + item.value;

            const rectY = y(top);
            const rectHeight = y(bottom) - y(top);

            svg.append("rect")
                .attr("x", xPositions[groupIndex])
                .attr("y", rectY)
                .attr("width", barWidth)
                .attr("height", rectHeight)
                .attr("fill", "#d1d5db")
                .attr("stroke", "#333333")
                .attr("stroke-width", 1);

            if (item.marked) {

                svg.append("circle")
                    .attr(
                        "cx",
                        xPositions[groupIndex] + barWidth / 2
                    )
                    .attr(
                        "cy",
                        rectY + rectHeight / 2
                    )
                    .attr("r", 3.5)
                    .attr("fill", "#000000");

            }

            cumulative = top;

        });

    });

    // Draw common baseline for the stacks.

    svg.append("line")
        .attr("x1", 90)
        .attr("x2", 410)
        .attr("y1", y(0))
        .attr("y2", y(0))
        .attr("stroke", "#333333")
        .attr("stroke-width", 1);

}


// ========================================
// ERROR CALCULATION
// ========================================

function calculateError(reportedPercent, truePercent) {

    const absoluteError = Math.abs(
        reportedPercent - truePercent
    );

    // Handle exact answers according to the assignment.

    if (absoluteError < 0.000000001) {

        return 0;

    }

    return Math.log2(absoluteError + 0.125);

}


// ========================================
// SUBMIT RESPONSE
// ========================================

document.getElementById("answer-form")
    .addEventListener("submit", event => {

        event.preventDefault();

        if (
            !experimentStarted ||
            experimentCompleted ||
            currentTrialIndex >= trials.length
        ) {
            return;
        }

        const answerInput =
            document.getElementById("answer");

        if (answerInput.value.trim() === "") {
            return;
        }

        const reportedPercentage =
            Number(answerInput.value);

        if (
            !Number.isInteger(reportedPercentage) ||
            reportedPercentage < 0 ||
            reportedPercentage > 100
        ) {

            alert("Please enter a whole number between 0 and 100.");

            return;

        }

        const trial = trials[currentTrialIndex];

        const error = calculateError(
            reportedPercentage,
            trial.truePercentage
        );

        const responseTime = (
            performance.now() - trialStartTime
        ) / 1000;

        responses.push({

            participant: participantId,

            trial: currentTrialIndex + 1,

            chartType: trial.chartType,

            truePercent:
                Number(trial.truePercentage.toFixed(4)),

            reportedPercent:
                reportedPercentage,

            absoluteError:
                Number(
                    Math.abs(
                        reportedPercentage -
                        trial.truePercentage
                    ).toFixed(4)
                ),

            log2Error:
                Number(error.toFixed(6)),

            responseTime:
                Number(responseTime.toFixed(3))

        });

        currentTrialIndex++;

        displayTrial();

    });


// ========================================
// FINISH EXPERIMENT
// ========================================

function finishExperiment() {

    experimentCompleted = true;

    updateProgress();

    document.getElementById("completion-icon")
        .innerHTML =
        '<i class="bi bi-check-circle-fill"></i>';

    document.getElementById("completion-title")
        .textContent = "Experiment Complete!";

    document.getElementById("completion-message")
        .textContent =
        "Thank you for participating! All of your responses " +
        "have been recorded. Please download your results " +
        "and provide the CSV file to the researcher.";

    document.getElementById("final-trials")
        .textContent =
        `${responses.length} / ${TOTAL_TRIALS}`;

    document.getElementById("final-participant")
        .textContent = participantId;

    document.getElementById("download")
        .disabled = false;

    showPage("complete");

}


// ========================================
// DOWNLOAD CSV
// ========================================
function csvEscape(value) {

    const text = String(value);

    if (/[",\r\n]/.test(text)) {
        return `"${text.replace(/"/g, '""')}"`;
    }

    return text;

}

function downloadCSV() {

    if (
        !experimentCompleted ||
        responses.length === 0
    ) {
        return;
    }

    const headers = [
        "Participant",
        "Trial",
        "ChartType",
        "TruePercent",
        "ReportedPercent",
        "AbsoluteError",
        "Error",
        "ResponseTimeSeconds"
    ];

    const rows = responses.map(response => [

        response.participant,
        response.trial,
        response.chartType,
        response.truePercent,
        response.reportedPercent,
        response.absoluteError,
        response.log2Error,
        response.responseTime

    ]);

    const csvContent = [

        headers.map(csvEscape).join(","),

        ...rows.map(row => row.map(csvEscape).join(","))

    ].join("\n");

    const blob = new Blob(
        [csvContent],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    const safeId =
        participantId.replace(/[^a-zA-Z0-9_-]+/g, "_");

    link.download =
        `perception-lab-${safeId}.csv`;

    document.body.appendChild(link);

    link.click();

    document.body.removeChild(link);

    setTimeout(() => {
        URL.revokeObjectURL(url);
    }, 1000);

}

document.getElementById("download")
    .addEventListener("click", downloadCSV);


// ========================================
// RESTART EXPERIMENT
// ========================================

document.getElementById("restart")
    .addEventListener("click", () => {

        if (experimentStarted) {

            const confirmed = confirm(
                "Returning to the overview will clear the " +
                "current session. Make sure you have " +
                "downloaded any completed results. Continue?"
            );

            if (!confirmed) {
                return;
            }

        }

        participantId = "";
        trials = [];
        responses = [];

        currentTrialIndex = 0;
        experimentStarted = false;
        experimentCompleted = false;

        document.getElementById("participant")
            .value = "";

        document.getElementById("answer")
            .value = "";

        document.getElementById("completion-icon")
            .innerHTML =
            '<i class="bi bi-clipboard-data"></i>';

        document.getElementById("completion-title")
            .textContent = "No Completed Session";

        document.getElementById("completion-message")
            .textContent =
            "Complete all experiment trials to download your results.";

        document.getElementById("final-trials")
            .textContent = `0 / ${TOTAL_TRIALS}`;

        document.getElementById("final-participant")
            .textContent = "—";

        document.getElementById("download")
            .disabled = true;

        updateProgress();

        showPage("overview");

    });


// ========================================
// PREVENT ACCIDENTAL DATA LOSS
// ========================================

window.addEventListener("beforeunload", event => {

    if (experimentStarted && responses.length > 0) {

        event.preventDefault();

        event.returnValue = "";

    }

});


// ========================================
// INITIALIZE WEBSITE
// ========================================

showPage("overview");