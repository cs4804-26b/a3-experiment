// create pages needed for the survey
import { resume, trialRng, recordTrial, start, submit, errorMsg } from "./survey.js"
import { CTYPES, create_visualization, TASKS } from "./visualization.js"

const INFO =
`In this survey you will answer 60 short questions about data visualizations.
  "You have 6 hours to finish once you begin. Enter your name below, then press Start.`
const NUM_TRIALS = 60 // need 20 trials/vis/participant, for 3 visualizations

export function showIntro(container, onStart) {
  const root = typeof container === "string" ? document.querySelector(container) : container
  if (!root) throw new Error("Intro container not found")

  // Resume an existing session instead of showing the intro again.
  const existing = resume()
  if (existing && !existing.expired && !existing.submitted) {
    onStart?.(existing.expiresAt)
    return
  }

  root.replaceChildren()

  const heading = document.createElement("h1")
  heading.textContent = "A3 - Visualization Experiment"

  const info = document.createElement("p")
  info.textContent = INFO

  const input = document.createElement("input")
  input.type = "text"
  input.placeholder = "Your name"
  input.maxLength = 80
  input.autocomplete = "name"
  input.setAttribute("aria-label", "Your name")

  const button = document.createElement("button")
  button.type = "button"
  button.textContent = "Start"

  async function begin() {
    button.disabled = input.disabled = true
    const expiresAt = await start(input.value)
    if (expiresAt === null) {
      // Errors are shown in the info paragraph to keep the page minimal.
      info.textContent = errorMsg() || "Could not start the survey."
      button.disabled = input.disabled = false
      input.focus()
      return
    }
    root.replaceChildren()
    onStart?.(expiresAt)
  }

  button.addEventListener("click", begin)
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") begin()
  })

  root.append(heading, info, input, button)
  input.focus()
}

export function showTrial(container, n, trial, onNext) {
  const root = typeof container === "string" ? document.querySelector(container) : container
  if (!root) throw new Error("Intro container not found")
  root.replaceChildren()

  const progress = document.createElement("p")
  progress.textContent = `Trial ${n + 1} of ${NUM_TRIALS}`

  const vis = document.createElement("div")
  vis.id = "trial-vis"

  const button = document.createElement("button")
  button.type = "button"
  button.textContent = n === NUM_TRIALS - 1 ? "Finish" : "Next"
  button.disabled = true // enabled once the participant has answered

  const message = document.createElement("p")
  message.setAttribute("role", "alert")

  root.append(progress, vis, button, message)

  // create_visualization resets window.lastAnswer and fills it when answered.
  let result
  create_visualization("#trial-vis", trialRng(n + 1), (ans) => {
    if (ans) {
      button.disabled = false
      result = ans
    }
  }, trial.task, trial.cType) // seed alone (0) is reserved for setup

  let recorded = false
  button.addEventListener("click", async () => {
    button.disabled = true
    message.textContent = ""
    try {
      if (!recorded) {
        recordTrial({
          trialN: n,
          vizId: `${trial.cType}:${trial.task}`,
          response: result.answer,
          actual: result.real,
        })
        recorded = true
      }
      if (n === NUM_TRIALS - 1 && !(await submit())) {
        message.textContent = errorMsg() || "Could not submit results."
        button.disabled = false
        return
      }
    } catch (err) {
      console.error(err)
      message.textContent = "Something went wrong recording your answer."
      button.disabled = false
      return
    }
    onNext()
  })
}

function makeTrials() {
  const rng = trialRng(0);
  const perBlock = NUM_TRIALS / CTYPES.length; // 20
  const trials = [];
  for (const cType of CTYPES) {
    const tasks = Array.from({ length: perBlock }, (_, i) => TASKS[i % TASKS.length]);
    for (let i = tasks.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [tasks[i], tasks[j]] = [tasks[j], tasks[i]];
    }
    for (const task of tasks) trials.push({ task, cType });
  }
  return trials;
}

export function runTrials(container, onDone) {
  const root = typeof container === "string" ? document.querySelector(container) : container;
  if (!root) throw new Error("Trial container not found");
  const trials = makeTrials();
  if (trials.length !== NUM_TRIALS) {
    throw new Error(`Expected ${NUM_TRIALS} trials, got ${trials.length}`);
  }

  const saved = resume(); // null if no session, otherwise { completed, submitted, expired, ... }
  let n = saved ? saved.completed : 0;
  if (saved?.submitted || n >= NUM_TRIALS) {
    onDone?.();
    return;
  }

  const step = () => {
    if (n >= NUM_TRIALS) return onDone?.();
    showTrial(root, n, trials[n], () => {
      n += 1;
      step();
    });
  };
  step(); //
}
