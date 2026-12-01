// create pages needed for the survey
import { resume, trialRng, recordTrial, start, submit, errorMsg } from "./survey.js"
import { CTYPES, create_visualization, TASKS } from "./visualization.js"

const INFO =
`In this survey you will answer 60 short questions about data visualizations, specifically about how the use of color affects the use of size.
You have 6 hours to finish once you begin. Enter your name below, then press Start.

'Name' provided must only user letters, numbers, hyphens, apostrophes, and whitespace`
const EXPIRED =
`Your session has expired. The survey must be completed within 6 hours of starting, so your responses can no longer be submitted.
Close this tab and reopen the survey to start over.`
const NUM_TRIALS = 60 // need 20 trials/vis/participant, for 3 visualizations

function getRoot(container) {
  const root = typeof container === "string" ? document.querySelector(container) : container
  if (!root) throw new Error("Container not found")
  return root
}

function renderPage(root, { message, onStart } = {}) {
  root.replaceChildren()

  const heading = document.createElement("h1")
  heading.textContent = "A3 - Visualization Experiment"

  const info = document.createElement("p")
  info.style.whiteSpace = "pre-line"
  info.textContent = message

  root.append(heading, info)
  if (!onStart) return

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
      info.textContent = errorMsg() || "Could not start the survey."
      button.disabled = input.disabled = false
      input.focus()
      return
    }
    root.replaceChildren()
    onStart(expiresAt)
  }

  button.addEventListener("click", begin)
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") begin()
  })

  root.append(input, button)
  input.focus()
}

export function showExpired(container) {
  renderPage(getRoot(container), { message: EXPIRED })
}

export function showIntro(container, onStart) {
  const root = getRoot(container)

  const existing = resume()
  if (existing) {
    if (existing.submitted || !existing.expired) {
      onStart?.(existing.expiresAt)
    } else {
      showExpired(root)
    }
    return
  }

  renderPage(root, { message: INFO, onStart })
}

export function showTrial(container, n, trial, onNext) {
  const root = getRoot(container)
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

  // The first answer wins; later callbacks are ignored.
  let result = null
  create_visualization("#trial-vis", trialRng(n + 1), (ans) => {
    if (!ans || result) return
    result = ans
    button.disabled = false
  }, trial.task, trial.cType) // seed only is reserved for makeTrials

  let recorded = false
  button.addEventListener("click", async () => {
    if (!result) return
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
        recorded = true // a retry after a failed submit must not record twice
      }
      if (n === NUM_TRIALS - 1 && !(await submit())) {
        if (resume()?.expired) return showExpired(root)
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

// shuffle task order randomly within each color type
function makeTrials() {
  const rng = trialRng(0)
  const perBlock = NUM_TRIALS / CTYPES.length // 20
  const trials = []
  for (const cType of CTYPES) {
    const tasks = Array.from({ length: perBlock }, (_, i) => TASKS[i % TASKS.length])
    for (let i = tasks.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [tasks[i], tasks[j]] = [tasks[j], tasks[i]]
    }
    for (const task of tasks) trials.push({ task, cType })
  }
  return trials
}

function finish(root, onDone) {
  renderPage(root, { message: "Submitting your results..." })
  submit().then((ok) => {
    if (ok) return onDone?.()
    if (resume()?.expired) return showExpired(root)
    renderPage(root, {
      message: `${errorMsg() || "Could not submit your results."}\nReload the page to try again.`,
    })
  })
}

export function runTrials(container, onDone) {
  const root = getRoot(container)
  const trials = makeTrials()
  if (trials.length !== NUM_TRIALS) {
    throw new Error(`Expected ${NUM_TRIALS} trials, got ${trials.length}`)
  }

  let n = resume()?.completed ?? 0 // jump ahead if in the middle of the survey

  const step = () => {
    const saved = resume()
    if (saved?.submitted) return onDone?.()
    if (saved?.expired) return showExpired(root)
    if (n >= NUM_TRIALS) return finish(root, onDone)
    showTrial(root, n, trials[n], () => {
      n += 1
      step()
    })
  }
  step()
}
