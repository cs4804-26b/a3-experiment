function drawpiechart(svg, values, markedindices) {
    const size = 320; 
    const radius = 140; 
    svg.attr("viewBox", `0 0 ${size} ${size}`).attr("width", size).attr("height", size); 
    svg.selectAll("*").remove();
    const chart = svg.append("g").attr("transform", `translate(${size / 2}, ${size / 2})`); 
    const slices = d3.pie().sort(null)(values); 
    const arc = d3.arc().innerRadius(0).outerRadius(radius); 
    chart.selectAll("path").data(slices).join("path").attr("d", arc).attr("fill", "#eeeeee").attr("stroke", "#222222").attr("stroke-width", 1.5); 
    const markedSlices = slices.filter((slice, index) => markedindices.includes(index)); 
    chart.selectAll("circle").data(markedSlices).join("circle").attr("transform", slice =>`translate(${arc.centroid(slice)})`).attr("r", 3).attr("fill", "#000000"); 
}