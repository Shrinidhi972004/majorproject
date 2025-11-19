import casesData from '../data/cases.json';
import { LegalCase } from '../types';

interface CasesData {
  cases: LegalCase[];
}

const typedCasesData = casesData as CasesData;

export function loadCases(): LegalCase[] {
  return typedCasesData.cases;
}

export function getCaseById(id: string): LegalCase | undefined {
  return typedCasesData.cases.find((c) => c.id === id);
}

export function getRandomCase(excludingIds: string[] = []): LegalCase | null {
  const availableCases = typedCasesData.cases.filter(
    (c) => !excludingIds.includes(c.id)
  );
  
  if (availableCases.length === 0) return null;
  
  const randomIndex = Math.floor(Math.random() * availableCases.length);
  return availableCases[randomIndex];
}

