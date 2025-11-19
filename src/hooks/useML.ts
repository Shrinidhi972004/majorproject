import { useEffect, useState, useCallback } from 'react';
import { initializeMLModels, getMLModelsStatus } from '@/lib/ml';
import type { UserPerformanceData, DifficultyPrediction } from '@/lib/ml';
import type { UserBehaviorData, Recommendation } from '@/lib/ml';
import { adaptiveDifficultyModel, recommendationModel } from '@/lib/ml';

interface MLStatus {
  isInitialized: boolean;
  isLoading: boolean;
  error: string | null;
  models: ReturnType<typeof getMLModelsStatus>;
}

/**
 * Hook for using ML services
 */
export function useML() {
  const [status, setStatus] = useState<MLStatus>({
    isInitialized: false,
    isLoading: true,
    error: null,
    models: getMLModelsStatus()
  });

  useEffect(() => {
    let mounted = true;

    const initML = async () => {
      try {
        setStatus(prev => ({ ...prev, isLoading: true, error: null }));
        
        await initializeMLModels();
        
        if (mounted) {
          setStatus({
            isInitialized: true,
            isLoading: false,
            error: null,
            models: getMLModelsStatus()
          });
        }
      } catch (error) {
        console.error('ML initialization error:', error);
        if (mounted) {
          setStatus(prev => ({
            ...prev,
            isLoading: false,
            error: error instanceof Error ? error.message : 'Failed to initialize ML models'
          }));
        }
      }
    };

    initML();

    return () => {
      mounted = false;
    };
  }, []);

  /**
   * Get difficulty prediction for a user
   */
  const getDifficultyPrediction = useCallback(async (
    userData: UserPerformanceData
  ): Promise<DifficultyPrediction> => {
    if (!status.isInitialized) {
      throw new Error('ML models not initialized');
    }

    try {
      return await adaptiveDifficultyModel.predictDifficulty(userData);
    } catch (error) {
      console.error('Error getting difficulty prediction:', error);
      throw error;
    }
  }, [status.isInitialized]);

  /**
   * Get recommendations for a user
   */
  const getRecommendations = useCallback(async (
    userData: UserBehaviorData,
    availableGames: Array<{ id: string; title: string; category: string }>,
    availableContent: Array<{ id: number; title: string; category: string; type: string }>
  ): Promise<Recommendation[]> => {
    if (!status.isInitialized) {
      throw new Error('ML models not initialized');
    }

    try {
      return await recommendationModel.getRecommendations(
        userData,
        availableGames,
        availableContent
      );
    } catch (error) {
      console.error('Error getting recommendations:', error);
      throw error;
    }
  }, [status.isInitialized]);

  return {
    ...status,
    getDifficultyPrediction,
    getRecommendations
  };
}

