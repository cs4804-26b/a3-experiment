// api interaction module

const API_URL = "/api/";
const STATE_KEY = "survey";
const NUM_TRIALS = 60; // must match numTrials in the Go server
const SEED_RE = /^[0-9a-f]{32}$/;

// generic api function

class ApiError extends Error {
  constructor(status, body) {
    super(body?.error ?? `HTTP ${status}`);
    this.status = status;
    this.body = body;
  }
}

async function api(path, { method = "GET", payload } = {}) {
  const init = { method };
  if (payload !== undefined) {
    init.headers = { "Content-Type": "application/json" };
    init.body = JSON.stringify(payload);
  }
  const response = await fetch(`${API_URL}${path}`, init);
  const text = await response.text();
  let body = null;
  if (text) {
    try {
      body = JSON.parse(text);
    } catch {
      body = { error: text.trim() };
    }
  }
  if (!response.ok) throw new ApiError(response.status, body);
  return body;
}

// determinisitc rng

// sfc32 from https://github.com/bryc/code/blob/master/jshash/PRNGs.md
const sfc32 = (a, b, c, d) => {
  return function () {
    a |= 0; b |= 0; c |= 0; d |= 0;
    var t = (a + b | 0) + d | 0;
    d = d + 1 | 0;
    a = b ^ b >>> 9;
    b = c + (c << 3) | 0;
    c = c << 21 | c >>> 11;
    c = c + t | 0;
    return (t >>> 0) / 4294967296;
  };
};

// Deterministic generator for trial n. This is a pure function, so analysis
// scripts can import it and regenerate any trial from a stored seed. Changing
// anything here changes every dataset, so tag the commit used for the study.
export function makeTrialRng(seed, n) {
  if (!SEED_RE.test(seed)) throw new Error("Invalid seed")
  if (!Number.isInteger(n) || n < 0) throw new RangeError(`Invalid trial index: ${n}`)
  const [a, b, c, d] = Array.from({ length: 4 }, (_, i) =>
    parseInt(seed.slice(8 * i, 8 * i + 8), 16))
  const k = Math.imul(n + 1, 0x9e3779b9); // spread n across all bits
  const next = sfc32(a + k, b + k, c + k, d + k)
  for (let i = 0; i < 20; i++) next() // drop first 20 values
  return next
}

// module state

function loadState() {
  try {
    const s = JSON.parse(sessionStorage.getItem(STATE_KEY))
    if (
      s &&
      typeof s.token === "string" &&
      typeof s.name === "string" &&
      SEED_RE.test(s.seed) &&
      Number.isFinite(s.expiresAt) &&
      Array.isArray(s.trials) && s.trials.length <= NUM_TRIALS
    ) {
      return s;
    }
  } catch {
    // if validation failed, reset
  }
  return null;
}

function saveState() {
  try {
    sessionStorage.setItem(STATE_KEY, JSON.stringify(state))
  } catch (err) {
    console.error("Could not persist state", err)
  }
}

let state = loadState()
let errMsg = ""

// esports

export const errorMsg = () => errMsg

// resumes survye after refresh
export function resume() {
  if (!state) return null
  return {
    expiresAt: state.expiresAt,
    expired: Date.now() / 1000 > state.expiresAt,
    completed: state.trials.length,
    submitted: !!state.submitted,
  }
}

// Returns expiry time on success, null on failure
export async function start(name) {
  errMsg = ""
  if (state) {
    errMsg = "Survey session already exists, close the tab to restart"
    return null
  }

  let response
  try {
    response = await api(`start?name=${encodeURIComponent(String(name))}`)
  } catch (err) {
    if (err instanceof ApiError) {
      console.error(err.status, err.message)
      errMsg = err.status === 422 ? err.message : "Error while starting up survey"
    } else {
      console.error(err)
      errMsg = "Error while fetching from server"
    }
    return null
  }

  // validate response
  if (
    !response ||
    typeof response.token !== "string" ||
    typeof response.name !== "string" ||
    !SEED_RE.test(response.seed) ||
    !Number.isFinite(response.expiresAt)
  ) {
    console.error("unexpected /start response", response)
    errMsg = "Unexpected response from server"
    return null
  }

  // init and save state
  state = {
    token: response.token,
    name: response.name, // use server normalized name
    seed: response.seed,
    expiresAt: response.expiresAt,
    trials: [],
    submitted: false,
  }
  saveState()
  return state.expiresAt
}

export function trialRng(n) {
  if (!state) throw new Error("Survey not started");
  if (!Number.isInteger(n) || n < 0 || n >= NUM_TRIALS) {
    throw new RangeError(`Invalid trial index: ${n}`);
  }
  return makeTrialRng(state.seed, n);
}

// stores trial info and returns next trial number or null
export function recordTrial({ trialN, vizId, response, actual } = {}) {
  if (!state) throw new Error("Survey not started");
  if (state.submitted) throw new Error("Survey already submitted");
  if (state.trials.length >= NUM_TRIALS) throw new Error("All trials already recorded");
  if (trialN !== undefined && trialN !== state.trials.length) {
    throw new Error(`Expected trial ${state.trials.length}, got ${trialN}`);
  }
  if (
    !Number.isFinite(response) || !Number.isFinite(actual)
  ) {
    throw new Error("Invalid trial");
  }

  state.trials.push({ vizId, response, actual }); // array position becomes trialN on the server
  saveState();
  return state.trials.length < NUM_TRIALS ? state.trials.length : null;
}

export async function submit() {
  errMsg = "";
  if (!state) {
    errMsg = "Survey not started";
    return false;
  }
  if (state.submitted) return true;
  if (state.trials.length !== NUM_TRIALS) {
    errMsg = "All trials not completed";
    return false;
  }

  try {
    await api("submit", {
      method: "POST",
      payload: { token: state.token, name: state.name, trials: state.trials },
    });
  } catch (err) {
    if (!(err instanceof ApiError)) {
      console.error(err);
      errMsg = "Error sending results to server";
      return false;
    }
    console.error(err.status, err.message);
    switch (err.status) {
      case 409:          // already stored: treat as success
        break;
      case 401:
        errMsg = err.message; // "Time limit exceeded" or "Invalid token"
        return false;
      default:
        errMsg = "Error processing survey results";
        return false;
    }
  }

  state.submitted = true;
  saveState();
  return true;
}
