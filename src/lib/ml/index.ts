/**
 * ML Services Index
 * Centralized export for all ML functionality
 */

// Import models for internal use
import { adaptiveDifficultyModel } from './adaptiveDifficulty';
import { recommendationModel } from './recommendations';
import { phishingDetectionModel } from './phishingDetection';
import { performancePredictionModel } from './performancePrediction';

// Re-export models and types
export { adaptiveDifficultyModel } from './adaptiveDifficulty';
export type { UserPerformanceData, DifficultyPrediction } from './adaptiveDifficulty';

export { recommendationModel } from './recommendations';
export type { UserBehaviorData, Recommendation } from './recommendations';

export { phishingDetectionModel } from './phishingDetection';
export type { EmailFeatures, PhishingPrediction } from './phishingDetection';

export { performancePredictionModel } from './performancePrediction';
export type { UserPerformanceHistory, PerformancePrediction } from './performancePrediction';

export { modelTrainingService } from './modelTraining';
export type { TrainingData, TrainingResult } from './modelTraining';

export { assessmentQuestionSelector } from './assessmentQuestionSelector';
export type { QuestionPool, UserProfile } from './assessmentQuestionSelector';

/**
 * Initialize all ML models
 */
export async function initializeMLModels(): Promise<void> {
  try {
    console.log('🤖 Initializing ML models...');
    
    await Promise.all([
      adaptiveDifficultyModel.initialize(),
      recommendationModel.initialize(),
      phishingDetectionModel.initialize(),
      performancePredictionModel.initialize()
    ]);
    
    console.log('✅ All ML models initialized successfully');
  } catch (error) {
    console.error('❌ Error initializing ML models:', error);
    throw error;
  }
}

/**
 * Get status of all ML models
 */
export function getMLModelsStatus() {
  return {
    adaptiveDifficulty: adaptiveDifficultyModel.getModelInfo(),
    recommendations: recommendationModel.getModelInfo(),
    phishingDetection: phishingDetectionModel.getModelInfo(),
    performancePrediction: performancePredictionModel.getModelInfo()
  };
}

