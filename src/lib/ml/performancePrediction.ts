import * as tf from '@tensorflow/tfjs';

/**
 * Performance Prediction ML Model
 * Predicts user's likely performance on upcoming levels
 */

interface UserPerformanceHistory {
  recentScores: number[];
  averageScore: number;
  level: number;
  gamesPlayed: number;
  timePerLevel: number[]; // in seconds
  improvementRate: number; // percentage improvement over time
}

interface PerformancePrediction {
  predictedScore: number;
  confidence: number;
  recommendedLevel: number;
  successProbability: number;
  estimatedTime: number; // in seconds
}

class PerformancePredictionModel {
  private model: tf.LayersModel | null = null;
  private isModelLoaded = false;

  /**
   * Initialize and train the model
   */
  async initialize(): Promise<void> {
    if (this.isModelLoaded) return;

    try {
      // Create a regression model for score prediction
      this.model = tf.sequential({
        layers: [
          tf.layers.dense({
            inputShape: [6], // 6 features
            units: 24,
            activation: 'relu',
            name: 'hidden1'
          }),
          tf.layers.dropout({ rate: 0.2 }),
          tf.layers.dense({
            units: 12,
            activation: 'relu',
            name: 'hidden2'
          }),
          tf.layers.dense({
            units: 1,
            activation: 'linear',
            name: 'output'
          })
        ]
      });

      this.model.compile({
        optimizer: tf.train.adam(0.001),
        loss: 'meanSquaredError'
      });

      // Train with synthetic data
      await this.trainWithSyntheticData();

      this.isModelLoaded = true;
      console.log('✅ Performance Prediction ML Model initialized');
    } catch (error) {
      console.error('Error initializing performance prediction model:', error);
      this.isModelLoaded = false;
    }
  }

  /**
   * Train model with synthetic data
   */
  private async trainWithSyntheticData(): Promise<void> {
    if (!this.model) return;

    const trainingData: number[][] = [];
    const labels: number[] = [];

    // Generate training examples
    for (let i = 0; i < 200; i++) {
      const avgScore = Math.random() * 40 + 50; // 50-90
      const recentAvg = avgScore + (Math.random() * 20 - 10); // ±10 variation
      const level = Math.floor(Math.random() * 30) + 1;
      const gamesPlayed = Math.floor(Math.random() * 50) + 1;
      const avgTime = Math.random() * 60 + 30; // 30-90 seconds
      const improvement = Math.random() * 20 - 10; // -10% to +10%

      trainingData.push([
        avgScore / 100, // Normalize
        recentAvg / 100,
        level / 50, // Normalize
        gamesPlayed / 100, // Normalize
        avgTime / 300, // Normalize (5 min max)
        (improvement + 10) / 20, // Normalize to 0-1
      ]);

      // Predict next score (with some noise)
      const predictedScore = recentAvg + improvement + (Math.random() * 10 - 5);
      labels.push(Math.max(0, Math.min(100, predictedScore)) / 100);
    }

    const xs = tf.tensor2d(trainingData);
    const ys = tf.tensor1d(labels);

    await this.model.fit(xs, ys, {
      epochs: 50,
      batchSize: 32,
      shuffle: true,
      verbose: 0
    });

    xs.dispose();
    ys.dispose();
  }

  /**
   * Predict performance for next level
   */
  async predictPerformance(
    userHistory: UserPerformanceHistory,
    targetLevel: number
  ): Promise<PerformancePrediction> {
    if (!this.model || !this.isModelLoaded) {
      return this.ruleBasedPrediction(userHistory, targetLevel);
    }

    try {
      const recentAvg = userHistory.recentScores.length > 0
        ? userHistory.recentScores.reduce((a, b) => a + b, 0) / userHistory.recentScores.length
        : userHistory.averageScore;

      const avgTime = userHistory.timePerLevel.length > 0
        ? userHistory.timePerLevel.reduce((a, b) => a + b, 0) / userHistory.timePerLevel.length
        : 60;

      const features = [
        userHistory.averageScore / 100,
        recentAvg / 100,
        targetLevel / 50,
        userHistory.gamesPlayed / 100,
        avgTime / 300,
        (userHistory.improvementRate + 10) / 20,
      ];

      const input = tf.tensor2d([features]);
      const prediction = this.model.predict(input) as tf.Tensor;
      const predictionValue = await prediction.data();
      const predictedScore = predictionValue[0] * 100;

      input.dispose();
      prediction.dispose();

      // Calculate confidence based on data quality
      const confidence = Math.min(
        0.9,
        0.5 + (userHistory.recentScores.length / 10) * 0.2 + 
        (userHistory.gamesPlayed > 5 ? 0.2 : 0)
      );

      // Calculate success probability (score >= 60)
      const successProbability = predictedScore >= 60 
        ? Math.min(0.95, 0.6 + (predictedScore - 60) / 100)
        : Math.max(0.1, (predictedScore / 60) * 0.5);

      // Estimate time (adjust based on level difficulty)
      const estimatedTime = avgTime * (1 + (targetLevel - userHistory.level) * 0.05);

      // Recommend level based on predicted performance
      let recommendedLevel = targetLevel;
      if (predictedScore < 60 && targetLevel > 1) {
        recommendedLevel = Math.max(1, targetLevel - 1);
      } else if (predictedScore > 85 && targetLevel < 50) {
        recommendedLevel = Math.min(50, targetLevel + 1);
      }

      return {
        predictedScore: Math.round(predictedScore),
        confidence,
        recommendedLevel,
        successProbability,
        estimatedTime: Math.round(estimatedTime)
      };
    } catch (error) {
      console.error('Error in performance prediction:', error);
      return this.ruleBasedPrediction(userHistory, targetLevel);
    }
  }

  /**
   * Rule-based fallback prediction
   */
  private ruleBasedPrediction(
    userHistory: UserPerformanceHistory,
    targetLevel: number
  ): PerformancePrediction {
    const recentAvg = userHistory.recentScores.length > 0
      ? userHistory.recentScores.reduce((a, b) => a + b, 0) / userHistory.recentScores.length
      : userHistory.averageScore;

    // Simple prediction: recent average with level difficulty adjustment
    const levelDiff = targetLevel - userHistory.level;
    const predictedScore = Math.max(0, Math.min(100, recentAvg - (levelDiff * 2)));

    const successProbability = predictedScore >= 60 
      ? 0.7 + (predictedScore - 60) / 200
      : predictedScore / 120;

    let recommendedLevel = targetLevel;
    if (predictedScore < 60 && targetLevel > 1) {
      recommendedLevel = Math.max(1, targetLevel - 1);
    }

    return {
      predictedScore: Math.round(predictedScore),
      confidence: 0.7,
      recommendedLevel,
      successProbability,
      estimatedTime: 60 + (targetLevel * 2)
    };
  }

  /**
   * Get model info
   */
  getModelInfo(): { isLoaded: boolean } {
    return {
      isLoaded: this.isModelLoaded
    };
  }
}

// Singleton instance
export const performancePredictionModel = new PerformancePredictionModel();

// Export types
export type { UserPerformanceHistory, PerformancePrediction };

