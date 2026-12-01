export const VISUALIZATION_TYPES = ["bar", "pie", "stackedBar"];
export const TARGET_PERCENTAGES = Array.from({ length: 19 }, (_, i) => (i + 1) * 5);

function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffle(items) {
    // unbiased random ordering
    for (let i = items.length - 1; i > 0; i--) {
        const j = randomInt(0, i);
        [items[i], items[j]] = [items[j], items[i]];
    }
    return items;
}

export function generateTrial(visualization, trialNumber, targetPercent = randomInt(5, 95)) {
    const count = randomInt(5, 10);

    // larger >= 20 so that even a 5% target gives a smaller value of at least 1
    const larger = randomInt(20, 100);
    const smaller = Math.max(1, Math.round(larger * targetPercent / 100));

    // pick two different positions, in random order, for the marked values
    const firstIndex = randomInt(0, count - 1);
    let secondIndex = randomInt(0, count - 1);
    while (secondIndex === firstIndex) {
        secondIndex = randomInt(0, count - 1);
    }

    const values = Array.from({ length: count }, () => randomInt(1, 100));
    const largerFirst = Math.random() < 0.5;
    values[firstIndex] = largerFirst ? larger : smaller;
    values[secondIndex] = largerFirst ? smaller : larger;

    return {
        trialNumber,
        visualization,
        values,
        markedIndices: [firstIndex, secondIndex],
        markedValues: [values[firstIndex], values[secondIndex]],
        targetPercent,
        correctPercentage: (smaller / larger) * 100
    };
}

// creates a balanced set 20 trials for each visualization by default shuffles complete list so conditions appear in random order
export function generateExperimentTrials(trialsPerVisualization = 20) {
    const trials = [];
    for (const visualization of VISUALIZATION_TYPES) {
        // use every target once, then start another pass for any leftover trials
        let targets = [];
        while (targets.length < trialsPerVisualization) {
            targets = targets.concat(shuffle([...TARGET_PERCENTAGES]));
        }
        targets = shuffle(targets.slice(0, trialsPerVisualization));

        for (const target of targets) {
            trials.push(generateTrial(visualization, trials.length + 1, target));
        }
    }
    shuffle(trials);
    trials.forEach((trial, index) => {
        trial.trialNumber = index + 1;
    });
    return trials;
}