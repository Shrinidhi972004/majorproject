/**
 * Game Integration Utilities for ML
 * Helper functions to integrate ML into games
 */

import { adaptiveDifficultyModel } from './adaptiveDifficulty';
import type { UserPerformanceData, DifficultyPrediction } from './adaptiveDifficulty';

/**
 * Get difficulty recommendation for a game session
 */
export async function getGameDifficulty(
  userStats: {
    total_xp: number;
    level: number;
    games_played: number;
    average_score: number;
  },
  gameProgress: {
    level: number;
    xp: number;
    highest_score: number;
    times_played: number;
  } | null,
  recentScores: number[],
  timeSpent: number = 0
): Promise<DifficultyPrediction> {
  const userPerformanceData: UserPerformanceData = {
    averageScore: userStats.average_score,
    gamesPlayed: userStats.games_played,
    level: gameProgress?.level || 1,
    recentScores: recentScores.length > 0 ? recentScores : [userStats.average_score],
    timeSpent,
    attemptsPerLevel: gameProgress?.times_played || 1,
  };

  return await adaptiveDifficultyModel.predictDifficulty(userPerformanceData);
}

/**
 * Adjust level difficulty based on ML prediction
 */
export function adjustLevelDifficulty(
  baseLevel: number,
  prediction: DifficultyPrediction
): {
  adjustedLevel: number;
  difficulty: 'easy' | 'medium' | 'hard' | 'expert';
  requiredScore: number;
} {
  const difficultyMultipliers = {
    easy: 0.8,
    medium: 1.0,
    hard: 1.2,
    expert: 1.5,
  };

  const multiplier = difficultyMultipliers[prediction.recommendedDifficulty];
  const adjustedLevel = Math.max(1, Math.min(50, Math.round(baseLevel * multiplier)));

  // Adjust required score based on difficulty
  const baseRequiredScore = 60 + (adjustedLevel * 0.8);
  const requiredScore = Math.round(baseRequiredScore * (1 / multiplier));

  return {
    adjustedLevel,
    difficulty: prediction.recommendedDifficulty,
    requiredScore: Math.max(50, Math.min(100, requiredScore)),
  };
}

/**
 * Calculate XP reward based on difficulty and performance
 */
export function calculateXPReward(
  baseXP: number,
  difficulty: 'easy' | 'medium' | 'hard' | 'expert',
  score: number
): number {
  const difficultyMultipliers = {
    easy: 0.8,
    medium: 1.0,
    hard: 1.3,
    expert: 1.6,
  };

  const scoreMultiplier = score / 100;
  const difficultyMultiplier = difficultyMultipliers[difficulty];

  return Math.round(baseXP * difficultyMultiplier * scoreMultiplier);
}

