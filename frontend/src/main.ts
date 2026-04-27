import "./style.css";
import type { QuestionsFile } from "./types.js";
import {
  createState,
  selectOption,
  submitAnswer,
  nextQuestion,
  type QuizState,
} from "./quiz.js";
import { renderQuestion, renderLoading, renderError } from "./ui.js";

const root = document.getElementById("app")!;
let state: QuizState;

async function loadQuestions(): Promise<QuestionsFile> {
  const response = await fetch("/questions.json");
  if (!response.ok) {
    throw new Error(
      `Could not load questions.json (HTTP ${response.status}). ` +
        `Make sure to run the generator first.`
    );
  }
  return response.json() as Promise<QuestionsFile>;
}

function render(): void {
  renderQuestion(state, root);
  attachHandlers();
}

function attachHandlers(): void {
  root
    .querySelectorAll<HTMLInputElement>("input[type=radio]")
    .forEach((radio) => {
      radio.addEventListener("change", () => {
        state = selectOption(state, radio.value);
        render();
      });
    });

  root
    .querySelector<HTMLButtonElement>("#submitBtn")
    ?.addEventListener("click", () => {
      state = submitAnswer(state);
      render();
    });

  root
    .querySelector<HTMLButtonElement>("#nextBtn")
    ?.addEventListener("click", () => {
      state = nextQuestion(state);
      render();
    });

  root
    .querySelector<HTMLButtonElement>("#restartBtn")
    ?.addEventListener("click", () => {
      void init();
    });
}

async function init(): Promise<void> {
  renderLoading(root);
  try {
    const data = await loadQuestions();
    state = createState(data);
    render();
  } catch (err) {
    renderError(root, err instanceof Error ? err.message : String(err));
  }
}

void init();
