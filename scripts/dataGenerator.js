// ratios found in G&M paper, and with the posted requirements
export const RATIOS = [17.8, 26.1, 38.3, 56.2, 82.5];
const MIN_VALUE = 3;
const MAX_VALUE = 100;
const MIN_GAP = 0.5; // gap between the selected numbers, changed form .1 in the paper

// generate random number between the values
const rand = (low, high) => low + Math.random() * (high - low);

// shuffle arrays fucntion
export function shuffle(array) {
    
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    
    return array;
}

// One trial: n values in [0,100], two marked with a given smaller/larger ratio (%)
export function generateTrial(n, ratioPct) {
  const ratio = ratioPct / 100;
  const largeVal = rand(Math.max(MIN_VALUE / ratio, MIN_VALUE + MIN_GAP), MAX_VALUE);

  // select the two values the higher one and the smaller one with the desired ratio
  const items = [{ val: largeVal, marked: true }, { val: largeVal * ratio, marked: true }];

  // generate items with the minimum gap between all the other values in the set
  let valCheck = 0;
  while (items.length < n) {
    const val = rand(MIN_VALUE, MAX_VALUE);
    if (items.every(item => Math.abs(item.val - val) >= MIN_GAP)) items.push({ val, marked: false });
    if (++valCheck > 5000) throw new Error('Could not generate distinct values');
  }
  const shuffledArray = shuffle(items);
  const marked = shuffledArray.flatMap((currObj, idx) => (currObj.marked ? [idx] : []));

  const markedVal = marked.map(idx => shuffledArray[idx].val);

  return { 
    values: shuffledArray.map(curr => curr.val),
    marked,
    PointsCount: n, 
    ratioTarget: ratioPct,
    truePct: (Math.min(...markedVal) / Math.max(...markedVal)) * 100 };
}

function randomDataCount(min = 5, max = 10) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Creates all sets of numbers with differing ratiosfor all trials at once.
export function generateTrialSet(count = 20) {
  const trials = [];
  for (let i = 0; i < count; i++) {
    const randPointsCount = randomDataCount(5, 10);
    trials.push(generateTrial(randPointsCount, RATIOS[i % RATIOS.length]));
  }
  return shuffle(trials);
}