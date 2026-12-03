const STORAGE_KEY = "pomodoro-duration-minutes";
const DEFAULT_MINUTES = 25;
const MIN_MINUTES = 1;
const MAX_MINUTES = 60;

const tomato = document.querySelector(".tomato");
const timeDisplay = document.getElementById("time-display");
const startBtn = document.getElementById("start-btn");
const stopBtn = document.getElementById("stop-btn");
const resetBtn = document.getElementById("reset-btn");
const settingsBtn = document.getElementById("settings-btn");

// 설정 페이지에서 저장한 타이머 시간(초). 값이 없거나 잘못되었으면 기본값 사용
function loadDurationSeconds() {
  const stored = Number(localStorage.getItem(STORAGE_KEY));
  const valid =
    Number.isInteger(stored) && stored >= MIN_MINUTES && stored <= MAX_MINUTES;
  return (valid ? stored : DEFAULT_MINUTES) * 60;
}

let remainingSeconds = loadDurationSeconds();
let intervalId = null;
let endTime = 0; // 타이머가 끝나는 시각(ms). 탭이 비활성화되어도 시간이 밀리지 않도록 기준으로 사용

function render() {
  const minutes = String(Math.floor(remainingSeconds / 60)).padStart(2, "0");
  const seconds = String(remainingSeconds % 60).padStart(2, "0");
  timeDisplay.textContent = `${minutes}:${seconds}`;
}

function tick() {
  remainingSeconds = Math.max(0, Math.ceil((endTime - Date.now()) / 1000));
  render();

  if (remainingSeconds === 0) {
    stopTimer();
    tomato.classList.add("is-done"); // 시간이 다 되면 토마토가 흔들린다
  }
}

function startTimer() {
  if (intervalId !== null) return; // 이미 실행 중
  if (remainingSeconds === 0) return; // 끝난 상태에서는 초기화 후 시작

  endTime = Date.now() + remainingSeconds * 1000;
  intervalId = setInterval(tick, 250);
}

function stopTimer() {
  if (intervalId === null) return;

  clearInterval(intervalId);
  intervalId = null;
}

function resetTimer() {
  stopTimer();
  tomato.classList.remove("is-done");
  remainingSeconds = loadDurationSeconds();
  render();
}

startBtn.addEventListener("click", startTimer);
stopBtn.addEventListener("click", stopTimer);
resetBtn.addEventListener("click", resetTimer);

settingsBtn.addEventListener("click", () => {
  window.location.href = "settings.html";
});

// 다른 탭에서 설정을 저장하면 바로 반영한다. 타이머가 돌고 있을 때는 방해하지 않고 다음 초기화부터 적용
window.addEventListener("storage", (event) => {
  if (event.key !== STORAGE_KEY && event.key !== null) return;
  if (intervalId !== null) return;

  resetTimer();
});

// 현재 시각(12시간제, 예: 오후 2:05:32)을 타이머 아래에 표시한다
const clock = document.getElementById("clock");

function renderClock() {
  const now = new Date();
  const hours = now.getHours();
  const period = hours < 12 ? "오전" : "오후";
  const h = hours % 12 || 12; // 0시 → 12, 13시 → 1
  const mm = String(now.getMinutes()).padStart(2, "0");
  const ss = String(now.getSeconds()).padStart(2, "0");
  clock.textContent = `${period} ${h}:${mm}:${ss}`;
  clock.dateTime = now.toISOString();

  // 다음 초가 바뀌는 순간에 맞춰 갱신해 표시가 밀리지 않게 한다
  setTimeout(renderClock, 1000 - now.getMilliseconds());
}

render();
renderClock();
