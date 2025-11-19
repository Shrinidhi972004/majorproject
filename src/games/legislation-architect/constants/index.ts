import { AssessmentQuestion } from "../types";

export const GAME_NAME = "Legislation Architect";
export const GAME_DESCRIPTION = "Build legal frameworks and understand compliance";
export const GAME_PATH = "/game/legislation-architect";

export const PRE_ASSESSMENT_QUESTIONS: AssessmentQuestion[] = [
  {
    id: "q1",
    question: "What does GDPR stand for?",
    options: [
      { value: "a", label: "General Data Protection Regulation", isCorrect: true },
      { value: "b", label: "Global Data Privacy Rules", isCorrect: false },
      { value: "c", label: "General Digital Protection Rules", isCorrect: false },
      { value: "d", label: "Government Data Protection Registry", isCorrect: false },
    ],
  },
];

export const POST_ASSESSMENT_QUESTIONS: AssessmentQuestion[] = [
  {
    id: "q1",
    question: "Which of the following is a key principle of GDPR?",
    options: [
      { value: "a", label: "Data minimization", isCorrect: true },
      { value: "b", label: "Unlimited data collection", isCorrect: false },
      { value: "c", label: "Mandatory data sharing", isCorrect: false },
      { value: "d", label: "Automatic consent", isCorrect: false },
    ],
  },
];

