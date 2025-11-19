import phishingData from '../data/phishingData.json';
import { PhishingEmail } from '../types';

interface PhishingTemplate {
  id: string;
  category: string;
  difficulty: string;
  type?: string;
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
  indicators: string[];
  severity?: string;
}

interface LegitimateTemplate {
  id: string;
  category: string;
  from?: string;
  subject?: string;
  body?: string;
  url?: string;
  title?: string;
  description?: string;
  indicators: string[];
}

interface PhishingDataFile {
  phishingTemplates: PhishingTemplate[];
  legitimateTemplates: LegitimateTemplate[];
  levelConfigurations: unknown[];
}

export function loadPhishingTemplates(
  difficulty: "easy" | "medium" | "hard" | "expert",
  category?: "email" | "website" | "social-engineering" | "attachment"
): PhishingTemplate[] {
  const data = phishingData as PhishingDataFile;
  let templates = data.phishingTemplates.filter(
    (template: PhishingTemplate) => template.difficulty === difficulty
  );
  
  if (category) {
    templates = templates.filter((template: PhishingTemplate) => template.category === category);
  }
  
  return templates;
}

export function loadLegitimateTemplates(): LegitimateTemplate[] {
  const data = phishingData as PhishingDataFile;
  return data.legitimateTemplates;
}

export function getPhishingTemplateById(id: string): PhishingTemplate | undefined {
  const data = phishingData as PhishingDataFile;
  return data.phishingTemplates.find((t: PhishingTemplate) => t.id === id);
}

export function getRandomPhishingTemplate(
  difficulty: "easy" | "medium" | "hard" | "expert",
  usedIds: Set<string> = new Set(),
  category?: "email" | "website" | "social-engineering" | "attachment"
): PhishingTemplate | null {
  const templates = loadPhishingTemplates(difficulty, category).filter(
    (t: PhishingTemplate) => !usedIds.has(t.id)
  );
  
  if (templates.length === 0) return null;
  
  const randomIndex = Math.floor(Math.random() * templates.length);
  return templates[randomIndex];
}

export function getRandomLegitimateTemplate(usedIds: Set<string> = new Set()): LegitimateTemplate | null {
  const data = phishingData as PhishingDataFile;
  const templates = data.legitimateTemplates.filter(
    (t: LegitimateTemplate) => !usedIds.has(t.id)
  );
  
  if (templates.length === 0) return null;
  
  const randomIndex = Math.floor(Math.random() * templates.length);
  return templates[randomIndex];
}

export function convertToPhishingEmail(
  template: PhishingTemplate | LegitimateTemplate,
  isPhishing: boolean
): PhishingEmail {
  const phishingTemplate = template as PhishingTemplate;
  return {
    id: template.id,
    from: template.from,
    subject: template.subject,
    body: template.body,
    url: phishingTemplate.url,
    title: phishingTemplate.title,
    description: phishingTemplate.description,
    scenario: phishingTemplate.scenario,
    script: phishingTemplate.script,
    filename: phishingTemplate.filename,
    screenshot: phishingTemplate.screenshot,
    isPhishing,
    indicators: isPhishing ? phishingTemplate.indicators || [] : [],
    difficulty: phishingTemplate.difficulty || "easy",
    category: template.category as "email" | "website" | "social-engineering" | "attachment",
    type: phishingTemplate.type,
    severity: isPhishing ? phishingTemplate.severity || "medium" : undefined,
  };
}

export function getLevelConfiguration(levelNumber: number) {
  const data = phishingData as PhishingDataFile;
  const configs = data.levelConfigurations as Record<string, unknown>;
  
  if (levelNumber <= 5) return configs["1-5"];
  if (levelNumber <= 10) return configs["6-10"];
  if (levelNumber <= 15) return configs["11-15"];
  if (levelNumber <= 20) return configs["16-20"];
  if (levelNumber <= 25) return configs["21-25"];
  if (levelNumber <= 30) return configs["26-30"];
  if (levelNumber <= 35) return configs["31-35"];
  if (levelNumber <= 40) return configs["36-40"];
  if (levelNumber <= 45) return configs["41-45"];
  return configs["46-50"];
}

export function generateEmailsForLevel(
  levelNumber: number,
  usedPhishingIds: Set<string> = new Set(),
  usedLegitimateIds: Set<string> = new Set()
): PhishingEmail[] {
  const config = getLevelConfiguration(levelNumber);
  const items: PhishingEmail[] = [];
  const totalItems = config.itemsPerLevel;
  const legitimateCount = Math.floor(totalItems * config.legitimateRatio);
  const phishingCount = totalItems - legitimateCount;
  
  // Get categories for this level
  const categories = config.categories || ["email"];
  
  // Generate phishing items across all categories
  for (let i = 0; i < phishingCount; i++) {
    // Select a random category from available categories
    const category = categories[Math.floor(Math.random() * categories.length)] as "email" | "website" | "social-engineering" | "attachment";
    
    const template = getRandomPhishingTemplate(
      config.difficulty as "easy" | "medium" | "hard" | "expert",
      usedPhishingIds,
      category
    );
    
    if (template) {
      usedPhishingIds.add(template.id);
      items.push(convertToPhishingEmail(template, true));
    } else {
      // Fallback: try any category if specific category has no templates
      const fallbackTemplate = getRandomPhishingTemplate(
        config.difficulty as "easy" | "medium" | "hard" | "expert",
        usedPhishingIds
      );
      if (fallbackTemplate) {
        usedPhishingIds.add(fallbackTemplate.id);
        items.push(convertToPhishingEmail(fallbackTemplate, true));
      }
    }
  }
  
  // Generate legitimate items (mostly email, but can include website)
  for (let i = 0; i < legitimateCount; i++) {
    const template = getRandomLegitimateTemplate(usedLegitimateIds);
    
    if (template) {
      usedLegitimateIds.add(template.id);
      items.push(convertToPhishingEmail(template, false));
    }
  }
  
  // Shuffle items to randomize order
  return shuffleArray(items);
}

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

