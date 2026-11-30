// log-base-2 error calculation
export function ErrorLog2(trueValue, predictedValue) {
    const trueVal = Math.round(trueValue);
    const predictedVal = Math.round(predictedValue);
    const difference = Math.abs(trueVal - predictedVal);

    if (difference === 0) {
        return 0; // No error if values are equal
    }
     else {
        return Math.log2(difference + 1 / 8); // Calculate log-base-2 of the difference
     }
    }