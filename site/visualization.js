export const CTYPES = ["none", "rainow", "gradient"]
export const TASKS = ["min", "max", "median", "mean"]

// ------------------------------
// Data Generation
// ------------------------------
function generate_data_point(rng, xMax, yMax, zMax){
    return {
        x: Math.floor(rng() * xMax),
        y: Math.floor(rng() * yMax),
        z: Math.floor(rng() * zMax),
    }
}

function generate_data_points(rng, numPoints, xMax, yMax, zMax){
    const points = [];
    for (let i = 0; i < numPoints; i++){
        points.push(generate_data_point(rng, xMax, yMax, zMax));
    }
    return points
}

// ------------------------------
// Gets a random color scale
// ------------------------------
function randomColorscale(rng, color){
    var opts;
    if (color === "rainbow"){
        opts = [d3.interpolateTurbo, d3.interpolateViridis, d3.interpolateInferno,
                d3.interpolatePlasma, d3.interpolateWarm, d3.interpolateCool
        ];
    } else {
        opts = [d3.interpolateBlues, d3.interpolateGreens, d3.interpolateGreys,
            d3.interpolateOranges, d3.interpolatePurples, d3.interpolateReds,
        ];
    }
    return opts[Math.floor(rng() * opts.length)];
}

// ------------------------------
// Save the user's answer
// ------------------------------
// Keep one answer until the task changes
function saveAnswer(answer, onAnswer, cType, selectedTask, correctAnswers, controls) {
    if (window.lastAnswer) return;
    console.log("answered!");
    console.log(answer);
    const real = correctAnswers[selectedTask];
    onAnswer({
        viz: cType,
        task: selectedTask,
        answer,
        real,
        error: Math.abs(answer - real),
    });
    controls.selectAll("input, button").property("disabled", true);
    controls.select("#status").text("Answer recorded.");
}

// ------------------------------
// Visualization creation
// ------------------------------
export function create_visualization(containerSelector, rng, onAnswer, selectedTask, cType, wPx = 500, hPx = 500) {
    // Visual types validation
    if (!CTYPES.includes(cType) || !TASKS.includes(selectedTask)) {
        throw new Error("Invalid visualiztion format")
    }
    // --------------------
    // SVG/visual set up
    // --------------------
    // set the dimensions and margins of the graph
    var colorbarH = 50; // how much at the bottom for the colorscale
    var margin = {top: 10, right: 30, bottom: 30+colorbarH, left: 60},
        width = wPx - margin.left - margin.right,
        height = hPx - margin.top - margin.bottom;

    // Add an SVG container
    const svg = d3.select(containerSelector).append("svg")
        .attr("width", width + margin.left + margin.right)
        .attr("height", height + margin.top + margin.bottom)
        .append("g").attr("transform", "translate(" + margin.left + "," + margin.top + ")");

    // --------------------
    // Data creation & more
    // --------------------
    const data = generate_data_points(rng, 100, 400, 400, 100);
    // const minVal = Math.min(...data.map(d => (d.z)));
    // const d3.max(values) = Math.max(...data.map(d => (d.z)));
    // const meanVal = Math.mean(...data.map(d => (d.z)));
    // const medianVal = Math.median(...data.map(d => (d.z)));

    // create a color scale
    const color = d3.scaleSequential()
            .domain(d3.extent(data, d => d.z))
            .interpolator(randomColorscale(rng, cType));

    // --------------------
    // Data plotting/visualization
    // --------------------
    // handle mouse click call
    var mouseclick = function(event, d) {
        if (selectedTask === "min" || selectedTask === "max") {
            saveAnswer(d.z, onAnswer, cType, selectedTask, correctAnswers, controls);
        }
    }
    const circles = svg.selectAll("circle")
        .data(data).enter()
        .append("circle")
        .attr("cx", function(d) {return d.x+25})
        .attr("cy", function(d) {return d.y+25})
        .attr("r", function(d) {return 5 + d.z/10})
        .style("opacity", 0.8)
        .on("click", mouseclick )
    const values = circles.data().map(point => point.z);
    // Add the colobar if one is used
    if (cType != "none"){
        circles.attr('fill', d => color(d.z))

        // Add colorbar
        const numColors = 25;
        var colorRange = [];
        var i = d3.min(values);
        while (i < d3.max(values)){
            colorRange.push(i);
            i += (d3.max(values)-d3.min(values))/numColors;
        }
        colorRange.push(d3.max(values));

        svg.selectAll("rect")
            .data(colorRange)
            .join("rect")
            .attr("x", (d, i) => i * (width/numColors))
            .attr("y", hPx-colorbarH)
            .attr("width", width/numColors)
            .attr("height", colorbarH)
            .attr("fill", d => color(d));
    }

    // --------------------
    // Prompts/questions for the user
    // --------------------
    const questions = {
        "max": "Click the point with the largest value.",
        "min": "Click the point with the smallest value.",
        "mean": "Estimate the average value (0–99). Enter a whole number.",
        "median": "Estimate the median value (0–99). Enter a whole number.",
    };
    if (!Object.hasOwn(questions, selectedTask)) {
        throw new Error(`Unknown task: ${selectedTask}`);
    }
    const needsEstimate = selectedTask === "mean" || selectedTask === "median";
    const correctAnswers = {
        "max": d3.max(values),
        "min": d3.min(values),
        "mean": d3.mean(values),
        "median": d3.median(values),
    };
    // Instructions, plus the estimate form only for tasks that need typed input
    const controls = d3.select(containerSelector).insert("div", "svg");
    controls.html(`
        <p id="prompt"></p>
        ${needsEstimate ? `
        <form>
            <label>Estimate (0–99): <input type="number" min="0" max="99" step="1" required></label>
            <button type="submit">Submit</button>
        </form>` : ""}
        <p id="status" role="status"></p>
    `);
    controls.select("#prompt").text(questions[selectedTask]);
    if (needsEstimate) {
        controls.select("form").on("submit", function (event) {
            event.preventDefault();
            if (this.reportValidity()) {
                saveAnswer(Number(controls.select("input").property("value")), onAnswer, cType, selectedTask, correctAnswers, controls);
            }
        });
    }
}
