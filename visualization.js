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

function randomRainbow(){
    opts = [d3.interpolateTurbo, d3.interpolateViridis, d3.interpolateInferno,
            d3.interpolatePlasma, d3.interpolateWarm, d3.interpolateCool
    ];
    return opts[Math.floor(Math.random() * opts.length)];
}

function randomGradient(){
    opts = [d3.interpolateBlues, d3.interpolateGreens, d3.interpolateGreys,
            d3.interpolateOranges, d3.interpolatePurples, d3.interpolateReds,
    ];
    return opts[Math.floor(Math.random() * opts.length)];
}

function create_visualization(containerSelector, cType="rainbow", wPx=500, hPx=500){
    console.log("d3 version", d3.version); // test that d3 loaded
    
    // set the dimensions and margins of the graph
    var colorbarH = 50;
    var margin = {top: 10, right: 30, bottom: 30+colorbarH, left: 60},
        width = wPx - margin.left - margin.right,
        height = hPx - margin.top - margin.bottom;
    
    // Add an SVG - container
    const svg = d3.select(containerSelector).append("svg")
        .attr("width", width + margin.left + margin.right)
        .attr("height", height + margin.top + margin.bottom)
        .append("g").attr("transform", "translate(" + margin.left + "," + margin.top + ")");
    
    // create data
    const data = generate_data_points(100, 400, 400, 100);
    const minVal = Math.min(...data.map(d => (d.z)));
    const maxVal = Math.max(...data.map(d => (d.z)));
    
    // add a color scale
    var color;
    if (cType === "rainbow"){
        // rainbow color scale
        color = d3.scaleSequential()
            .domain(d3.extent(data, d => d.z))
            .interpolator(randomRainbow());
    } else {
        // single color scale
        color = d3.scaleSequential()
            .domain(d3.extent(data, d => d.z))
            .interpolator(randomGradient());
    }

    
    // mouse controls
    var mouseclick = function(event, d) {
        handleValueClicked(d.z, cType, minVal, maxVal);
    }

    // Plot data
    svg.selectAll("circle")
        .data(data).enter()
        .append("circle")
        .attr("cx", function(d) {return d.x+25})
        .attr("cy", function(d) {return d.y+25})
        .attr("r", function(d) {return 5 + d.z/10})
        .style("opacity", 0.8)
        .on("click", mouseclick )
    if (cType != "none"){
        svg.selectAll("circle").attr('fill', d => color(d.z))

        // Add colorbar
        const numColors = 25;
        var colorRange = [];
        var i = minVal;
        while (i < maxVal){
            colorRange.push(i);
            i += (maxVal-minVal)/numColors;
        }
        colorRange.push(maxVal);
        console.log(colorRange);

        svg.selectAll("rect")
            .data(colorRange)
            .join("rect")
            .attr("x", (d, i) => i * (width/numColors))
            .attr("y", hPx-colorbarH)
            .attr("width", width/numColors)
            .attr("height", colorbarH)
            .attr("fill", d => color(d));
    }
}

function handleValueClicked(valueClicked){
    console.log(valueClicked);
}

valuesSelected = [];
create_visualization("#container");