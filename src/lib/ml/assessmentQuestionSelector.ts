import type { AssessmentQuestion } from '@/games/phishing-detective/types';

export interface QuestionPool {
  questions: AssessmentQuestion[];
  difficulty: 'easy' | 'medium' | 'hard';
  category: string;
}

export interface UserProfile {
  total_xp: number;
  level: number;
  games_played: number;
  average_score: number;
  previousAssessmentScore?: number;
}

/**
 * ML-based question selector for pre-assessments
 * Selects questions randomly based on user profile and difficulty prediction
 */
export class AssessmentQuestionSelector {
  /**
   * Select questions for pre-assessment based on user profile
   */
  selectQuestions(
    questionPool: AssessmentQuestion[],
    userProfile: UserProfile,
    targetCount: number = 5
  ): AssessmentQuestion[] {
    // Determine difficulty level based on user profile
    const difficulty = this.predictDifficulty(userProfile);
    
    // Categorize questions by difficulty (if tagged) or estimate difficulty
    const categorizedQuestions = this.categorizeQuestions(questionPool);
    
    // Select questions based on predicted difficulty
    const selectedQuestions = this.selectByDifficulty(
      categorizedQuestions,
      difficulty,
      targetCount,
      userProfile
    );
    
    // Shuffle to randomize order
    return this.shuffleArray(selectedQuestions);
  }

  /**
   * Predict appropriate difficulty level for user
   */
  private predictDifficulty(userProfile: UserProfile): 'easy' | 'medium' | 'hard' {
    // Use ML-like logic based on user stats
    const score = this.calculateUserScore(userProfile);
    
    if (score < 30) {
      return 'easy';
    } else if (score < 70) {
      return 'medium';
    } else {
      return 'hard';
    }
  }

  /**
   * Calculate user skill score (0-100)
   */
  private calculateUserScore(userProfile: UserProfile): number {
    let score = 0;
    
    // XP contribution (0-30 points)
    score += Math.min(30, (userProfile.total_xp / 5000) * 30);
    
    // Level contribution (0-25 points)
    score += Math.min(25, (userProfile.level / 10) * 25);
    
    // Average score contribution (0-30 points)
    score += (userProfile.average_score / 100) * 30;
    
    // Games played contribution (0-15 points)
    score += Math.min(15, (userProfile.games_played / 20) * 15);
    
    return Math.min(100, score);
  }

  /**
   * Categorize questions by estimated difficulty
   */
  private categorizeQuestions(
    questions: AssessmentQuestion[]
  ): Map<'easy' | 'medium' | 'hard', AssessmentQuestion[]> {
    const categorized = new Map<'easy' | 'medium' | 'hard', AssessmentQuestion[]>();
    categorized.set('easy', []);
    categorized.set('medium', []);
    categorized.set('hard', []);

    questions.forEach(question => {
      const difficulty = this.estimateQuestionDifficulty(question);
      const category = categorized.get(difficulty) || [];
      category.push(question);
      categorized.set(difficulty, category);
    });

    return categorized;
  }

  /**
   * Estimate question difficulty based on content
   */
  private estimateQuestionDifficulty(question: AssessmentQuestion): 'easy' | 'medium' | 'hard' {
    const questionText = question.question.toLowerCase();
    const optionsText = question.options.map(opt => opt.label.toLowerCase()).join(' ');
    const allText = questionText + ' ' + optionsText;
    
    // Easy indicators: basic concepts, simple language
    const easyKeywords = ['what is', 'most common', 'should you do', 'basic', 'simple'];
    const easyCount = easyKeywords.filter(kw => allText.includes(kw)).length;
    
    // Hard indicators: advanced concepts, technical terms
    const hardKeywords = ['advanced', 'complex', 'technical', 'sophisticated', 'multi-step', 'analyze'];
    const hardCount = hardKeywords.filter(kw => allText.includes(kw)).length;
    
    // Check question length and complexity
    const isLong = question.question.length > 100;
    const hasManyOptions = question.options.length > 4;
    
    if (hardCount > 0 || (isLong && hasManyOptions)) {
      return 'hard';
    } else if (easyCount > 0 && !isLong) {
      return 'easy';
    } else {
      return 'medium';
    }
  }

  /**
   * Select questions based on difficulty with some randomization
   */
  private selectByDifficulty(
    categorized: Map<'easy' | 'medium' | 'hard', AssessmentQuestion[]>,
    targetDifficulty: 'easy' | 'medium' | 'hard',
    targetCount: number,
    userProfile: UserProfile
  ): AssessmentQuestion[] {
    const selected: AssessmentQuestion[] = [];
    
    // Determine distribution based on target difficulty
    let easyCount = 0;
    let mediumCount = 0;
    let hardCount = 0;
    
    if (targetDifficulty === 'easy') {
      easyCount = Math.ceil(targetCount * 0.6);
      mediumCount = Math.floor(targetCount * 0.4);
    } else if (targetDifficulty === 'medium') {
      easyCount = Math.floor(targetCount * 0.2);
      mediumCount = Math.ceil(targetCount * 0.6);
      hardCount = Math.floor(targetCount * 0.2);
    } else {
      mediumCount = Math.floor(targetCount * 0.3);
      hardCount = Math.ceil(targetCount * 0.7);
    }
    
    // Add some randomness - adjust distribution slightly
    const randomFactor = Math.random() * 0.2 - 0.1; // -0.1 to 0.1
    easyCount = Math.max(0, Math.floor(easyCount * (1 + randomFactor)));
    mediumCount = Math.max(0, Math.floor(mediumCount * (1 + randomFactor)));
    hardCount = Math.max(0, targetCount - easyCount - mediumCount);
    
    // Select questions from each category
    const easyQuestions = this.shuffleArray(categorized.get('easy') || []);
    const mediumQuestions = this.shuffleArray(categorized.get('medium') || []);
    const hardQuestions = this.shuffleArray(categorized.get('hard') || []);
    
    selected.push(...easyQuestions.slice(0, easyCount));
    selected.push(...mediumQuestions.slice(0, mediumCount));
    selected.push(...hardQuestions.slice(0, hardCount));
    
    // If we don't have enough, fill from other categories
    while (selected.length < targetCount) {
      if (easyQuestions.length > easyCount) {
        selected.push(easyQuestions[easyCount++]);
      } else if (mediumQuestions.length > mediumCount) {
        selected.push(mediumQuestions[mediumCount++]);
      } else if (hardQuestions.length > hardCount) {
        selected.push(hardQuestions[hardCount++]);
      } else {
        break; // No more questions available
      }
    }
    
    return selected.slice(0, targetCount);
  }

  /**
   * Shuffle array using Fisher-Yates algorithm
   */
  private shuffleArray<T>(array: T[]): T[] {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }
}

export const assessmentQuestionSelector = new AssessmentQuestionSelector();

