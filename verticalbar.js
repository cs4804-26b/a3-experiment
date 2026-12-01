/**
 * Generates a single random trial dataset:
 * - 5 to 10 data points with values between 5 and 100
 * - 2 distinct randomly chosen indices to mark for comparison
 */

function generateTrialData(numPoints = null) {
    // pick random int from 5 to 10 if numPoints is not provided
    const count = numPoints ?? Math.floor(Math.random() * 6) + 5;

    let data, firstIndex, secondIndex, truePercentage;

    // values from 5 to 100
    do {
        data = Array.from({ length: count }, () => Math.floor(Math.random() * 96) + 5);

        // pick two distinct random bar indices to mark with dots
        firstIndex = Math.floor(Math.random() * count);
        secondIndex = Math.floor(Math.random() * count);
        while (secondIndex === firstIndex) {
            secondIndex = Math.floor(Math.random() * count);
        }

        const valA = data[firstIndex];
        const valB = data[secondIndex];
        const smaller = Math.min(valA, valB);
        const larger = Math.max(valA, valB);
        truePercentage = Math.round((smaller / larger) * 100);
    } while (truePercentage < 5 || truePercentage > 95);
    
    return {
        data: data,
        markedIndices: [firstIndex, secondIndex],
        truePercentage: truePercentage
    };
}

/**
 * Renders a Cleveland & McGill style vertical bar chart using D3.
 *
 * @param {string} containerSelector - CSS selector for the target div
 * @param {number[]} data - Array of 5-10 numbers between 0 and 100
 * @param {number[]} markedIndices - 2 indices identifying the bars to mark with dots
 */

function drawVerticalBarChart(containerSelector, data, markedIndices) {
    // clear any existing content in the container
    const container = d3.select(containerSelector);
    container.selectAll("*").remove();

    // svg dimensions and margins
    const width = 460;
    const height = 340;
    const margin = { top: 20, right: 20, bottom: 30, left: 30 };
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    // append svg and shift inner <g> container by margins
    const svg = container
        .append("svg")
        .attr("width", width)
        .attr("height", height);
    const g = svg
        .append("g")
        .attr("transform", `translate(${margin.left}, ${margin.top})`);
    
    // x and y scales
    const xScale = d3
        .scaleBand()
        .domain(d3.range(data.length))
        .range([0, innerWidth])
        .padding(0.25);
    
    const yScale = d3
        .scaleLinear()
        .domain([0, 100])
        .range([innerHeight, 0]);
    
    // draw axes
    g.append("line")
        .attr("x1", 0)
        .attr("x2", innerWidth)
        .attr("y1", innerHeight)
        .attr("y2", innerHeight)
        .attr("stroke", "black")
        .attr("stroke-width", 1.5);
    
    g.append("line")
        .attr("x1", 0)
        .attr("x2", 0)
        .attr("y1", 0)
        .attr("y2", innerHeight)
        .attr("stroke", "black")
        .attr("stroke-width", 1.5);

    // draw bars
    g.selectAll("rect.bar")
        .data(data)
        .enter()
        .append("rect")
        .attr("class", "bar")
        .attr("x", (d, i) => xScale(i))
        .attr("y", (d) => yScale(d))
        .attr("width", xScale.bandwidth())
        .attr("height", (d) => innerHeight - yScale(d))
        .attr("fill", "white")
        .attr("stroke", "black")
        .attr("stroke-width", 1.5);

    // draw dots
    g.selectAll("circle.dot")
        .data(markedIndices)
        .enter()
        .append("circle")
        .attr("class", "dot")
        .attr("cx", (index) => xScale(index) + xScale.bandwidth() / 2)
        .attr("cy", innerHeight - 7)
        .attr("r", 3.5)
        .attr("fill", "black");
}
