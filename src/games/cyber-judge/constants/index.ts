import { AssessmentQuestion, LegalCase } from "../types";

export const GAME_NAME = "Cyber Judge";
export const GAME_DESCRIPTION = "Navigate cyber law cases and judicial decisions";
export const GAME_PATH = "/game/cyber-judge";

export const PRE_ASSESSMENT_QUESTIONS: AssessmentQuestion[] = [
  {
    id: "q1",
    question: "What is the primary purpose of cybersecurity law?",
    options: [
      { value: "a", label: "Protect digital information and systems", isCorrect: true },
      { value: "b", label: "Increase government surveillance", isCorrect: false },
      { value: "c", label: "Limit internet access", isCorrect: false },
      { value: "d", label: "Control social media", isCorrect: false },
    ],
  },
  {
    id: "q2",
    question: "What is unauthorized access in cybersecurity law?",
    options: [
      { value: "a", label: "Accessing any computer system", isCorrect: false },
      { value: "b", label: "Access without proper authorization or exceeding authorized access", isCorrect: true },
      { value: "c", label: "Only physical access to servers", isCorrect: false },
      { value: "d", label: "Accessing public websites", isCorrect: false },
    ],
  },
  {
    id: "q3",
    question: "What is data breach notification?",
    options: [
      { value: "a", label: "Keeping breaches secret", isCorrect: false },
      { value: "b", label: "Informing affected individuals and authorities about security breaches", isCorrect: true },
      { value: "c", label: "Only reporting to internal staff", isCorrect: false },
      { value: "d", label: "Ignoring small breaches", isCorrect: false },
    ],
  },
  {
    id: "q4",
    question: "What does GDPR stand for?",
    options: [
      { value: "a", label: "General Data Protection Regulation", isCorrect: true },
      { value: "b", label: "Global Digital Privacy Rules", isCorrect: false },
      { value: "c", label: "Government Data Protection Requirements", isCorrect: false },
      { value: "d", label: "General Digital Privacy Rights", isCorrect: false },
    ],
  },
  {
    id: "q5",
    question: "What is the main principle of cyber law regarding personal data?",
    options: [
      { value: "a", label: "Data can be used without consent", isCorrect: false },
      { value: "b", label: "Personal data must be protected and used with consent", isCorrect: true },
      { value: "c", label: "Data privacy is not important", isCorrect: false },
      { value: "d", label: "Only financial data needs protection", isCorrect: false },
    ],
  },
];

export const POST_ASSESSMENT_QUESTIONS: AssessmentQuestion[] = [
  {
    id: "q1",
    question: "In cybersecurity law, what constitutes unauthorized access?",
    options: [
      { value: "a", label: "Access without proper authorization or exceeding authorized access", isCorrect: true },
      { value: "b", label: "Any access to a computer system", isCorrect: false },
      { value: "c", label: "Only physical access to servers", isCorrect: false },
      { value: "d", label: "Accessing public websites", isCorrect: false },
    ],
  },
  {
    id: "q2",
    question: "What is the legal consequence of unauthorized data access?",
    options: [
      { value: "a", label: "No consequences", isCorrect: false },
      { value: "b", label: "Civil and criminal penalties including fines and imprisonment", isCorrect: true },
      { value: "c", label: "Only a warning", isCorrect: false },
      { value: "d", label: "Only for large companies", isCorrect: false },
    ],
  },
  {
    id: "q3",
    question: "What is the purpose of data breach notification laws?",
    options: [
      { value: "a", label: "To hide security incidents", isCorrect: false },
      { value: "b", label: "To ensure transparency and allow individuals to protect themselves", isCorrect: true },
      { value: "c", label: "To protect companies from lawsuits", isCorrect: false },
      { value: "d", label: "To avoid public awareness", isCorrect: false },
    ],
  },
  {
    id: "q4",
    question: "What rights do individuals have under data protection laws?",
    options: [
      { value: "a", label: "No rights", isCorrect: false },
      { value: "b", label: "Right to access, correct, and delete personal data", isCorrect: true },
      { value: "c", label: "Only right to access", isCorrect: false },
      { value: "d", label: "Only for EU citizens", isCorrect: false },
    ],
  },
  {
    id: "q5",
    question: "What is the principle of data minimization?",
    options: [
      { value: "a", label: "Collect as much data as possible", isCorrect: false },
      { value: "b", label: "Collect only necessary data for specific purposes", isCorrect: true },
      { value: "c", label: "Store data indefinitely", isCorrect: false },
      { value: "d", label: "Share data with everyone", isCorrect: false },
    ],
  },
];

export const SAMPLE_CASES: LegalCase[] = [
  {
    id: "case1",
    title: "Unauthorized Data Access",
    description: "A former employee accessed company databases after termination, claiming they needed personal files. The company alleges unauthorized access and data theft.",
    prosecution: "The defendant knowingly accessed restricted systems without authorization. Security logs show deliberate circumvention of access controls. This violates data protection laws.",
    defense: "My client only accessed files containing their personal documents. No company data was stolen. The access was necessary to retrieve personal property.",
    correctVerdict: "guilty",
    reasoning: "Unauthorized access to company systems after termination violates cybersecurity laws, regardless of the purpose.",
  },
];

