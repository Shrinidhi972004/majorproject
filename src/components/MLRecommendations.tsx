import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useML } from '@/hooks/useML';
import { useAuth } from '@/contexts/AuthContext';
import { api } from '@/lib/api';
import type { Recommendation } from '@/lib/ml';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Loader2, Sparkles, Gamepad2, BookOpen, FolderOpen, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const MLRecommendations = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isInitialized, isLoading: mlLoading, getRecommendations } = useML();
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(true);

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
      if (!isInitialized || !user || !stats) {
        setLoading(false);
        return;
      }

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
          contentViewed: [], // Would come from user history
          badges: (stats.badges || []).map((b: any) => b.name),
          totalXP: stats.user?.total_xp || 0,
          level: stats.user?.level || 1,
          preferredCategories: ['Cybersecurity', 'Cyber Ethics', 'IT Laws'],
        };

        const recs = await getRecommendations(userBehaviorData, availableGames, availableContent);
        setRecommendations(recs);
      } catch (error) {
        console.error('Error fetching recommendations:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchRecommendations();
  }, [isInitialized, user, stats, contentData, getRecommendations]);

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
          Personalized suggestions based on your learning patterns
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {recommendations.slice(0, 5).map((rec, index) => (
            <div
              key={`${rec.itemType}-${rec.itemId}-${index}`}
              className="flex items-center justify-between p-3 rounded-lg border bg-muted/50 hover:bg-muted transition-colors cursor-pointer"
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
                  <p className="text-xs text-muted-foreground line-clamp-1">
                    {rec.reason}
                  </p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-muted-foreground" />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

