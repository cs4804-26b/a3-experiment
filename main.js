import { generateExperimentTrials } from "./random-data.js";
import { drawVisualization } from "./charts/visualizations.js";
import { ErrorLog2 } from "./scoring.js";

const SUPABASE_URL = "https://vjfofjlgmzzqnkbleepr.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_jtxUgh4CS-8gJxquhBoL7A_PGAwaXEg";

const TRIALS_PER_VISUALIZATION = 20;

// Trials
let trials = generateExperimentTrials(TRIALS_PER_VISUALIZATION);
const totalTrials = trials.length;
let currentTrial = 0;

let participantId = "";
let sessionId = "";

// Store participant responses
const responses = [];

// Screens
const introScreen = document.getElementById("intro-screen");
const tutorialScreen = document.getElementById("tutorial-screen");
const participantScreen = document.getElementById("participant-screen");
const experimentScreen = document.getElementById("experiment-screen");
const completeScreen = document.getElementById("complete-screen");

// Buttons and inputs
const startButton = document.getElementById("start-button");
const restartButton = document.getElementById("restart-button");
const downloadButton = document.getElementById("download-button");
const participantInput = document.getElementById("participant-id");
const responseForm = document.getElementById("response-form");
const answerInput = document.getElementById("answer-input");

// Tutorial elements
const tutorialForm = document.getElementById("tutorial-form");
const tutorialChart = document.getElementById("tutorial-chart");

// Participant Screen form
const participantForm = document.getElementById("participant-form");

// Experiment elements
const trialCounter = document.getElementById("trial-counter");
const progressFill = document.getElementById("progress-fill");
const chartContainer = document.getElementById("chart-container");


// Switch between screens
function showScreen(screen) {
    introScreen.hidden = screen !== "intro";
    tutorialScreen.hidden = screen !== "tutorial";
    participantScreen.hidden = screen !== "participant";
    experimentScreen.hidden = screen !== "experiment";
    completeScreen.hidden = screen !== "complete";
}

// Start the tutorial
function showTutorial() {
    showScreen("tutorial");
    const exampleTrial = {
        visualization: "bar",
        values: [30, 40, 65, 80, 55],
        markedIndices: [1, 3]
    };

    drawVisualization(tutorialChart, exampleTrial);
}

// Start the experiment
function startExperiment() {
    sessionId = crypto.randomUUID();
    // we need an ID so that every row in the master CSV can be traced to a participant
    const id = participantInput.value.trim();
    if (id === "") {
        alert("Please enter a participant ID before starting.");
        participantInput.focus();
        return;
    }
    participantId = id;

    currentTrial = 0;
    responses.length = 0;
    trials = generateExperimentTrials(TRIALS_PER_VISUALIZATION);
    showScreen("experiment");
    displayTrial();
}

// Display the current trial
function displayTrial() {
    // Update the trial counter
    trialCounter.textContent =
        `Trial ${currentTrial + 1} of ${totalTrials}`;

    // Update progress bar
    const progress = (currentTrial / totalTrials) * 100;
    progressFill.style.width = `${progress}%`;

    // Reset answer input
    answerInput.value = "";

    // Clear previous visualization
    chartContainer.replaceChildren();

    // Draw the current visualization
    const trial = trials[currentTrial];
    drawVisualization(chartContainer, trial);
    // Focus the answer input
    answerInput.focus();
}


// Upload participant responses to Supabase
async function uploadResponses() {
    const rows = responses.map(r => ({
        session_id: sessionId,
        participant_id: r.participantId,
        trial_number: r.trialNumber,
        visualization: r.visualization,
        data_values: r.values,
        marked_indices: r.markedIndices,
        correct_percentage: r.correctPercentage,
        true_percentage_whole: r.correctPercentageWhole,
        participant_answer: r.participantAnswer,
        absolute_error: r.AbsoluteError,
        error: r.Log2Error
    }));
    try {
        const res = await fetch(`${SUPABASE_URL}/rest/v1/responses`, {
            method: "POST",
            headers: {
                apikey: SUPABASE_ANON_KEY,
                Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
                "Content-Type": "application/json",
                Prefer: "return=minimal"
            },
            body: JSON.stringify(rows)
        });
        if (!res.ok) throw new Error(await res.text());
        console.log("Uploaded", rows.length, "rows");
    } catch (err) {
        console.error("Upload failed, use the CSV backup:", err);
        alert("Upload failed. Please send us the CSV file that just downloaded.");
    }
}

// Handle submitted answers
function submitAnswer(event) {
    event.preventDefault();
    const answer = Number(answerInput.value);
    // Check input
    if (answerInput.value.trim() === "" || !Number.isInteger(answer) || answer < 0 || answer > 100) {
        alert("Please enter a whole percentage between 0 and 100.");
        return;
    }

    // Get information about the current trial
    const trial = trials[currentTrial];

    // Cleveland-McGill Error Calculation
    const truePercentageWhole = Math.round(trial.correctPercentage);

    // Record the participant's response
    const responseData = {
        participantId: participantId,
        trialNumber: currentTrial + 1,
        visualization: trial.visualization,
        values: trial.values.join(";"),
        markedIndices: trial.markedIndices.join(";"),
        correctPercentage: trial.correctPercentage,
        correctPercentageWhole: truePercentageWhole,
        participantAnswer: answer,
        AbsoluteError: Math.abs(truePercentageWhole - answer),
        Log2Error: ErrorLog2(trial.correctPercentage, answer)
    };

    // add response to our collection
    responses.push(responseData);
    // display recorded response for testing
    console.log("Recorded response:", responseData);
    // Go next trial
    currentTrial++;

    if (currentTrial >= totalTrials) {
        progressFill.style.width = "100%";
        showScreen("complete");

        console.log("All participant responses:", responses);

        // download results
        downloadResponsesCSV();
        uploadResponses();
    } else {
        // display next trial
        displayTrial();
    }
}

// download participant responses as CSV file
function downloadResponsesCSV() {
    if (responses.length === 0) {
        alert("No responses have been recorded.");
        return;
    }
    const headers = Object.keys(responses[0]);
    // escape values so its safe for CSV 
    const escapeCSV = (value) =>
        `"${String(value ?? "").replace(/"/g, '""')}"`;
    const csvRows = [
        headers.map(escapeCSV).join(","),
        ...responses.map(response =>
            headers.map(header => escapeCSV(response[header])).join(",")
        )
    ];

    const csvContent = csvRows.join("\n");
    const blob = new Blob([csvContent], {
        type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    const safeId = participantId.replace(/[^a-z0-9_-]/gi, "_");
    link.download = `participant-responses-${safeId}.csv`;
    link.click();
    URL.revokeObjectURL(url);
}
// connect buttons and form
startButton.addEventListener("click", showTutorial);

tutorialForm.addEventListener("submit", (event) => {
    event.preventDefault();
    showScreen("participant");
});

participantForm.addEventListener("submit", (event) => {
    event.preventDefault();
    startExperiment();
});

responseForm.addEventListener("submit", submitAnswer);
downloadButton.addEventListener("click", downloadResponsesCSV);

// Restarts experiment by returning to intro
restartButton.addEventListener("click", () => {
    responses.length = 0;
    currentTrial = 0;
    participantInput.value = "";
    progressFill.style.width = "0%";
    showScreen("intro");
});
// show introduction screen when page loads
showScreen("intro");