import { adaptiveDifficultyModel, performancePredictionModel } from './index';
import type { UserPerformanceData, DifficultyPrediction } from './adaptiveDifficulty';
import type { UserPerformanceHistory, PerformancePrediction } from './performancePrediction';

/**
 * Assessment Analyzer
 * Analyzes pre/post assessment scores to recommend appropriate levels
 */

interface AssessmentScores {
  preAssessmentScore: number;
  postAssessmentScore: number;
  questionsAnswered: number;
  totalQuestions: number;
}

interface LevelRecommendation {
  recommendedLevel: number;
  difficulty: 'easy' | 'medium' | 'hard' | 'expert';
  confidence: number;
  reason: string;
  predictedScore: number;
  successProbability: number;
}

/**
 * Analyze assessment and recommend starting level
 */
export async function analyzeAssessmentAndRecommendLevel(
  assessment: AssessmentScores,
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
  recentScores: number[] = []
): Promise<LevelRecommendation> {
  try {
    // Calculate improvement
    const improvement = assessment.postAssessmentScore - assessment.preAssessmentScore;
    const improvementRate = assessment.preAssessmentScore > 0
      ? (improvement / assessment.preAssessmentScore) * 100
      : 0;

    // Prepare data for adaptive difficulty model
    const userPerformanceData: UserPerformanceData = {
      averageScore: userStats.average_score || assessment.preAssessmentScore,
      gamesPlayed: userStats.games_played || 0,
      level: gameProgress?.level || 1,
      recentScores: recentScores.length > 0 ? recentScores : [assessment.preAssessmentScore],
      timeSpent: 60, // Default estimate
      attemptsPerLevel: gameProgress?.times_played || 1,
    };

    // Get difficulty prediction
    const difficultyPrediction = await adaptiveDifficultyModel.predictDifficulty(userPerformanceData);

    // Determine recommended level based on assessment scores
    let recommendedLevel = 1;
    let reason = '';

    if (assessment.preAssessmentScore < 40) {
      recommendedLevel = 1;
      reason = 'Start with basics - your pre-assessment shows you need foundational knowledge';
    } else if (assessment.preAssessmentScore < 60) {
      recommendedLevel = Math.max(1, Math.min(10, Math.floor(assessment.preAssessmentScore / 6)));
      reason = 'Begin with easier levels to build confidence';
    } else if (assessment.preAssessmentScore < 80) {
      recommendedLevel = Math.max(5, Math.min(25, Math.floor(assessment.preAssessmentScore / 3)));
      reason = 'You have good foundational knowledge - start at intermediate levels';
    } else {
      recommendedLevel = Math.max(15, Math.min(40, Math.floor(assessment.preAssessmentScore / 2.5)));
      reason = 'Excellent pre-assessment score - you can handle advanced challenges';
    }

    // Adjust based on post-assessment improvement
    if (improvement > 10) {
      recommendedLevel = Math.min(50, recommendedLevel + 2);
      reason += ' Your post-assessment shows significant improvement!';
    } else if (improvement < -10) {
      recommendedLevel = Math.max(1, recommendedLevel - 2);
      reason += ' Consider reviewing basics before advancing.';
    }

    // Use difficulty prediction to refine recommendation
    const difficultyLevelMap = {
      easy: { min: 1, max: 10 },
      medium: { min: 6, max: 25 },
      hard: { min: 16, max: 40 },
      expert: { min: 31, max: 50 }
    };

    const difficultyRange = difficultyLevelMap[difficultyPrediction.recommendedDifficulty];
    recommendedLevel = Math.max(
      difficultyRange.min,
      Math.min(difficultyRange.max, recommendedLevel)
    );

    // Determine difficulty based on recommended level (not just from prediction)
    let finalDifficulty: 'easy' | 'medium' | 'hard' | 'expert' = 'medium';
    if (recommendedLevel <= 10) {
      finalDifficulty = 'easy';
    } else if (recommendedLevel <= 25) {
      finalDifficulty = 'medium';
    } else if (recommendedLevel <= 40) {
      finalDifficulty = 'hard';
    } else {
      finalDifficulty = 'expert';
    }

    // Get performance prediction for recommended level
    const performanceHistory: UserPerformanceHistory = {
      recentScores: recentScores.length > 0 ? recentScores : [assessment.preAssessmentScore],
      averageScore: userStats.average_score || assessment.preAssessmentScore,
      level: gameProgress?.level || 1,
      gamesPlayed: userStats.games_played || 0,
      timePerLevel: [60], // Default
      improvementRate: improvementRate
    };

    const performancePrediction = await performancePredictionModel.predictPerformance(
      performanceHistory,
      recommendedLevel
    );

    // Calculate confidence based on how well the predictions align
    const levelConfidence = Math.min(1, 0.5 + (assessment.preAssessmentScore / 200));
    const predictionConfidence = (difficultyPrediction.confidence + performancePrediction.confidence) / 2;
    const finalConfidence = (levelConfidence + predictionConfidence) / 2;

    // Final recommendation
    return {
      recommendedLevel: performancePrediction.recommendedLevel || recommendedLevel,
      difficulty: finalDifficulty,
      confidence: finalConfidence,
      reason: reason || `Recommended based on your ${finalDifficulty} skill level`,
      predictedScore: performancePrediction.predictedScore,
      successProbability: performancePrediction.successProbability
    };
  } catch (error) {
    console.error('Error analyzing assessment:', error);
    
    // Fallback recommendation
    let recommendedLevel = 1;
    if (assessment.preAssessmentScore >= 80) recommendedLevel = 20;
    else if (assessment.preAssessmentScore >= 60) recommendedLevel = 10;
    else if (assessment.preAssessmentScore >= 40) recommendedLevel = 5;

    return {
      recommendedLevel,
      difficulty: 'medium',
      confidence: 0.6,
      reason: 'Recommended based on your assessment score',
      predictedScore: assessment.preAssessmentScore,
      successProbability: assessment.preAssessmentScore / 100
    };
  }
}

