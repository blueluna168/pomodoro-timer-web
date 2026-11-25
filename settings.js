const STORAGE_KEY = "pomodoro-duration-minutes";
const DEFAULT_MINUTES = 25;
const MIN_MINUTES = 1;
const MAX_MINUTES = 60;

const durationInput = document.getElementById("duration-input");
const saveBtn = document.getElementById("save-btn");

const SAVE_LABEL = saveBtn.textContent;
let labelTimeoutId = null;

function isValidMinutes(value) {
  return Number.isInteger(value) && value >= MIN_MINUTES && value <= MAX_MINUTES;
}

function loadMinutes() {
  const stored = Number(localStorage.getItem(STORAGE_KEY));
  return isValidMinutes(stored) ? stored : DEFAULT_MINUTES;
}

// 입력칸의 값을 분 단위 정수로 읽는다. 비어 있거나 범위를 벗어나면 null
function readInput() {
  const raw = durationInput.value.trim();
  if (raw === "") return null;

  const minutes = Number(raw);
  return isValidMinutes(minutes) ? minutes : null;
}

function updateSaveButton() {
  saveBtn.disabled = readInput() === null;
}

function restoreSaveLabel() {
  clearTimeout(labelTimeoutId);
  saveBtn.textContent = SAVE_LABEL;
}

function save() {
  const minutes = readInput();
  if (minutes === null) return;

  localStorage.setItem(STORAGE_KEY, String(minutes));

  saveBtn.textContent = "저장됨";
  clearTimeout(labelTimeoutId);
  labelTimeoutId = setTimeout(restoreSaveLabel, 1500);
}

durationInput.addEventListener("input", () => {
  restoreSaveLabel();
  updateSaveButton();
});

durationInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") save();
});

saveBtn.addEventListener("click", save);

durationInput.value = loadMinutes();
updateSaveButton();
