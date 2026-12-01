function drawHorizontalBar(data, marked){
      d3.select("#chart").html("");
      const width = 500;
      const height = 350;
      const margin = 30;

      const svg = d3.select("#chart")
        .append("svg")
        .attr("width", width)
        .attr("height", height);

      // Scale for bar length
      const x = d3.scaleLinear()
        .domain([0,100])
        .range([margin, width - margin]);
     // Scale for bar position
      const y = d3.scaleBand()
        .domain(d3.range(data.length))
        .range([margin, height - margin])
        .padding(0.25);
      //Draw bars
      svg.selectAll("rect")
        .data(data)
        .enter()
        .append("rect")
        .attr("x", margin)
        .attr("y", (d,i) => y(i))
        .attr("width", d => x(d) - margin)
        .attr("height", y.bandwidth())
        .attr("fill", "white")
        .attr("stroke", "black");
      // Mark two bars with dots
      svg.selectAll(".marker")
        .data(marked)
        .enter()
        .append("circle")
        .attr("class", "marker")
        .attr("cx", i => margin + Math.min(10, (x(data[i]) - margin) / 2))
        .attr("cy", i => y(i) + y.bandwidth()/2)
        .attr("r", i => Math.min(3, (x(data[i]) - margin) / 3))
        .attr("fill", "black");
    }
    
        