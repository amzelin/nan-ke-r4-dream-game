const BASE_SRC = "./r4-play-runtime/draft-lab.html";

const frame = document.querySelector("#toolFrame");
const viewerPath = document.querySelector("#viewerPath");
const sampleInput = document.querySelector("#sampleInput");
const loadSampleButton = document.querySelector("#loadSampleButton");
const clearSampleButton = document.querySelector("#clearSampleButton");

const params = new URLSearchParams(window.location.search);
if (params.get("sample")) {
  sampleInput.value = params.get("sample");
}

function resolveSource() {
  const sample = sampleInput.value.trim();
  const sourceParams = new URLSearchParams();
  if (sample) {
    sourceParams.set("sample", sample);
  }
  for (const key of ["hintDelay", "hints", "debugHints", "debugWorld"]) {
    const value = params.get(key);
    if (value !== null) {
      sourceParams.set(key, value);
    }
  }
  const query = sourceParams.toString();
  return query ? `${BASE_SRC}?${query}` : BASE_SRC;
}

function loadGame() {
  const src = resolveSource();
  frame.src = src;
  viewerPath.textContent = src;

  const nextParams = new URLSearchParams();
  const sample = sampleInput.value.trim();
  if (sample) {
    nextParams.set("sample", sample);
  }
  const query = nextParams.toString();
  window.history.replaceState(null, "", query ? `${window.location.pathname}?${query}` : window.location.pathname);
}

loadSampleButton.addEventListener("click", loadGame);
clearSampleButton.addEventListener("click", () => {
  sampleInput.value = "";
  loadGame();
});
sampleInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    loadGame();
  }
});

loadGame();
