import { AssessmentQuestion, PhishingEmail } from "../types";

export const GAME_NAME = "Phishing Detective";
export const GAME_DESCRIPTION = "Learn to identify and avoid phishing attacks through interactive scenarios";
export const GAME_PATH = "/game/phishing-detective";

// Expanded question pool for ML-based random selection
export const PRE_ASSESSMENT_QUESTION_POOL: AssessmentQuestion[] = [
  // Easy questions
  {
    id: "q1",
    question: "What is the most common indicator of a phishing email?",
    options: [
      { value: "a", label: "Suspicious sender email address", isCorrect: true },
      { value: "b", label: "Perfect grammar and spelling", isCorrect: false },
      { value: "c", label: "Company logo present", isCorrect: false },
      { value: "d", label: "Professional formatting", isCorrect: false },
    ],
  },
  {
    id: "q2",
    question: "Which of the following is a red flag in a suspicious email?",
    options: [
      { value: "a", label: "Personalized greeting with your name", isCorrect: false },
      { value: "b", label: "Urgent request for immediate action", isCorrect: true },
      { value: "c", label: "Professional email signature", isCorrect: false },
      { value: "d", label: "Links to official company website", isCorrect: false },
    ],
  },
  {
    id: "q3",
    question: "What should you do if you receive a suspicious email?",
    options: [
      { value: "a", label: "Click on all links to verify", isCorrect: false },
      { value: "b", label: "Reply to confirm if it's legitimate", isCorrect: false },
      { value: "c", label: "Delete it and report it as spam", isCorrect: true },
      { value: "d", label: "Forward it to all your contacts", isCorrect: false },
    ],
  },
  {
    id: "q4",
    question: "What does 'phishing' mean?",
    options: [
      { value: "a", label: "A legitimate email from a company", isCorrect: false },
      { value: "b", label: "A fraudulent attempt to steal personal information", isCorrect: true },
      { value: "c", label: "A type of computer virus", isCorrect: false },
      { value: "d", label: "A secure way to send emails", isCorrect: false },
    ],
  },
  {
    id: "q5",
    question: "Which email address looks suspicious?",
    options: [
      { value: "a", label: "support@paypal.com", isCorrect: false },
      { value: "b", label: "support@paypa1-security.com", isCorrect: true },
      { value: "c", label: "help@microsoft.com", isCorrect: false },
      { value: "d", label: "info@amazon.com", isCorrect: false },
    ],
  },
  // Medium questions
  {
    id: "q6",
    question: "How can you verify if an email is from a legitimate source?",
    options: [
      { value: "a", label: "Check the sender's email address carefully", isCorrect: true },
      { value: "b", label: "Trust the email if it has a company logo", isCorrect: false },
      { value: "c", label: "Click on links to see where they lead", isCorrect: false },
      { value: "d", label: "Reply to the email to verify", isCorrect: false },
    ],
  },
  {
    id: "q7",
    question: "What is a common tactic used in phishing emails?",
    options: [
      { value: "a", label: "Using official company branding", isCorrect: false },
      { value: "b", label: "Creating a sense of urgency or fear", isCorrect: true },
      { value: "c", label: "Including contact information", isCorrect: false },
      { value: "d", label: "Using proper grammar", isCorrect: false },
    ],
  },
  {
    id: "q8",
    question: "What should you check before clicking a link in an email?",
    options: [
      { value: "a", label: "The email's subject line", isCorrect: false },
      { value: "b", label: "Hover over the link to see the actual URL", isCorrect: true },
      { value: "c", label: "The email's formatting", isCorrect: false },
      { value: "d", label: "The number of recipients", isCorrect: false },
    ],
  },
  {
    id: "q9",
    question: "Which of these is NOT a sign of a phishing email?",
    options: [
      { value: "a", label: "Generic greeting like 'Dear Customer'", isCorrect: false },
      { value: "b", label: "Request for personal information", isCorrect: false },
      { value: "c", label: "Official company email domain", isCorrect: true },
      { value: "d", label: "Spelling and grammar errors", isCorrect: false },
    ],
  },
  {
    id: "q10",
    question: "What is spear phishing?",
    options: [
      { value: "a", label: "A targeted attack on a specific individual or organization", isCorrect: true },
      { value: "b", label: "A type of email encryption", isCorrect: false },
      { value: "c", label: "A legitimate marketing email", isCorrect: false },
      { value: "d", label: "A spam filter", isCorrect: false },
    ],
  },
  // Hard questions
  {
    id: "q11",
    question: "What is the difference between phishing and vishing?",
    options: [
      { value: "a", label: "Phishing uses email, vishing uses voice calls", isCorrect: true },
      { value: "b", label: "Phishing is legal, vishing is illegal", isCorrect: false },
      { value: "c", label: "Phishing targets individuals, vishing targets companies", isCorrect: false },
      { value: "d", label: "There is no difference", isCorrect: false },
    ],
  },
  {
    id: "q12",
    question: "How can you identify a sophisticated phishing email that uses legitimate-looking branding?",
    options: [
      { value: "a", label: "Check the email headers and SPF/DKIM records", isCorrect: true },
      { value: "b", label: "Trust it if it looks professional", isCorrect: false },
      { value: "c", label: "Click the links to verify", isCorrect: false },
      { value: "d", label: "Check if it has a logo", isCorrect: false },
    ],
  },
  {
    id: "q13",
    question: "What is a whaling attack?",
    options: [
      { value: "a", label: "A phishing attack targeting high-profile executives", isCorrect: true },
      { value: "b", label: "A type of malware", isCorrect: false },
      { value: "c", label: "A security protocol", isCorrect: false },
      { value: "d", label: "An email encryption method", isCorrect: false },
    ],
  },
  {
    id: "q14",
    question: "Which technique do advanced phishers use to bypass email filters?",
    options: [
      { value: "a", label: "Using image-based emails instead of text", isCorrect: true },
      { value: "b", label: "Using proper grammar", isCorrect: false },
      { value: "c", label: "Including contact information", isCorrect: false },
      { value: "d", label: "Using company logos", isCorrect: false },
    ],
  },
  {
    id: "q15",
    question: "What should you do if you accidentally clicked a phishing link?",
    options: [
      { value: "a", label: "Ignore it and continue using your device", isCorrect: false },
      { value: "b", label: "Immediately disconnect from internet, scan for malware, and change passwords", isCorrect: true },
      { value: "c", label: "Reply to the email asking for help", isCorrect: false },
      { value: "d", label: "Share the link with friends to warn them", isCorrect: false },
    ],
  },
];

// Keep the old constant for backward compatibility (will be selected randomly)
export const PRE_ASSESSMENT_QUESTIONS: AssessmentQuestion[] = PRE_ASSESSMENT_QUESTION_POOL.slice(0, 3);

export const POST_ASSESSMENT_QUESTIONS: AssessmentQuestion[] = [
  {
    id: "q1",
    question: "Which of the following is a red flag in a phishing email?",
    options: [
      { value: "a", label: "Urgent call to action", isCorrect: true },
      { value: "b", label: "Proper company branding", isCorrect: false },
      { value: "c", label: "Clear sender information", isCorrect: false },
      { value: "d", label: "Professional tone", isCorrect: false },
    ],
  },
  {
    id: "q2",
    question: "How can you verify if an email is from a legitimate source?",
    options: [
      { value: "a", label: "Check the sender's email address carefully", isCorrect: true },
      { value: "b", label: "Trust the email if it has a company logo", isCorrect: false },
      { value: "c", label: "Click on links to see where they lead", isCorrect: false },
      { value: "d", label: "Reply to the email to verify", isCorrect: false },
    ],
  },
  {
    id: "q3",
    question: "What is the best practice when dealing with suspicious emails?",
    options: [
      { value: "a", label: "Open attachments to check their content", isCorrect: false },
      { value: "b", label: "Verify through official channels before taking action", isCorrect: true },
      { value: "c", label: "Share the email with friends for their opinion", isCorrect: false },
      { value: "d", label: "Ignore security warnings from your email client", isCorrect: false },
    ],
  },
];

// This is now deprecated - levels are generated dynamically
// Keeping for backward compatibility if needed
export const SAMPLE_PHISHING_EMAILS: PhishingEmail[] = [
  {
    id: "email1",
    from: "support@paypa1-security.com",
    subject: "Urgent: Verify Your Account Now",
    body: `Dear Valued Customer,

We have detected unusual activity on your account. For your security, please verify your account immediately by clicking the link below:

Verify My Account

If you do not verify within 24 hours, your account will be suspended.

Thank you,
PayPal Security Team`,
    isPhishing: true,
    indicators: [
      "Suspicious domain (paypa1 instead of paypal)",
      "Urgent language creating pressure",
      "Threat of account suspension",
      "Generic greeting",
    ],
    difficulty: "easy",
    category: "email",
  },
];

