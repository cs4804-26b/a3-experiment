const http = require("node:http");
const { readFileSync } = require("node:fs");
const path = require("node:path");

const chartTypes = ["Bar chart", "Stacked bar", "Pie chart"];
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const page = readFileSync(path.join(__dirname, "index.html"));

function validateResponses(responses) {
  if (!Array.isArray(responses) || responses.length !== 60) return null;
  const counts = new Map(chartTypes.map(type => [type, 0]));
  const rows = [];
  for (const [index, row] of responses.entries()) {
    if (!row || row.trial !== index + 1 || !counts.has(row.chart_type)) return null;
    if (typeof row.values !== "string" || !/^\d{1,3}(\|\d{1,3}){4,9}$/.test(row.values)) return null;
    const values = row.values.split("|").map(Number);
    const { marked_index_1: first, marked_index_2: second, reported_percent: reported } = row;
    if (values.some(value => value < 1 || value > 100) ||
        ![first, second].every(i => Number.isInteger(i) && i >= 0 && i < values.length) ||
        first === second || !Number.isFinite(reported) || reported < 0 || reported > 100) return null;

    const truePercent = 100 * Math.min(values[first], values[second]) / Math.max(values[first], values[second]);
    const error = Math.abs(reported - truePercent);
    counts.set(row.chart_type, counts.get(row.chart_type) + 1);
    rows.push({
      trial: row.trial,
      chart_type: row.chart_type,
      values: row.values,
      marked_index_1: first,
      marked_index_2: second,
      true_percent: truePercent.toFixed(4),
      reported_percent: reported,
      absolute_error: error.toFixed(4),
      log2_error: (error === 0 ? 0 : Math.log2(error + 1 / 8)).toFixed(4)
    });
  }
  return chartTypes.every(type => counts.get(type) === 20) ? rows : null;
}

async function callSupabase(name, parameters) {
  const { SUPABASE_URL: url, SUPABASE_SECRET_KEY: key } = process.env;
  const response = await fetch(new URL("/rest/v1/rpc/" + name, url), {
    method: "POST",
    headers: { apikey: key, "Content-Type": "application/json" },
    body: JSON.stringify(parameters),
    signal: AbortSignal.timeout(12000)
  });
  if (!response.ok) {
    const { code } = await response.json().catch(() => ({}));
    throw new Error("Supabase " + name + " returned HTTP " + response.status + " (" + (code || "unknown") + ")");
  }
  return response.json();
}

function json(response, status, body) {
  response.writeHead(status, { "Content-Type": "application/json", "Cache-Control": "no-store" });
  response.end(JSON.stringify(body));
}

function readBody(request) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    request.on("data", chunk => {
      size += chunk.length;
      if (size <= 64 * 1024) chunks.push(chunk);
      else reject(new Error("Request too large"));
    });
    request.on("end", () => {
      if (size > 64 * 1024) return;
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString("utf8")));
      } catch (error) {
        reject(error);
      }
    });
    request.on("error", reject);
  });
}

function createServer(database = callSupabase) {
  return http.createServer(async (request, response) => {
    const pathname = request.url.split("?")[0];
    if (request.method === "GET" && (pathname === "/" || pathname === "/index.html")) {
      response.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-cache" });
      return response.end(page);
    }
    if (request.method !== "POST" || !["/api/start", "/api/submit"].includes(pathname)) {
      return json(response, 404, { error: "Not found." });
    }
    if (request.headers["content-type"]?.split(";")[0] !== "application/json") {
      return json(response, 415, { error: "Send JSON." });
    }
    const body = await readBody(request).catch(() => null);
    if (typeof body?.token !== "string" || !uuid.test(body.token)) {
      return json(response, 400, { error: "Invalid participant session." });
    }
    const params = { session_token: body.token };
    try {
      if (pathname === "/api/start") {
        const participantId = await database("start_experiment", params);
        return json(response, 200, { participantId });
      }
      const rows = validateResponses(body.responses);
      if (!rows) return json(response, 400, { error: "Expected 60 valid trial responses." });
      const saved = await database("submit_experiment", { ...params, trial_rows: rows });
      return saved
        ? json(response, 200, { saved: true })
        : json(response, 404, { code: "participant_not_found", error: "Participant session not found." });
    } catch (error) {
      console.error(error.message);
      return json(response, 503, { error: "The server could not save your data. Please retry." });
    }
  });
}

if (require.main === module) {
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SECRET_KEY) {
    throw new Error("Set SUPABASE_URL and SUPABASE_SECRET_KEY before starting the server.");
  }
  createServer().listen(process.env.PORT || 3000, "0.0.0.0");
}

module.exports = { createServer };
