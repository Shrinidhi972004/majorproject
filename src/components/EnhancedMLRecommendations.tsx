import { useEffect, useState, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useML } from '@/hooks/useML';
import { useAuth } from '@/contexts/AuthContext';
import { api } from '@/lib/api';
import { performancePredictionModel } from '@/lib/ml';
import type { Recommendation, PerformancePrediction } from '@/lib/ml';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Loader2, Sparkles, Gamepad2, BookOpen, FolderOpen, ArrowRight, TrendingUp, Target, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const EnhancedMLRecommendations = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isInitialized, isLoading: mlLoading, getRecommendations } = useML();
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [performancePredictions, setPerformancePredictions] = useState<Map<string, PerformancePrediction>>(new Map());
  const [loading, setLoading] = useState(true);
  const fetchingRef = useRef(false);

  const { data: stats } = useQuery({
    queryKey: ['userStats'],
    queryFn: () => api.getUserStats(),
  });

  const { data: contentData } = useQuery({
    queryKey: ['content'],
    queryFn: () => api.getContent(),
  });

  useEffect(() => {
    const fetchRecommendations = async () => {
      if (!isInitialized || !user || !stats || fetchingRef.current) {
        if (!isInitialized || !user || !stats) {
          setLoading(false);
        }
        return;
      }

      fetchingRef.current = true;
      try {
        setLoading(true);

        const availableGames = [
          { id: 'phishing-detective', title: 'Phishing Detective', category: 'Cybersecurity' },
          { id: 'legislation-architect', title: 'Legislation Architect', category: 'IT Laws' },
          { id: 'cyber-judge', title: 'Cyber Judge', category: 'Cyber Ethics' },
        ];

        const availableContent = (contentData?.content || []).map((c: any) => ({
          id: c.id,
          title: c.title,
          category: c.category,
          type: c.type,
        }));

        const userBehaviorData = {
          userId: user.id,
          gamesPlayed: (stats.gameProgress || []).map((gp: any) => ({
            gameId: gp.game_id,
            timesPlayed: gp.times_played || 0,
            averageScore: gp.highest_score || 0,
            lastPlayed: new Date(gp.last_played || Date.now()),
          })),
          contentViewed: [],
          badges: (stats.badges || []).map((b: any) => b.name),
          totalXP: stats.user?.total_xp || 0,
          level: stats.user?.level || 1,
          preferredCategories: ['Cybersecurity', 'Cyber Ethics', 'IT Laws'],
        };

        const recs = await getRecommendations(userBehaviorData, availableGames, availableContent);
        setRecommendations(recs);

        // Get performance predictions for each game
        const predictions = new Map<string, PerformancePrediction>();
        for (const game of availableGames) {
          const gameProgress = stats.gameProgress?.find((gp: any) => gp.game_id === game.id);
          if (gameProgress) {
            try {
              const prediction = await performancePredictionModel.predictPerformance(
                {
                  recentScores: stats.recentSessions?.slice(-5).map((s: any) => s.score) || [],
                  averageScore: gameProgress.highest_score || 0,
                  level: gameProgress.level || 1,
                  gamesPlayed: gameProgress.times_played || 0,
                  timePerLevel: [60], // Default
                  improvementRate: 0
                },
                (gameProgress.level || 1) + 1
              );
              predictions.set(game.id, prediction);
            } catch (error) {
              console.error(`Error predicting performance for ${game.id}:`, error);
            }
          }
        }
        setPerformancePredictions(predictions);
      } catch (error) {
        console.error('Error fetching recommendations:', error);
      } finally {
        setLoading(false);
        fetchingRef.current = false;
      }
    };

    fetchRecommendations();
  }, [isInitialized, user?.id, stats?.user?.id, contentData, getRecommendations]);

  if (mlLoading || loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            AI Recommendations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!isInitialized || recommendations.length === 0) {
    return null;
  }

  const getItemIcon = (type: string) => {
    switch (type) {
      case 'game':
        return <Gamepad2 className="h-4 w-4" />;
      case 'content':
        return <BookOpen className="h-4 w-4" />;
      case 'category':
        return <FolderOpen className="h-4 w-4" />;
      default:
        return <Sparkles className="h-4 w-4" />;
    }
  };

  const handleRecommendationClick = (rec: Recommendation) => {
    if (rec.itemType === 'game') {
      navigate(`/game/${rec.itemId}`);
    } else if (rec.itemType === 'content') {
      navigate('/content');
    } else if (rec.itemType === 'category') {
      navigate('/content', { state: { category: rec.itemId } });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" />
          AI-Powered Recommendations
        </CardTitle>
        <CardDescription>
          Personalized suggestions based on your learning patterns and performance predictions
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {recommendations.slice(0, 5).map((rec, index) => {
            const prediction = rec.itemType === 'game' 
              ? performancePredictions.get(rec.itemId as string)
              : null;

            return (
              <div
                key={`${rec.itemType}-${rec.itemId}-${index}`}
                className="flex items-center justify-between p-4 rounded-lg border bg-muted/50 hover:bg-muted transition-colors cursor-pointer"
                onClick={() => handleRecommendationClick(rec)}
              >
                <div className="flex items-center gap-3 flex-1">
                  <div className="p-2 rounded-lg bg-primary/10">
                    {getItemIcon(rec.itemType)}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-sm">
                        {rec.itemType === 'game' && rec.itemId === 'phishing-detective' && 'Phishing Detective'}
                        {rec.itemType === 'game' && rec.itemId === 'legislation-architect' && 'Legislation Architect'}
                        {rec.itemType === 'game' && rec.itemId === 'cyber-judge' && 'Cyber Judge'}
                        {rec.itemType === 'content' && `Content #${rec.itemId}`}
                        {rec.itemType === 'category' && rec.itemId}
                      </span>
                      <Badge variant="outline" className="text-xs">
                        {Math.round(rec.score * 100)}% match
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-1 mb-2">
                      {rec.reason}
                    </p>
                    {prediction && (
                      <div className="flex items-center gap-4 text-xs">
                        <div className="flex items-center gap-1">
                          <Target className="h-3 w-3 text-blue-500" />
                          <span className="text-muted-foreground">
                            Predicted: {prediction.predictedScore}%
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <TrendingUp className="h-3 w-3 text-green-500" />
                          <span className="text-muted-foreground">
                            Success: {Math.round(prediction.successProbability * 100)}%
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="h-3 w-3 text-orange-500" />
                          <span className="text-muted-foreground">
                            ~{Math.round(prediction.estimatedTime / 60)} min
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};

