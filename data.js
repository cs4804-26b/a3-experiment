import * as d3 from "https://cdn.jsdelivr.net/npm/d3@7/+esm";

import { canvasColors } from "./cube.js";
import { clusterBarChart } from "./barchart.js";
import { cluster, clusterMeans } from "./discrete.js";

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

window.addEventListener("load", async _ => {
  const csv = await d3.csv("survey-results.csv");
  // convert data so each row has one color
  let tidy = []
  for (const subject of subjects) {
    const entries = csv.map(e => {
      let subdomain = "";
      if (subject === "Science")
        subdomain = e["What did you think of when choosing the color for science?"];
      if (subject === "Foreign Language")
        subdomain = e["What language did you think of when choosing the color for foreign language?"];
      if (subject === "Engineering")
        subdomain = e["What did you think of when choosing the color for engineering?"];
      if (subdomain === "Other")
        subdomain = "";
      return {
        submitted: e["Submission Date"],
        subject: subject,
        color: e[subject],
        subdomain: subdomain,
      };
    });
    tidy.push(...entries);
  }

  // cluster data and get mean colors
  const subjectData = {}
  const subjectClusters = {}
  const subjectColors = {}
  for (const subject of subjects) {
    subjectData[subject] = tidy.filter(e => e.subject === subject);
    subjectClusters[subject] = cluster(subjectData[subject].map(e => e.color));
    subjectColors[subject] = clusterMeans(subjectClusters[subject]);
  }

  // add the cluster mean to the tidy data
  tidy = tidy.map(e => {
    const clusters = subjectClusters[e.subject];
    const colors = subjectColors[e.subject];
    const index = clusters.findIndex(cluster => cluster.some(color => color === e.color));
    e.category = colors[index];
    return e;
  });

  // color space objects
  const rgbSpace = canvasColors(tidy, d3.rgb);
  document.getElementById("scatters").appendChild(rgbSpace.domElement);
  const hslSpace = canvasColors(tidy, d3.hsl);
  document.getElementById("scatters").appendChild(hslSpace.domElement);
  const labSpace = canvasColors(tidy, d3.lab);
  document.getElementById("scatters").appendChild(labSpace.domElement);

  // clusters by subject
  for (const subject of subjects) {
    const p = document.createElement("p");
    p.innerText = subject;
    const chart = clusterBarChart(tidy.filter(e => e.subject === subject));
    const figure = document.createElement("figure");
    figure.appendChild(p);
    figure.appendChild(chart.node());
    document.getElementById("subjects").appendChild(figure);
  }
});
