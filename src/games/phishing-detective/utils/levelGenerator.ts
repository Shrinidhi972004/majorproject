import { GameLevel, PhishingEmail } from "../types";
import { generateEmailsForLevel, getLevelConfiguration } from "./phishingDataLoader";

// Generate diverse phishing emails for different levels using JSON data
const generatePhishingEmails = (level: number, difficulty: "easy" | "medium" | "hard" | "expert"): PhishingEmail[] => {
  // Use the JSON data loader to generate emails
  const usedPhishingIds = new Set<string>();
  const usedLegitimateIds = new Set<string>();
  
  return generateEmailsForLevel(level, usedPhishingIds, usedLegitimateIds);
};

// Legacy functions kept for backward compatibility but now use JSON data
const generatePhishingEmail = (id: number, difficulty: string, level: number): PhishingEmail => {
  // This function is now deprecated - use generateEmailsForLevel instead
  // Keeping for backward compatibility
  const config = getLevelConfiguration(level);
  const emails = generateEmailsForLevel(level);
  return emails.find(e => e.isPhishing) || emails[0];
};

const generateLegitimateEmail = (id: number, difficulty: string, level: number): PhishingEmail => {
  // This function is now deprecated - use generateEmailsForLevel instead
  // Keeping for backward compatibility
  const config = getLevelConfiguration(level);
  const emails = generateEmailsForLevel(level);
  return emails.find(e => !e.isPhishing) || emails[0];
};

const getFakeDomain = (difficulty: string): string => {
  const easy = ["paypa1", "arnazon", "rnicrosoft"];
  const medium = ["paypal-security", "amazon-support", "microsoft-verify"];
  const hard = ["paypal-security-team", "amazon-account-services", "microsoft-account-security"];
  const expert = ["paypal-security-verification", "amazon-account-verification-team", "microsoft-account-security-team"];

  const domains = { easy, medium, hard, expert };
  const domainList = domains[difficulty as keyof typeof domains] || easy;
  return domainList[Math.floor(Math.random() * domainList.length)];
};

const getPhishingSubject = (difficulty: string): string => {
  const easy = [
    "URGENT: Verify Your Account Now!!!",
    "Account Suspended - Action Required",
    "Security Alert: Unusual Activity Detected",
  ];
  const medium = [
    "Important: Account Verification Required",
    "Security Notice: Please Verify Your Account",
    "Action Required: Account Security Update",
  ];
  const hard = [
    "Account Review Required - Please Respond",
    "Security Update: Verification Needed",
    "Important Account Information",
  ];
  const expert = [
    "Your Account Needs Attention",
    "Account Maintenance Required",
    "Please Review Your Account Settings",
  ];

  const subjects = { easy, medium, hard, expert };
  const subjectList = subjects[difficulty as keyof typeof subjects] || easy;
  return subjectList[Math.floor(Math.random() * subjectList.length)];
};

const getPhishingBody = (difficulty: string, level: number): string => {
  const urgency = level > 30 ? "immediately" : level > 15 ? "as soon as possible" : "now";
  
  if (difficulty === "easy") {
    return `Dear Customer,

We have detected unusual activity on your account. For your security, please verify your account ${urgency} by clicking the link below:

[Verify Account]

If you do not verify within 24 hours, your account will be suspended.

Thank you,
Security Team`;
  } else if (difficulty === "medium") {
    return `Hello,

Our security system has flagged some unusual activity associated with your account. To ensure the security of your account, we need you to verify your identity.

Please click here to verify: [Verification Link]

This is a mandatory security check. Failure to verify may result in account restrictions.

Best regards,
Account Security Team`;
  } else if (difficulty === "hard") {
    return `Dear Valued Customer,

We are writing to inform you that our automated security systems have detected some activity on your account that requires your attention. To maintain the security and integrity of your account, we kindly request that you complete a brief verification process.

Please follow this link to complete the verification: [Secure Verification Portal]

We appreciate your prompt attention to this matter.

Sincerely,
Customer Security Department`;
  } else {
    return `Good day,

We hope this message finds you well. Our continuous monitoring systems have identified some patterns in your account activity that we would like to confirm with you. This is a routine security measure designed to protect your account.

To proceed, please access your account through the following secure portal: [Account Verification Center]

We appreciate your cooperation in maintaining account security.

Warm regards,
Account Management Team`;
  }
};

const getPhishingIndicators = (difficulty: string): string[] => {
  const easy = [
    "Suspicious domain name",
    "Urgent language creating pressure",
    "Generic greeting",
    "Threat of account suspension",
  ];
  const medium = [
    "Slightly misspelled domain",
    "Urgent but less aggressive language",
    "Professional but suspicious tone",
    "Request for immediate action",
  ];
  const hard = [
    "Sophisticated domain spoofing",
    "Subtle urgency indicators",
    "Well-crafted but suspicious content",
    "Professional appearance with hidden red flags",
  ];
  const expert = [
    "Highly sophisticated spoofing",
    "Minimal urgency indicators",
    "Very professional appearance",
    "Subtle inconsistencies in content",
  ];

  const indicators = { easy, medium, hard, expert };
  return indicators[difficulty as keyof typeof indicators] || easy;
};

const getLegitimateSubject = (): string => {
  const subjects = [
    "Your Order Confirmation",
    "Account Statement Available",
    "Security Update: New Login Detected",
    "Your Subscription Renewal",
    "Password Reset Request",
  ];
  return subjects[Math.floor(Math.random() * subjects.length)];
};

const getLegitimateBody = (): string => {
  return `Hello,

This is an automated message from our system. Your recent activity has been processed successfully.

If you did not initiate this action, please contact our support team immediately.

Thank you for your business.

Best regards,
Customer Service Team`;
};

// Generate 50 levels
export const generateLevels = (completedLevels: number[] = []): GameLevel[] => {
  const levels: GameLevel[] = [];
  
  for (let i = 1; i <= 50; i++) {
    let difficulty: "easy" | "medium" | "hard" | "expert";
    
    if (i <= 10) difficulty = "easy";
    else if (i <= 25) difficulty = "medium";
    else if (i <= 40) difficulty = "hard";
    else difficulty = "expert";

    // Level is unlocked if it's level 1, or if the previous level is completed
    const isUnlocked = i === 1 || completedLevels.includes(i - 1);

    const level: GameLevel = {
      id: i,
      levelNumber: i,
      title: `Level ${i}: ${difficulty.charAt(0).toUpperCase() + difficulty.slice(1)} Challenge`,
      description: `Test your phishing detection skills with ${difficulty} difficulty scenarios.`,
      difficulty,
      emails: generatePhishingEmails(i, difficulty),
      requiredScore: Math.floor(60 + (i * 0.8)), // Progressive difficulty
      xpReward: 50 + (i * 10),
      unlocked: isUnlocked,
    };

    levels.push(level);
  }

  return levels;
};

