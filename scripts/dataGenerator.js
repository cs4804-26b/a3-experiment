// Constrains form the referenced paper
const MIN_VALUE = 3;
const MAX_VALUE = 100;
const MIN_GAP = 0.5; // gap between the selected numbers, changed form .1 in the paper

// generate random number between the values
const rand = (low, high) => low + Math.random() * (high - low);4

const round3 = x => Math.round(x * 1000) / 1000;

// shuffle arrays fucntion
export function shuffle(array) {
    
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    
    return array;
}

function hasMinGap(values) {
  const s = [...values].sort((a, b) => a - b);
  return s.every((v, i) => i === 0 || v - s[i - 1] > MIN_GAP);
}

// One trial: n values in [0,100], two marked with a given smaller/larger ratio (%)
export function generateTrial(n) {
  let values;
  do {
   values = Array.from({ length: n }, () => round3(rand(MIN_VALUE, MAX_VALUE)));
  } while (!hasMinGap(values));

  const marked = shuffle([...values.keys()]).slice(0, 2).sort((a, b) => a - b);
  const [a, b] = marked.map(i => values[i]);

  return { 
    values,
    marked,
    PointsCount: n, 
    truePct: (Math.min(a,b) / Math.max(a,b)) * 100 };
}

function randomDataCount(min = 5, max = 10) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Creates all sets of numbers with differing ratiosfor all trials at once.
export function generateTrialSet(count = 20) {
  const trials = [];
  for (let i = 0; i < count; i++) {
    const randPointsCount = randomDataCount(5, 10);
    trials.push(generateTrial(randPointsCount));
  }
  return shuffle(trials);
}