import * as tf from '@tensorflow/tfjs';

/**
 * Personalized Content Recommendation ML Model
 * Recommends games, content, and learning paths based on user behavior
 */

interface UserBehaviorData {
  userId: number;
  gamesPlayed: {
    gameId: string;
    timesPlayed: number;
    averageScore: number;
    lastPlayed: Date;
  }[];
  contentViewed: {
    contentId: number;
    category: string;
    type: string;
    viewedAt: Date;
  }[];
  badges: string[];
  totalXP: number;
  level: number;
  preferredCategories: string[];
}

interface Recommendation {
  itemId: string | number;
  itemType: 'game' | 'content' | 'category';
  score: number;
  reason: string;
}

class RecommendationModel {
  private model: tf.LayersModel | null = null;
  private isModelLoaded = false;
  private itemEmbeddings: Map<string, tf.Tensor> = new Map();

  /**
   * Initialize the recommendation model
   */
  async initialize(): Promise<void> {
    if (this.isModelLoaded) return;

    try {
      // Create a collaborative filtering model
      this.model = tf.sequential({
        layers: [
          tf.layers.embedding({
            inputDim: 1000, // Max user/item IDs
            outputDim: 32,
            inputLength: 1,
            name: 'user_embedding'
          }),
          tf.layers.flatten(),
          tf.layers.dense({
            units: 64,
            activation: 'relu',
            name: 'hidden1'
          }),
          tf.layers.dropout({ rate: 0.3 }),
          tf.layers.dense({
            units: 32,
            activation: 'relu',
            name: 'hidden2'
          }),
          tf.layers.dense({
            units: 1,
            activation: 'sigmoid',
            name: 'output'
          })
        ]
      });

      this.model.compile({
        optimizer: tf.train.adam(0.001),
        loss: 'binaryCrossentropy',
        metrics: ['accuracy']
      });

      this.isModelLoaded = true;
      console.log('✅ Recommendation ML Model initialized');
    } catch (error) {
      console.error('Error initializing recommendation model:', error);
      this.isModelLoaded = false;
    }
  }

  /**
   * Generate recommendations for a user
   */
  async getRecommendations(
    userData: UserBehaviorData,
    availableGames: Array<{ id: string; title: string; category: string }>,
    availableContent: Array<{ id: number; title: string; category: string; type: string }>
  ): Promise<Recommendation[]> {
    const recommendations: Recommendation[] = [];

    // Game recommendations
    const gameRecs = this.recommendGames(userData, availableGames);
    recommendations.push(...gameRecs);

    // Content recommendations
    const contentRecs = this.recommendContent(userData, availableGames, availableContent);
    recommendations.push(...contentRecs);

    // Category recommendations
    const categoryRecs = this.recommendCategories(userData);
    recommendations.push(...categoryRecs);

    // Sort by score and return top recommendations
    return recommendations
      .sort((a, b) => b.score - a.score)
      .slice(0, 10);
  }

  /**
   * Recommend games based on user behavior
   */
  private recommendGames(
    userData: UserBehaviorData,
    availableGames: Array<{ id: string; title: string; category: string }>
  ): Recommendation[] {
    const recommendations: Recommendation[] = [];

    for (const game of availableGames) {
      const playedGame = userData.gamesPlayed.find(g => g.gameId === game.id);
      
      let score = 0;
      let reason = '';

      if (!playedGame) {
        // New game - recommend based on category preference
        if (userData.preferredCategories.includes(game.category)) {
          score = 0.8;
          reason = `New ${game.category} game matching your interests`;
        } else {
          score = 0.5;
          reason = 'Try a new game to expand your skills';
        }
      } else {
        // Played before - recommend if performance is improving
        if (playedGame.averageScore > 70 && playedGame.timesPlayed < 10) {
          score = 0.7;
          reason = 'Continue improving your skills in this game';
        } else if (playedGame.averageScore < 60) {
          score = 0.6;
          reason = 'Practice more to improve your score';
        } else {
          score = 0.3;
          reason = 'You\'ve mastered this game';
        }
      }

      // Boost score for games in preferred categories
      if (userData.preferredCategories.includes(game.category)) {
        score += 0.1;
      }

      recommendations.push({
        itemId: game.id,
        itemType: 'game',
        score: Math.min(score, 1.0),
        reason
      });
    }

    return recommendations;
  }

  /**
   * Recommend content based on user behavior
   */
  private recommendContent(
    userData: UserBehaviorData,
    availableGames: Array<{ id: string; title: string; category: string }>,
    availableContent: Array<{ id: number; title: string; category: string; type: string }>
  ): Recommendation[] {
    const recommendations: Recommendation[] = [];

    // Analyze user's content viewing patterns
    const viewedContentIds = new Set(userData.contentViewed.map(c => c.contentId));
    const categoryPreferences = this.calculateCategoryPreferences(userData);
    const typePreferences = this.calculateTypePreferences(userData);

    for (const content of availableContent) {
      if (viewedContentIds.has(content.id)) {
        continue; // Skip already viewed content
      }

      let score = 0.5; // Base score for new content
      let reason = '';

      // Boost score based on category preference
      const categoryScore = categoryPreferences.get(content.category) || 0;
      score += categoryScore * 0.3;

      // Boost score based on type preference
      const typeScore = typePreferences.get(content.type) || 0;
      score += typeScore * 0.2;

      // Boost score if content matches user's game interests
      const gameCategories = userData.gamesPlayed.map(g => {
        const game = availableGames.find(ag => ag.id === g.gameId);
        return game?.category || '';
      });
      if (gameCategories.includes(content.category)) {
        score += 0.2;
        reason = `Relevant to games you've played`;
      } else {
        reason = `Expand your knowledge in ${content.category}`;
      }

      recommendations.push({
        itemId: content.id,
        itemType: 'content',
        score: Math.min(score, 1.0),
        reason
      });
    }

    return recommendations;
  }

  /**
   * Recommend learning categories
   */
  private recommendCategories(userData: UserBehaviorData): Recommendation[] {
    const recommendations: Recommendation[] = [];
    const categories = ['Cybersecurity', 'Cyber Ethics', 'IT Laws'];

    const categoryScores = this.calculateCategoryPreferences(userData);

    for (const category of categories) {
      const score = categoryScores.get(category) || 0;
      const playedInCategory = userData.gamesPlayed.some(g => {
        // This would need game category mapping
        return true; // Simplified
      });

      let recommendationScore = 0.5;
      let reason = '';

      if (score > 0.7) {
        recommendationScore = 0.9;
        reason = 'You excel in this category - explore advanced topics';
      } else if (score < 0.3) {
        recommendationScore = 0.8;
        reason = 'Focus on this category to improve your skills';
      } else if (!playedInCategory) {
        recommendationScore = 0.7;
        reason = 'Try games in this category';
      } else {
        recommendationScore = 0.5;
        reason = 'Continue learning in this category';
      }

      recommendations.push({
        itemId: category,
        itemType: 'category',
        score: recommendationScore,
        reason
      });
    }

    return recommendations;
  }

  /**
   * Calculate user's category preferences
   */
  private calculateCategoryPreferences(userData: UserBehaviorData): Map<string, number> {
    const preferences = new Map<string, number>();

    // Initialize all categories
    ['Cybersecurity', 'Cyber Ethics', 'IT Laws'].forEach(cat => {
      preferences.set(cat, 0);
    });

    // Analyze content viewing
    userData.contentViewed.forEach(content => {
      const current = preferences.get(content.category) || 0;
      preferences.set(content.category, current + 0.1);
    });

    // Normalize to 0-1 range
    const maxValue = Math.max(...Array.from(preferences.values()));
    if (maxValue > 0) {
      preferences.forEach((value, key) => {
        preferences.set(key, value / maxValue);
      });
    }

    return preferences;
  }

  /**
   * Calculate user's content type preferences
   */
  private calculateTypePreferences(userData: UserBehaviorData): Map<string, number> {
    const preferences = new Map<string, number>();

    // Initialize all types
    ['video', 'article', 'pdf', 'text'].forEach(type => {
      preferences.set(type, 0);
    });

    // Analyze content viewing
    userData.contentViewed.forEach(content => {
      const current = preferences.get(content.type) || 0;
      preferences.set(content.type, current + 0.1);
    });

    // Normalize to 0-1 range
    const maxValue = Math.max(...Array.from(preferences.values()));
    if (maxValue > 0) {
      preferences.forEach((value, key) => {
        preferences.set(key, value / maxValue);
      });
    }

    return preferences;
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
export const recommendationModel = new RecommendationModel();

// Export types
export type { UserBehaviorData, Recommendation };

