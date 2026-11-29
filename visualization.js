// ------------------------------
// Data Generation
// ------------------------------
function generate_data_point(xMax, yMax, zMax){
    return {
        x: Math.floor(Math.random() * xMax),
        y: Math.floor(Math.random() * yMax),
        z: Math.floor(Math.random() * zMax),
    }
}

function generate_data_points(numPoints, xMax, yMax, zMax){
    const points = [];
    for (let i = 0; i < numPoints; i++){
        points.push(generate_data_point(xMax, yMax, zMax));
    }
    return points
}

// ------------------------------
// Gets a random color scale
// ------------------------------
function randomColorscale(color){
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
    return opts[Math.floor(Math.random() * opts.length)];
}

// ------------------------------
// Update the task the user is doing
// ------------------------------
function updateTask(controls, questions) {
    selectedTask = controls.select("select").property("value");
    window.lastAnswer = null;
    controls.select("#prompt").text(questions[selectedTask]);
    controls.select("form").property("hidden", selectedTask === "min" || selectedTask === "max");
    controls.select("input").property("value", "");
    controls.selectAll("input, button").property("disabled", false);
    controls.select("#status").text("");
}

// ------------------------------
// Save the user's answer
// ------------------------------
// Keep one answer until the task changes
function saveAnswer(answer, cType, selectedTask, correctAnswers, controls) {
    if (window.lastAnswer) return;
    console.log("answered!");
    console.log(answer);
    const real = correctAnswers[selectedTask];
    window.lastAnswer = {
        viz: cType,
        task: selectedTask,
        answer,
        real,
        error: Math.abs(answer - real),
    };
    controls.selectAll("input, button").property("disabled", true);
    controls.select("#status").text("Answer recorded.");
}

// ------------------------------
// Visualization creation
// ------------------------------
function create_visualization(containerSelector, selectedTask="min", cType="rainbow", wPx=500, hPx=500){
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
    const data = generate_data_points(100, 400, 400, 100);
    // const minVal = Math.min(...data.map(d => (d.z)));
    // const d3.max(values) = Math.max(...data.map(d => (d.z)));
    // const meanVal = Math.mean(...data.map(d => (d.z)));
    // const medianVal = Math.median(...data.map(d => (d.z)));
    
    // create a color scale
    const color = d3.scaleSequential()
            .domain(d3.extent(data, d => d.z))
            .interpolator(randomColorscale(cType));

    // --------------------
    // Data plotting/visualization
    // --------------------
    // handle mouse click call
    var mouseclick = function(event, d) {
        if (selectedTask === "min" || selectedTask === "max") {
            saveAnswer(d.z, cType, selectedTask, correctAnswers, controls);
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
    // Add a text area for controls & instructions
    const controls = d3.select(containerSelector).insert("div", "svg");
    controls.html(`
        <label>Task: <select id="task">
            <option value="max">Maximum</option>
            <option value="min">Minimum</option>
            <option value="mean">Mean</option>
            <option value="median">Median</option>
        </select></label>
        <p id="prompt"></p>
        <form>
            <label>Estimate (0–99): <input type="number" min="0" max="99" step="1" required></label>
            <button type="submit">Submit</button>
        </form>
        <p id="status" role="status"></p>
    `);
    const questions = {
        "max": "Click the point with the largest value.",
        "min": "Click the point with the smallest value.",
        "mean": "Estimate the average value (0–99). Enter a whole number.",
        "median": "Estimate the median value (0–99). Enter a whole number.",
    };
    const correctAnswers = {
        "max": d3.max(values),
        "min": d3.min(values),
        "mean": d3.mean(values),
        "median": d3.median(values),
    };
    updateTask(controls, questions, selectedTask);
    controls.select("form").on("submit", function(event) {
        event.preventDefault();
        if (this.reportValidity()) {
            saveAnswer(Number(controls.select("input").property("value")), cType, selectedTask, correctAnswers, controls);
        }
    });
    controls.select("select").on("change", () => updateTask(controls, questions));
    // updateTask();
}

// // ------------------------------
// // Handle a value clicked
// // ------------------------------
// function handleValueClicked(valueClicked){
//     console.log(valueClicked);
// }

create_visualization("#container");