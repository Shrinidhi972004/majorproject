import * as tf from '@tensorflow/tfjs';

/**
 * Adaptive Difficulty ML Model
 * Predicts optimal difficulty level based on user performance history
 */

interface UserPerformanceData {
  averageScore: number;
  gamesPlayed: number;
  level: number;
  recentScores: number[];
  timeSpent: number; // in seconds
  attemptsPerLevel: number;
}

interface DifficultyPrediction {
  recommendedDifficulty: 'easy' | 'medium' | 'hard' | 'expert';
  confidence: number;
  suggestedLevel: number;
}

class AdaptiveDifficultyModel {
  private model: tf.LayersModel | null = null;
  private isModelLoaded = false;

  /**
   * Initialize and train the model
   */
  async initialize(): Promise<void> {
    if (this.isModelLoaded) return;

    try {
      // Create a simple neural network for difficulty prediction
      this.model = tf.sequential({
        layers: [
          tf.layers.dense({
            inputShape: [6], // 6 features: averageScore, gamesPlayed, level, recentAvg, timeSpent, attempts
            units: 16,
            activation: 'relu',
            name: 'hidden1'
          }),
          tf.layers.dropout({ rate: 0.2 }),
          tf.layers.dense({
            units: 8,
            activation: 'relu',
            name: 'hidden2'
          }),
          tf.layers.dense({
            units: 4, // 4 difficulty levels
            activation: 'softmax',
            name: 'output'
          })
        ]
      });

      // Compile the model
      this.model.compile({
        optimizer: tf.train.adam(0.001),
        loss: 'categoricalCrossentropy',
        metrics: ['accuracy']
      });

      // Train with synthetic data to bootstrap
      await this.trainWithSyntheticData();

      this.isModelLoaded = true;
      console.log('✅ Adaptive Difficulty ML Model initialized');
    } catch (error) {
      console.error('Error initializing ML model:', error);
      // Fallback to rule-based system if ML fails
      this.isModelLoaded = false;
    }
  }

  /**
   * Train model with synthetic data (bootstrapping)
   */
  private async trainWithSyntheticData(): Promise<void> {
    if (!this.model) return;

    // Generate synthetic training data
    const trainingData: number[][] = [];
    const labels: number[][] = [];

    // Easy difficulty examples
    for (let i = 0; i < 50; i++) {
      trainingData.push([
        Math.random() * 30 + 40, // avgScore: 40-70
        Math.random() * 5 + 1,   // gamesPlayed: 1-6
        Math.random() * 3 + 1,   // level: 1-4
        Math.random() * 20 + 50, // recentAvg: 50-70
        Math.random() * 60 + 30, // timeSpent: 30-90s
        Math.random() * 2 + 1    // attempts: 1-3
      ]);
      labels.push([1, 0, 0, 0]); // easy
    }

    // Medium difficulty examples
    for (let i = 0; i < 50; i++) {
      trainingData.push([
        Math.random() * 20 + 60, // avgScore: 60-80
        Math.random() * 10 + 5,  // gamesPlayed: 5-15
        Math.random() * 5 + 3,   // level: 3-8
        Math.random() * 15 + 65, // recentAvg: 65-80
        Math.random() * 40 + 60, // timeSpent: 60-100s
        Math.random() * 2 + 2    // attempts: 2-4
      ]);
      labels.push([0, 1, 0, 0]); // medium
    }

    // Hard difficulty examples
    for (let i = 0; i < 50; i++) {
      trainingData.push([
        Math.random() * 15 + 75, // avgScore: 75-90
        Math.random() * 15 + 10,  // gamesPlayed: 10-25
        Math.random() * 8 + 8,    // level: 8-16
        Math.random() * 10 + 80,  // recentAvg: 80-90
        Math.random() * 30 + 80,  // timeSpent: 80-110s
        Math.random() * 3 + 3      // attempts: 3-6
      ]);
      labels.push([0, 0, 1, 0]); // hard
    }

    // Expert difficulty examples
    for (let i = 0; i < 50; i++) {
      trainingData.push([
        Math.random() * 10 + 85,  // avgScore: 85-95
        Math.random() * 20 + 20,  // gamesPlayed: 20-40
        Math.random() * 10 + 15,  // level: 15-25
        Math.random() * 8 + 87,   // recentAvg: 87-95
        Math.random() * 20 + 90,  // timeSpent: 90-110s
        Math.random() * 2 + 4     // attempts: 4-6
      ]);
      labels.push([0, 0, 0, 1]); // expert
    }

    const xs = tf.tensor2d(trainingData);
    const ys = tf.tensor2d(labels);

    // Train the model
    await this.model.fit(xs, ys, {
      epochs: 50,
      batchSize: 32,
      shuffle: true,
      verbose: 0
    });

    // Clean up tensors
    xs.dispose();
    ys.dispose();
  }

  /**
   * Predict optimal difficulty for a user
   */
  async predictDifficulty(userData: UserPerformanceData): Promise<DifficultyPrediction> {
    if (!this.model || !this.isModelLoaded) {
      // Fallback to rule-based prediction
      return this.ruleBasedPrediction(userData);
    }

    try {
      // Prepare input features
      const recentAvg = userData.recentScores.length > 0
        ? userData.recentScores.reduce((a, b) => a + b, 0) / userData.recentScores.length
        : userData.averageScore;

      const features = tf.tensor2d([[
        userData.averageScore / 100,      // Normalize to 0-1
        Math.min(userData.gamesPlayed / 50, 1), // Normalize
        Math.min(userData.level / 50, 1),      // Normalize
        recentAvg / 100,                  // Normalize
        Math.min(userData.timeSpent / 300, 1), // Normalize (5 min max)
        Math.min(userData.attemptsPerLevel / 10, 1) // Normalize
      ]]);

      // Make prediction
      const prediction = this.model.predict(features) as tf.Tensor;
      const predictionArray = await prediction.data();
      
      // Clean up
      features.dispose();
      prediction.dispose();

      // Find the difficulty with highest probability
      const difficulties: ('easy' | 'medium' | 'hard' | 'expert')[] = ['easy', 'medium', 'hard', 'expert'];
      let maxIndex = 0;
      let maxProb = predictionArray[0];

      for (let i = 1; i < predictionArray.length; i++) {
        if (predictionArray[i] > maxProb) {
          maxProb = predictionArray[i];
          maxIndex = i;
        }
      }

      // Calculate suggested level based on difficulty
      const suggestedLevel = this.calculateSuggestedLevel(
        difficulties[maxIndex],
        userData.level,
        userData.averageScore
      );

      return {
        recommendedDifficulty: difficulties[maxIndex],
        confidence: maxProb,
        suggestedLevel
      };
    } catch (error) {
      console.error('Error in ML prediction:', error);
      return this.ruleBasedPrediction(userData);
    }
  }

  /**
   * Rule-based fallback prediction
   */
  private ruleBasedPrediction(userData: UserPerformanceData): DifficultyPrediction {
    const recentAvg = userData.recentScores.length > 0
      ? userData.recentScores.reduce((a, b) => a + b, 0) / userData.recentScores.length
      : userData.averageScore;

    let recommendedDifficulty: 'easy' | 'medium' | 'hard' | 'expert';
    
    if (recentAvg < 60 || userData.gamesPlayed < 5) {
      recommendedDifficulty = 'easy';
    } else if (recentAvg < 75 || userData.level < 10) {
      recommendedDifficulty = 'medium';
    } else if (recentAvg < 90 || userData.level < 20) {
      recommendedDifficulty = 'hard';
    } else {
      recommendedDifficulty = 'expert';
    }

    const suggestedLevel = this.calculateSuggestedLevel(
      recommendedDifficulty,
      userData.level,
      userData.averageScore
    );

    return {
      recommendedDifficulty,
      confidence: 0.8, // Rule-based has lower confidence
      suggestedLevel
    };
  }

  /**
   * Calculate suggested level based on difficulty and user stats
   */
  private calculateSuggestedLevel(
    difficulty: 'easy' | 'medium' | 'hard' | 'expert',
    currentLevel: number,
    averageScore: number
  ): number {
    const difficultyRanges = {
      easy: { min: 1, max: 10 },
      medium: { min: 6, max: 25 },
      hard: { min: 16, max: 40 },
      expert: { min: 31, max: 50 }
    };

    const range = difficultyRanges[difficulty];
    let suggested = currentLevel;

    // Adjust based on performance
    if (averageScore > 85) {
      suggested = Math.min(currentLevel + 2, range.max);
    } else if (averageScore < 60) {
      suggested = Math.max(currentLevel - 2, range.min);
    } else {
      suggested = Math.min(currentLevel + 1, range.max);
    }

    return Math.max(range.min, Math.min(suggested, range.max));
  }

  /**
   * Retrain model with new user data (online learning)
   */
  async updateModel(newData: UserPerformanceData[], labels: number[][]): Promise<void> {
    if (!this.model || !this.isModelLoaded) return;

    try {
      const xs = tf.tensor2d(newData.map(d => [
        d.averageScore / 100,
        Math.min(d.gamesPlayed / 50, 1),
        Math.min(d.level / 50, 1),
        (d.recentScores.length > 0
          ? d.recentScores.reduce((a, b) => a + b, 0) / d.recentScores.length
          : d.averageScore) / 100,
        Math.min(d.timeSpent / 300, 1),
        Math.min(d.attemptsPerLevel / 10, 1)
      ]));
      const ys = tf.tensor2d(labels);

      await this.model.fit(xs, ys, {
        epochs: 10,
        batchSize: 16,
        verbose: 0
      });

      xs.dispose();
      ys.dispose();
    } catch (error) {
      console.error('Error updating model:', error);
    }
  }

  /**
   * Get model summary
   */
  getModelInfo(): { isLoaded: boolean; layers: number } {
    return {
      isLoaded: this.isModelLoaded,
      layers: this.model ? this.model.layers.length : 0
    };
  }
}

// Singleton instance
export const adaptiveDifficultyModel = new AdaptiveDifficultyModel();

// Export types
export type { UserPerformanceData, DifficultyPrediction };

