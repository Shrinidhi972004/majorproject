export type GameStage = "intro" | "pre-assessment" | "level-select" | "game" | "level-complete" | "post-assessment" | "complete";

export interface PhishingEmail {
  id: string;
  from?: string;
  subject?: string;
  body?: string;
  url?: string;
  title?: string;
  description?: string;
  scenario?: string;
  script?: string;
  filename?: string;
  screenshot?: string;
  isPhishing: boolean;
  indicators: string[];
  difficulty: "easy" | "medium" | "hard" | "expert";
  category: "email" | "website" | "social-engineering" | "attachment";
  type?: string;
  severity?: string;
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

export interface GameLevel {
  id: number;
  levelNumber: number;
  title: string;
  description: string;
  difficulty: "easy" | "medium" | "hard" | "expert";
  emails: PhishingEmail[];
  requiredScore: number;
  xpReward: number;
  unlocked: boolean;
}

export interface GameProgress {
  currentLevel: number;
  completedLevels: number[];
  xp: number;
  totalScore: number;
  questionsAnswered: number;
  correctAnswers: number;
  streak: number;
}
