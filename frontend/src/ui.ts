import type { QuizState } from "./quiz.js";
import { computeScore } from "./quiz.js";
import type { Question } from "./types.js";

export function renderQuestion(state: QuizState, root: HTMLElement): void {
  if (state.finished) {
    renderScore(state, root);
    return;
  }

  const q: Question = state.questions[state.currentIndex];
  const total = state.questions.length;
  const progress = state.currentIndex + 1;

  root.innerHTML = `
    <div class="quiz-card">
      <div class="progress-info">Question ${progress} of ${total}</div>
      <div class="progress-bar">
        <div class="progress-fill" style="width: ${(progress / total) * 100}%"></div>
      </div>

      <h2 class="question-text">${escapeHtml(q.text)}</h2>

      <div class="options" role="radiogroup" aria-label="Answer options">
        ${q.options
          .map(
            (opt) => `
          <label class="option ${state.submitted ? getOptionClass(opt.id, state, q) : ""}">
            <input
              type="radio"
              name="answer"
              value="${opt.id}"
              ${state.selectedOption === opt.id ? "checked" : ""}
              ${state.submitted ? "disabled" : ""}
            />
            <span class="option-label">${opt.id}</span>
            <span class="option-text">${escapeHtml(opt.text)}</span>
          </label>
        `
          )
          .join("")}
      </div>

      ${
        state.submitted
          ? `<div class="feedback ${state.selectedOption === q.correctId ? "correct" : "incorrect"}">
               ${state.selectedOption === q.correctId
                 ? "Correct!"
                 : `Incorrect. The correct answer is <strong>${q.correctId}</strong>.`}
             </div>
             <button class="btn btn-next" id="nextBtn">
               ${state.currentIndex + 1 < total ? "Next Question" : "See Results"}
             </button>`
          : `<button class="btn btn-submit" id="submitBtn" ${state.selectedOption === null ? "disabled" : ""}>
               Submit Answer
             </button>`
      }
    </div>
  `;
}

function getOptionClass(optId: string, state: QuizState, q: Question): string {
  if (optId === q.correctId) return "correct";
  if (optId === state.selectedOption) return "incorrect";
  return "";
}

export function renderScore(state: QuizState, root: HTMLElement): void {
  const total = state.questions.length;
  const score = computeScore(state.correctCount, total);
  const pct = Math.round((state.correctCount / total) * 100);

  let grade = "";
  if (pct >= 90) grade = "Excellent";
  else if (pct >= 75) grade = "Good";
  else if (pct >= 60) grade = "Satisfactory";
  else grade = "Needs Improvement";

  root.innerHTML = `
    <div class="quiz-card score-card">
      <h2>Quiz Complete</h2>
      <div class="score-display">${score}<span class="score-max"> / 1000</span></div>
      <div class="grade">${grade}</div>
      <p class="score-detail">${state.correctCount} correct out of ${total} questions (${pct}%)</p>
      <button class="btn btn-restart" id="restartBtn">Restart Quiz</button>
    </div>
  `;
}

export function renderLoading(root: HTMLElement): void {
  root.innerHTML = `<div class="status-card"><p class="loading">Loading questions...</p></div>`;
}

export function renderError(root: HTMLElement, message: string): void {
  root.innerHTML = `
    <div class="status-card error-card">
      <h2>Could not load quiz</h2>
      <p>${escapeHtml(message)}</p>
      <p class="hint">Run the generator first:<br>
        <code>cd generator &amp;&amp; npm install &amp;&amp; npm run generate &lt;your.pdf&gt;</code>
      </p>
    </div>
  `;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
