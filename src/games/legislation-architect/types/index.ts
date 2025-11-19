export type GameStage = "intro" | "game" | "explanation" | "complete";

export interface LawImpact {
  realLifeImpact: string;
  ethicalConsiderations: string;
  digitalRightsEffects: string;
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
  lawsAnalyzed: number;
}

