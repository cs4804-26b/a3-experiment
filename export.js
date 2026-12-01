function safeName(id) {
  return String(id).replace(/[^A-Za-z0-9_-]/g, "_");
}

async function copyText(text, box) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    box.select();
    return document.execCommand("copy");
  }
}

function downloadText(text, filename) {
  const blob = new Blob([text], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function initCsvExport(recorder) {
  const box = document.getElementById("csv-output");
  const status = document.getElementById("csv-status");

  function say(msg) {
    status.textContent = msg;
  }

  function refresh() {
    box.value = recorder.toCSV();
    return recorder.getTrials().length;
  }

  document.getElementById("csv-show").addEventListener("click", () => {
    const n = refresh();
    say(`${n} trial${n === 1 ? "" : "s"} recorded`);
  });

  document.getElementById("csv-copy").addEventListener("click", async () => {
    if (refresh() === 0) return say("no trials recorded yet");
    say(
      (await copyText(box.value, box))
        ? "copied"
        : "copy failed, select the text and copy manually",
    );
  });

  document.getElementById("csv-download").addEventListener("click", () => {
    if (refresh() === 0) return say("no trials recorded yet");
    const filename = `${safeName(recorder.participantId)}.csv`;
    downloadText(box.value, filename);
    say(`downloaded ${filename}`);
  });

  return { refresh };
}
