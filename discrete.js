import * as d3 from "https://cdn.jsdelivr.net/npm/d3@7/+esm";

/**
 * for each subject, clusters raw responses (repeatedly merges the clodest groups until none are within a set Lab distance)
 * picks the three largest color clusters for each subject
 * prints the discrete color name of the biggest cluster, the Lab average of all raw responses
 * and for each top-3 cluster, the discrete color name, the Lab average of that group's raw responses, and its vote count
 * (printed in the page and browser console)
 */

// Discrete color palette: names the clusters, doesn't affect grouping
const PALETTE = {
  "dark red": "#8b0000", "red": "#e41a1c", "light red": "#ff8080",
  "orange": "#ff7f00", "light orange": "#ffb866",
  "yellow": "#ffeb00", "light yellow": "#fff799",
  "yellow green": "#a6e22e",
  "dark green": "#006400", "green": "#2ca02c", "light green": "#90ee90",
  "cyan": "#00bcd4", "light cyan": "#a0f0ff",
  "dark blue": "#0a1f8f", "blue": "#1f4fe0", "light blue": "#7ab8ff",
  "dark purple": "#4b0082", "purple": "#8e24aa", "light purple": "#c9a0ff",
  "dark pink": "#c2185b", "pink": "#f781bf", "light pink": "#ffc0e0",
  "dark brown": "#5a3a1a", "brown": "#8b5a2b", "light brown": "#c49a6c",
  "black": "#111111", "dark gray": "#555555", "gray": "#999999",
  "light gray": "#cccccc", "white": "#ffffff",
};

/**
 * Get color distance with straight-line distance in Lab.
 * @param a {d3.LabColor} Lab a color.
 * @param b {d3.LabColor} Lab of another color.
 * @returns {number}
 */
const dist = (a, b) => Math.hypot(a.l - b.l, a.a - b.a, a.b - b.b);

/**
 * Get nearest palette color name (just for using it as a cluster label).
 * @param hex {string} Color hex code.
 * @returns {string}
 */
export const snap = hex => d3.least(Object.keys(PALETTE), n => dist(d3.lab(hex), d3.lab(PALETTE[n])));

/**
 * Get average of hex colors computed in Lab and returned as hex code.
 * @param hexes {string[]} The colors to average.
 * @returns {d3.LabColor} The average color.
 */
export const labMean = hexes => {
  const L = hexes.map(h => d3.lab(h));
  return d3.lab(d3.mean(L, c => c.l), d3.mean(L, c => c.a), d3.mean(L, c => c.b)).formatHex();
};

const CUTOFF = 45; // max average Lab distance for two groups to merge

/**
 * Start with one group per answer and repeatedly merge the two closest groups
 * (average linkage) until none are within cutoff.
 * @param hexes {string[]} Array of hex codes.
 * @returns {string[][]} The same hex codes arranged into cluster arrays.
 */
export const cluster = hexes => {
  let cs = hexes.map(h => [h]);
  const gap = (A, B) => d3.mean(A.flatMap(a => B.map(b => dist(d3.lab(a), d3.lab(b)))));
  while (cs.length > 1) {
    let best = [Infinity];
    cs.forEach((A, i) => cs.forEach((B, j) => {
      if (i < j) { const d = gap(A, B); if (d < best[0]) best = [d, i, j]; }
    }));
    if (best[0] > CUTOFF) break;
    const [, i, j] = best;
    cs = [...cs.filter((_, k) => k !== i && k !== j), cs[i].concat(cs[j])];
  }
  return cs;
};

/**
 * Finds the averages of clusters of colors.
 * @param clusters {string[][]} Array of clusters, each cluster is a string[] of hex codes.
 * @returns {string[]} The averages of each cluster.
 */
export const clusterMeans = clusters => {
  return clusters.map(cluster => labMean(cluster));
};
