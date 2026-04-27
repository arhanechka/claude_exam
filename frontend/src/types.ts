export interface AnswerOption {
  id: "A" | "B" | "C" | "D";
  text: string;
}

export interface Question {
  id: number;
  text: string;
  options: AnswerOption[];
  correctId: "A" | "B" | "C" | "D";
}

export interface QuestionsFile {
  generatedAt: string;
  sourceFile: string;
  questions: Question[];
}
