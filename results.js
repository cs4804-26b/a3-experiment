export const CSV_COLUMNS = [
  "ParticipantID",
  "TrialNum",
  "Vis",
  "TruePercent",
  "ReportedPercent",
  "Error",
];

export function truePercentOf(a, b) {
  if (!Number.isFinite(a) || !Number.isFinite(b) || a < 0 || b < 0) {
    throw new Error(
      `truePercentOf needs two non-negative numbers, got ${a} and ${b}`,
    );
  }
  const larger = Math.max(a, b);
  const smaller = Math.min(a, b);
  if (larger === 0) {
    throw new Error("truePercentOf: both values are 0, percent is undefined");
  }
  return (smaller / larger) * 100;
}

export function cmError(reportedPercent, truePercent) {
  if (!Number.isFinite(reportedPercent) || !Number.isFinite(truePercent)) {
    throw new Error(
      `cmError needs numbers, got ${reportedPercent} and ${truePercent}`,
    );
  }
  const diff = Math.abs(reportedPercent - truePercent);
  // exact answer would be -3, zero it out
  if (diff === 0) return 0;
  return Math.log2(diff + 1 / 8);
}

function csvField(value) {
  const s = String(value);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function createRecorder(participantId) {
  if (
    participantId === undefined ||
    participantId === null ||
    String(participantId).trim() === ""
  ) {
    throw new Error("createRecorder needs a non-empty participantId");
  }
  const id = String(participantId).trim();
  const trials = [];

  return {
    participantId: id,

    recordTrial({ trialNum, vis, truePercent, reportedPercent }) {
      if (!Number.isInteger(trialNum) || trialNum < 0) {
        throw new Error(
          `trialNum must be a non-negative integer, got ${trialNum}`,
        );
      }
      if (typeof vis !== "string" || vis === "") {
        throw new Error("vis must be a non-empty string");
      }
      if (
        !Number.isFinite(truePercent) ||
        truePercent < 0 ||
        truePercent > 100
      ) {
        throw new Error(
          `truePercent must be between 0 and 100, got ${truePercent}`,
        );
      }
      if (
        !Number.isFinite(reportedPercent) ||
        reportedPercent < 0 ||
        reportedPercent > 100
      ) {
        throw new Error(
          `reportedPercent must be between 0 and 100, got ${reportedPercent}`,
        );
      }
      const row = {
        ParticipantID: id,
        TrialNum: trialNum,
        Vis: vis,
        TruePercent: truePercent,
        ReportedPercent: reportedPercent,
        Error: cmError(reportedPercent, truePercent),
      };
      trials.push(row);
      return row;
    },

    getTrials() {
      return trials.map((t) => ({ ...t }));
    },

    toCSV() {
      const lines = [CSV_COLUMNS.join(",")];
      for (const t of trials) {
        lines.push(CSV_COLUMNS.map((c) => csvField(t[c])).join(","));
      }
      return lines.join("\n") + "\n";
    },

    clear() {
      trials.length = 0;
    },
  };
}
