
const paragraphs = [
  "Success is not always about being the fastest person in the room. It is about staying consistent, learning from mistakes, and improving a little every single day.",
  "Technology is changing the world around us. Every new skill we learn creates opportunities to solve problems and build something meaningful.",
  "Great things take time and patience. Keep working on your goals, stay curious, and never stop exploring new ideas and possibilities.",
  "Programming is the art of turning ideas into reality. Every line of code is a small step towards creating something useful and innovative."
];

const textDisplay = document.getElementById("textDisplay");
const typingInput = document.getElementById("typingInput");
const typingArea = document.getElementById("typingArea");
const startOverlay = document.getElementById("startOverlay");
const restartBtn = document.getElementById("restartBtn");
const tryAgainBtn = document.getElementById("tryAgainBtn");
const durationOptions = document.getElementById("durationOptions");

const wpmElement = document.getElementById("wpm");
const accuracyElement = document.getElementById("accuracy");
const timeElement = document.getElementById("time");
const errorsElement = document.getElementById("errors");
const progressFill = document.getElementById("progressFill");
const progressText = document.getElementById("progressText");
const bestScoreElement = document.getElementById("bestScore");
const resultPanel = document.getElementById("resultPanel");

let selectedTime = 30;
let timeLeft = selectedTime;
let timer = null;
let started = false;
let finished = false;
let currentText = "";
let correctChars = 0;
let mistakes = 0;

function getRandomParagraph() {
  return paragraphs[Math.floor(Math.random() * paragraphs.length)];
}

function getBestScore() {
  return Number(localStorage.getItem(`keyflow-best-${selectedTime}`)) || 0;
}

function updateBestScore() {
  bestScoreElement.textContent = `${getBestScore()} WPM`;
}

function loadParagraph() {
  currentText = getRandomParagraph();
  textDisplay.innerHTML = "";

  currentText.split("").forEach((char, index) => {
    const span = document.createElement("span");
    span.textContent = char;
    if (index === 0) span.classList.add("current");
    textDisplay.appendChild(span);
  });
}

function updateDisplay() {
  const typedText = typingInput.value;
  const spans = textDisplay.querySelectorAll("span");

  correctChars = 0;
  mistakes = 0;

  spans.forEach((span, index) => {
    span.className = "";

    if (index < typedText.length) {
      if (typedText[index] === currentText[index]) {
        span.classList.add("correct");
        correctChars++;
      } else {
        span.classList.add("incorrect");
        mistakes++;
      }
    }

    if (index === typedText.length && !finished) {
      span.classList.add("current");
    }
  });

  const totalTyped = typedText.length;
  const accuracy = totalTyped === 0
    ? 100
    : Math.round((correctChars / totalTyped) * 100);

  const elapsedTime = selectedTime - timeLeft;
  const minutes = Math.max(elapsedTime / 60, 1 / 60);
  const wpm = elapsedTime === 0
    ? 0
    : Math.round((correctChars / 5) / minutes);

  wpmElement.innerHTML = `${wpm} <small>WPM</small>`;
  accuracyElement.innerHTML = `${accuracy}<small>%</small>`;
  errorsElement.textContent = mistakes;

  const progress = Math.round((elapsedTime / selectedTime) * 100);
  progressFill.style.width = `${progress}%`;
  progressText.textContent = `${progress}%`;
}

function startTimer() {
  if (started || finished) return;

  started = true;
  startOverlay.style.display = "none";

  timer = setInterval(() => {
    timeLeft--;
    timeElement.innerHTML = `${timeLeft}<small>s</small>`;

    updateDisplay();

    if (timeLeft <= 0) {
      finishTest();
    }
  }, 1000);
}

function finishTest() {
  clearInterval(timer);
  finished = true;
  typingInput.disabled = true;

  const totalTyped = typingInput.value.length;
  const accuracy = totalTyped === 0
    ? 100
    : Math.round((correctChars / totalTyped) * 100);

  const elapsedTime = selectedTime - timeLeft;
  const minutes = Math.max(elapsedTime / 60, 1 / 60);
  const wpm = Math.round((correctChars / 5) / minutes);

  timeElement.innerHTML = `0<small>s</small>`;

  const oldBest = getBestScore();

  if (wpm > oldBest) {
    localStorage.setItem(`keyflow-best-${selectedTime}`, wpm);
  }

  updateBestScore();

  document.getElementById("finalWpm").textContent = wpm;
  document.getElementById("finalAccuracy").textContent = `${accuracy}%`;
  document.getElementById("finalErrors").textContent = mistakes;

  document.getElementById("resultMessage").textContent =
    wpm > oldBest
      ? "New personal best! Keep up the great work."
      : "Nice effort! Practice regularly to improve your score.";

  resultPanel.classList.remove("hidden");
  resultPanel.scrollIntoView({ behavior: "smooth", block: "center" });
}

function resetTest(newParagraph = true) {
  clearInterval(timer);

  timer = null;
  started = false;
  finished = false;
  timeLeft = selectedTime;
  correctChars = 0;
  mistakes = 0;

  typingInput.value = "";
  typingInput.disabled = false;

  if (newParagraph) loadParagraph();

  timeElement.innerHTML = `${selectedTime}<small>s</small>`;
  wpmElement.innerHTML = `0 <small>WPM</small>`;
  accuracyElement.innerHTML = `100<small>%</small>`;
  errorsElement.textContent = "0";

  progressFill.style.width = "0%";
  progressText.textContent = "0%";

  startOverlay.style.display = "flex";
  resultPanel.classList.add("hidden");

  updateBestScore();
}

typingInput.addEventListener("input", () => {
  if (finished) return;

  if (!started && typingInput.value.length > 0) {
    startTimer();
  }

  // Prevent typing beyond the displayed paragraph.
  if (typingInput.value.length > currentText.length) {
    typingInput.value = typingInput.value.slice(0, currentText.length);
  }

  updateDisplay();

  if (typingInput.value.length >= currentText.length) {
    finishTest();
  }
});

typingArea.addEventListener("click", () => {
  if (!finished) typingInput.focus();
});

durationOptions.addEventListener("click", (event) => {
  const button = event.target.closest(".duration-btn");
  if (!button) return;

  selectedTime = Number(button.dataset.time);

  document.querySelectorAll(".duration-btn").forEach(btn => {
    btn.classList.remove("active");
  });

  button.classList.add("active");
  resetTest();
});

restartBtn.addEventListener("click", () => {
  resetTest();
  typingInput.focus();
});

tryAgainBtn.addEventListener("click", () => {
  resetTest();
  typingInput.focus();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Tab" && document.activeElement !== typingInput) {
    event.preventDefault();
    resetTest();
    typingInput.focus();
  }
});

loadParagraph();
resetTest(false);
