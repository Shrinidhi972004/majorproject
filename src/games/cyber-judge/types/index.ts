export type GameStage = "intro" | "pre-assessment" | "case-presentation" | "judgment" | "explanation" | "post-assessment" | "complete";

export interface LegalCase {
  id: string;
  title: string;
  description: string;
  prosecution: string;
  defense: string;
  correctVerdict: "guilty" | "not-guilty";
  reasoning: string;
  legalPrecedent?: string;
}

export interface AssessmentQuestion {
  id: string;
  question: string;
  options: {
    value: string;
    label: string;
    isCorrect: boolean;
  }[];
}

export interface GameProgress {
  currentLevel: number;
  xp: number;
  score: number;
  casesJudged: number;
  correctJudgments: number;
}

