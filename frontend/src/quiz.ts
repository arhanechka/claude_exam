import type { Question, QuestionsFile } from "./types.js";

export interface QuizState {
  questions: Question[];
  currentIndex: number;
  selectedOption: string | null;
  correctCount: number;
  submitted: boolean;
  finished: boolean;
}

export function createState(data: QuestionsFile): QuizState {
  return {
    questions: data.questions,
    currentIndex: 0,
    selectedOption: null,
    correctCount: 0,
    submitted: false,
    finished: false,
  };
}

export function selectOption(state: QuizState, optionId: string): QuizState {
  if (state.submitted) return state;
  return { ...state, selectedOption: optionId };
}

export function submitAnswer(state: QuizState): QuizState {
  if (state.submitted || state.selectedOption === null) return state;

  const current = state.questions[state.currentIndex];
  const isCorrect = state.selectedOption === current.correctId;

  return {
    ...state,
    submitted: true,
    correctCount: isCorrect ? state.correctCount + 1 : state.correctCount,
  };
}

export function nextQuestion(state: QuizState): QuizState {
  if (!state.submitted) return state;

  const nextIndex = state.currentIndex + 1;
  if (nextIndex >= state.questions.length) {
    return { ...state, finished: true };
  }

  return {
    ...state,
    currentIndex: nextIndex,
    selectedOption: null,
    submitted: false,
  };
}

export function computeScore(correctCount: number, total: number): number {
  return Math.round((correctCount / total) * 1000);
}
