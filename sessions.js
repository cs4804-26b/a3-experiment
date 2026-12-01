import { generateTrialSet, shuffle } from './scripts/dataGenerator.js';
import { VIS_IDS } from './visualizations/index.js';

// 20 visualizations, split 5 evenly and redistribute the rest
export function buildSession(perVisCount = 20, extra = 0) {
  const distribute = VIS_IDS.map(id =>
    generateTrialSet(perVisCount).map(t => ({ ...t, vis: id }))
  );

  // final extras: random viz for each
  const distrubuteExtras = generateTrialSet(extra).map(t => ({
    ...t,
    vis: VIS_IDS[Math.floor(Math.random() * VIS_IDS.length)],
  }));

  // shuffle all trials and add the extras throughout the test
  return shuffle([...distribute.flat(), ...distrubuteExtras]);
}