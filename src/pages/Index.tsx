import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { api } from "@/lib/api";
import { 
  Shield, Scale, Gavel, TrendingUp, BookOpen, LogOut, Play, 
  Trophy, Award, Zap, Target, BarChart3, Users, Star, 
  ArrowRight, Crown, Medal, Flame, Loader2, User, GraduationCap,
  Video, FileText, ExternalLink, Download
} from "lucide-react";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Area, AreaChart, Bar, BarChart, XAxis, YAxis } from "recharts";
import { MLRecommendations } from "@/components/MLRecommendations";
import { EnhancedMLRecommendations } from "@/components/EnhancedMLRecommendations";

const Index = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['userStats'],
    queryFn: () => api.getUserStats(),
    refetchOnWindowFocus: true,
    refetchInterval: 5000, // Refetch every 5 seconds to keep stats updated
  });

  const { data: leaderboardData, isLoading: leaderboardLoading } = useQuery({
    queryKey: ['leaderboard'],
    queryFn: () => api.getLeaderboard(10, 0),
  });

  const { data: contentData, isLoading: contentLoading } = useQuery({
    queryKey: ['content'],
    queryFn: () => api.getContent(),
  });

  const gameConfigs = [
    {
      id: "phishing-detective",
      title: "Phishing Detective",
      description: "Learn to identify and avoid phishing attacks through interactive scenarios",
      icon: Shield,
      color: "game-phishing",
      lightColor: "game-phishing-light",
      path: "/game/phishing-detective",
      gradient: "from-purple-500/20 via-purple-600/10 to-transparent",
      borderGradient: "from-purple-500/50 to-purple-600/30",
    },
    {
      id: "legislation-architect",
      title: "Legislation Architect",
      description: "Build your understanding of legal frameworks and regulatory compliance",
      icon: Scale,
      color: "game-legislation",
      lightColor: "game-legislation-light",
      path: "/game/legislation-architect",
      gradient: "from-green-500/20 via-green-600/10 to-transparent",
      borderGradient: "from-green-500/50 to-green-600/30",
    },
    {
      id: "cyber-judge",
      title: "Cyber Judge",
      description: "Navigate complex cyber law cases and make judicial decisions",
      icon: Gavel,
      color: "game-judge",
      lightColor: "game-judge-light",
      path: "/game/cyber-judge",
      gradient: "from-amber-500/20 via-amber-600/10 to-transparent",
      borderGradient: "from-amber-500/50 to-amber-600/30",
    },
  ];

  const games = gameConfigs.map(config => {
    const progress = stats?.gameProgress?.find(gp => gp.game_id === config.id) || {
      level: 1,
      xp: 0,
      next_level_xp: 1000,
    };
    return {
      ...config,
      level: progress.level,
      xp: progress.xp,
      nextLevelXp: progress.next_level_xp,
    };
  });

  // Process real data
  const totalXP = stats?.user?.total_xp || 0;
  const currentLevel = stats?.user?.level || 1;
  
  // Calculate XP needed for next level
  // Level 1: 0-999 XP, Level 2: 1000-1999 XP, Level 3: 2000-2999 XP, etc.
  const xpForCurrentLevel = (currentLevel - 1) * 1000;
  const xpForNextLevel = currentLevel * 1000;
  const xpProgress = totalXP > 0 
    ? Math.min(100, ((totalXP - xpForCurrentLevel) / (xpForNextLevel - xpForCurrentLevel)) * 100)
    : 0;

  // Process game performance data
  const gamePerformanceData = stats?.gameProgress?.map(gp => {
    const gameName = gameConfigs.find(g => g.id === gp.game_id)?.title || gp.game_id;
    return {
      game: gameName.split(' ')[0], // Short name for chart
      score: gp.highest_score || 0,
    };
  }) || [];

  // Process leaderboard
  const leaderboard = leaderboardData?.leaderboard?.map((player, index) => {
    const isCurrentUser = player.id === user?.id;
    let badge = null;
    if (player.rank === 1) badge = <Crown className="h-4 w-4 text-yellow-500" />;
    else if (player.rank === 2) badge = <Medal className="h-4 w-4 text-gray-400" />;
    else if (player.rank === 3) badge = <Medal className="h-4 w-4 text-amber-600" />;
    else if (isCurrentUser) badge = <Star className="h-4 w-4 text-primary" />;

    return {
      rank: player.rank,
      name: isCurrentUser ? "You" : player.username,
      xp: player.total_xp,
      badge,
    };
  }) || [];

  // Process badges
  const badgeIcons: Record<string, React.ReactNode> = {
    'Award': <Award className="h-6 w-6" />,
    'Shield': <Shield className="h-6 w-6" />,
    'Scale': <Scale className="h-6 w-6" />,
    'Gavel': <Gavel className="h-6 w-6" />,
    'Target': <Target className="h-6 w-6" />,
    'Trophy': <Trophy className="h-6 w-6" />,
  };

  const badgeColors: Record<string, string> = {
    'yellow': 'bg-yellow-500',
    'purple': 'bg-purple-500',
    'green': 'bg-green-500',
    'amber': 'bg-amber-500',
    'blue': 'bg-blue-500',
    'gold': 'bg-yellow-600',
  };

  const userBadges = stats?.badges?.map(badge => ({
    name: badge.name,
    icon: badgeIcons[badge.icon] || <Award className="h-6 w-6" />,
    earned: true,
    color: badgeColors[badge.color] || 'bg-gray-500',
  })) || [];

  // Process progress data from recent sessions
  const processProgressData = () => {
    if (!stats?.recentSessions || stats.recentSessions.length === 0) {
      // Return empty data if no sessions
      return [];
    }

    // Group sessions by week and calculate average score
    const sessionsByWeek = new Map<string, number[]>();
    
    stats.recentSessions.forEach(session => {
      const date = new Date(session.created_at);
      const weekStart = new Date(date);
      weekStart.setDate(date.getDate() - date.getDay()); // Start of week (Sunday)
      const weekKey = `Week ${weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
      
      if (!sessionsByWeek.has(weekKey)) {
        sessionsByWeek.set(weekKey, []);
      }
      sessionsByWeek.get(weekKey)!.push(session.score);
    });

    // Calculate average score per week
    const progressData = Array.from(sessionsByWeek.entries())
      .map(([week, scores]) => ({
        week,
        score: Math.round(scores.reduce((a, b) => a + b, 0) / scores.length),
      }))
      .sort((a, b) => a.week.localeCompare(b.week))
      .slice(-6); // Last 6 weeks

    // If we have less than 6 weeks, pad with current average
    if (progressData.length < 6 && stats.user?.average_score) {
      const currentAvg = Math.round(stats.user.average_score);
      while (progressData.length < 6) {
        progressData.unshift({
          week: `Week ${progressData.length + 1}`,
          score: currentAvg - (6 - progressData.length) * 2, // Gradual increase
        });
      }
    }

    return progressData.length > 0 ? progressData : [
      { week: "Week 1", score: Math.round(stats.user?.average_score || 0) },
    ];
  };

  const progressData = processProgressData();

  if (statsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const chartConfig = {
    score: {
      label: "Score",
      color: "hsl(var(--primary))",
    },
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      {/* Header */}
      <header className="border-b border-border/50 bg-card/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-lg">
              <Scale className="h-7 w-7 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">Legal & Cyber Education</h1>
              <p className="text-sm text-muted-foreground">
                {user?.username ? `${user.username} • ` : ''}Level {currentLevel} • {totalXP.toLocaleString()} XP
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-muted/50">
              <Flame className="h-4 w-4 text-warning" />
              <span className="text-sm font-semibold">{totalXP.toLocaleString()} XP</span>
            </div>
            <Button variant="ghost" size="icon" onClick={() => navigate('/profile')} title="Profile">
              <User className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="icon" onClick={logout} title="Logout">
              <LogOut className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto space-y-8">
          {/* Level Progress Bar */}
          <Card className="border-2 border-primary/20 bg-gradient-to-r from-primary/5 to-secondary/5">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <h3 className="font-bold text-lg">Level {currentLevel}</h3>
                  <p className="text-sm text-muted-foreground">Progress to Level {currentLevel + 1}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-lg">{totalXP.toLocaleString()} / {xpForNextLevel.toLocaleString()} XP</p>
                  <p className="text-xs text-muted-foreground">{xpProgress.toFixed(0)}% Complete</p>
                </div>
              </div>
              <Progress value={xpProgress} className="h-3" />
            </CardContent>
          </Card>

          {/* Stats Cards */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card className="border-2 hover:border-primary/50 transition-colors">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Games Played</CardTitle>
                  <Play className="h-4 w-4 text-primary" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stats?.user?.games_played || 0}</div>
                <p className="text-xs text-muted-foreground mt-1">Total games played</p>
              </CardContent>
            </Card>

            <Card className="border-2 hover:border-success/50 transition-colors">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Average Score</CardTitle>
                  <Target className="h-4 w-4 text-success" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{Math.round(stats?.user?.average_score || 0)}%</div>
                <p className="text-xs text-muted-foreground mt-1">Overall performance</p>
              </CardContent>
            </Card>

            <Card className="border-2 hover:border-warning/50 transition-colors">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Badges Earned</CardTitle>
                  <Award className="h-4 w-4 text-warning" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stats?.user?.badges_earned || 0}</div>
                <p className="text-xs text-muted-foreground mt-1">Achievements unlocked</p>
              </CardContent>
            </Card>

            <Card className="border-2 hover:border-accent/50 transition-colors">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Leaderboard Rank</CardTitle>
                  <Trophy className="h-4 w-4 text-accent" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">
                  #{leaderboard.find(p => p.name === "You")?.rank || 'N/A'}
                </div>
                <p className="text-xs text-muted-foreground mt-1">Your global ranking</p>
              </CardContent>
            </Card>
          </div>

          <Tabs defaultValue="games" className="w-full">
            <TabsList className="grid w-full grid-cols-4 mb-8 bg-muted/50 p-1">
              <TabsTrigger value="games" className="flex items-center gap-2 data-[state=active]:bg-background">
                <Play className="h-4 w-4" />
                Games
              </TabsTrigger>
              <TabsTrigger value="content" className="flex items-center gap-2 data-[state=active]:bg-background">
                <GraduationCap className="h-4 w-4" />
                Content
              </TabsTrigger>
              <TabsTrigger value="analytics" className="flex items-center gap-2 data-[state=active]:bg-background">
                <TrendingUp className="h-4 w-4" />
                Analytics
              </TabsTrigger>
              <TabsTrigger value="leaderboard" className="flex items-center gap-2 data-[state=active]:bg-background">
                <Trophy className="h-4 w-4" />
                Leaderboard
              </TabsTrigger>
            </TabsList>

            <TabsContent value="games" className="space-y-6">
              <div className="grid gap-6 md:grid-cols-3">
                {games.map((game) => {
                  const GameIcon = game.icon;
                  const xpProgress = (game.xp / game.nextLevelXp) * 100;
                  
                  const getGameStyles = (gameId: string) => {
                    switch (gameId) {
                      case "phishing-detective":
                        return {
                          borderHover: "hover:border-game-phishing/50",
                          bgGradient: "bg-gradient-to-br from-purple-500/20 via-purple-600/10 to-transparent",
                          borderGradient: "bg-gradient-to-br from-purple-500/50 to-purple-600/30",
                          iconBg: "bg-game-phishing-light",
                          iconColor: "text-game-phishing",
                          buttonBg: "bg-game-phishing hover:bg-game-phishing/90",
                        };
                      case "legislation-architect":
                        return {
                          borderHover: "hover:border-game-legislation/50",
                          bgGradient: "bg-gradient-to-br from-green-500/20 via-green-600/10 to-transparent",
                          borderGradient: "bg-gradient-to-br from-green-500/50 to-green-600/30",
                          iconBg: "bg-game-legislation-light",
                          iconColor: "text-game-legislation",
                          buttonBg: "bg-game-legislation hover:bg-game-legislation/90",
                        };
                      case "cyber-judge":
                        return {
                          borderHover: "hover:border-game-judge/50",
                          bgGradient: "bg-gradient-to-br from-amber-500/20 via-amber-600/10 to-transparent",
                          borderGradient: "bg-gradient-to-br from-amber-500/50 to-amber-600/30",
                          iconBg: "bg-game-judge-light",
                          iconColor: "text-game-judge",
                          buttonBg: "bg-game-judge hover:bg-game-judge/90",
                        };
                      default:
                        return {
                          borderHover: "hover:border-primary/50",
                          bgGradient: "bg-gradient-to-br from-primary/20 to-secondary/10",
                          borderGradient: "bg-gradient-to-br from-primary/50 to-secondary/30",
                          iconBg: "bg-primary/10",
                          iconColor: "text-primary",
                          buttonBg: "bg-primary hover:bg-primary/90",
                        };
                    }
                  };
                  
                  const styles = getGameStyles(game.id);
                  
                  return (
                    <Card 
                      key={game.id}
                      className={`group relative overflow-hidden border-2 ${styles.borderHover} transition-all duration-300 cursor-pointer hover:shadow-2xl hover:scale-[1.02] ${styles.bgGradient}`}
                      onClick={() => navigate(game.path)}
                    >
                      <div className={`absolute inset-0 ${styles.borderGradient} opacity-0 group-hover:opacity-100 transition-opacity`} />
                      <CardHeader className="relative z-10">
                        <div className="flex items-start justify-between mb-4">
                          <div className={`h-16 w-16 rounded-2xl ${styles.iconBg} flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform`}>
                            <GameIcon className={`h-9 w-9 ${styles.iconColor}`} />
                          </div>
                          <Badge variant="secondary" className="font-semibold">
                            Level {game.level}
                          </Badge>
                        </div>
                        <CardTitle className="text-xl mb-2">{game.title}</CardTitle>
                        <CardDescription className="text-sm">
                          {game.description}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="relative z-10 space-y-4">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-muted-foreground">XP Progress</span>
                            <span className="font-semibold">{game.xp} / {game.nextLevelXp}</span>
                          </div>
                          <Progress value={xpProgress} className="h-2" />
                        </div>
                        <Button className={`w-full ${styles.buttonBg} text-white font-semibold shadow-lg group-hover:shadow-xl transition-all`}>
                          Start Game
                          <ArrowRight className="h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform" />
                        </Button>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>

              {/* Enhanced ML Recommendations with Performance Predictions */}
              <div className="mt-8">
                <EnhancedMLRecommendations />
              </div>
            </TabsContent>

            <TabsContent value="content" className="space-y-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-2xl font-bold flex items-center gap-2">
                    <GraduationCap className="h-6 w-6" />
                    Educational Content
                  </h2>
                  <p className="text-muted-foreground">Videos, articles, PDFs, and learning resources</p>
                </div>
                <Button onClick={() => navigate('/content')} variant="outline">
                  <BookOpen className="h-4 w-4 mr-2" />
                  View All
                </Button>
              </div>

              {contentLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : !contentData?.content || contentData.content.length === 0 ? (
                <Card>
                  <CardContent className="py-12 text-center">
                    <GraduationCap className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                    <h3 className="text-xl font-semibold mb-2">No content available</h3>
                    <p className="text-muted-foreground mb-6">
                      Educational content will appear here once admin adds it.
                    </p>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {contentData.content.slice(0, 6).map((item: any) => {
                    const getContentIcon = (type: string) => {
                      switch (type) {
                        case 'video':
                          return <Video className="h-5 w-5 text-red-500" />;
                        case 'article':
                        case 'pdf':
                        case 'text':
                          return <FileText className="h-5 w-5 text-blue-500" />;
                        default:
                          return <FileText className="h-5 w-5" />;
                      }
                    };

                    const getCategoryColor = (category: string) => {
                      switch (category) {
                        case 'Cybersecurity':
                          return 'bg-purple-500/10 text-purple-500 border-purple-500/20';
                        case 'Cyber Ethics':
                          return 'bg-green-500/10 text-green-500 border-green-500/20';
                        case 'IT Laws':
                          return 'bg-amber-500/10 text-amber-500 border-amber-500/20';
                        default:
                          return 'bg-gray-500/10 text-gray-500 border-gray-500/20';
                      }
                    };

                    return (
                      <Card key={item.id} className="group hover:shadow-lg transition-all duration-300">
                        <CardHeader>
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <div className="p-2 rounded-lg bg-muted">
                                  {getContentIcon(item.type)}
                                </div>
                                <Badge variant="outline" className={getCategoryColor(item.category)}>
                                  {item.category}
                                </Badge>
                              </div>
                              <CardTitle className="text-lg mb-1 line-clamp-2">{item.title}</CardTitle>
                              {item.description && (
                                <CardDescription className="line-clamp-2 mt-1">
                                  {item.description}
                                </CardDescription>
                              )}
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <div className="flex gap-2">
                            {item.url && (
                              <Button
                                variant="default"
                                className="flex-1"
                                onClick={() => window.open(item.url, '_blank')}
                              >
                                {item.type === 'video' ? (
                                  <>
                                    <Play className="h-4 w-4 mr-2" />
                                    Watch
                                  </>
                                ) : (
                                  <>
                                    <ExternalLink className="h-4 w-4 mr-2" />
                                    View
                                  </>
                                )}
                              </Button>
                            )}
                            {item.file_path && (
                              <Button
                                variant="outline"
                                size="icon"
                                onClick={() => {
                                  const fileUrl = `${import.meta.env.VITE_API_URL || 'http://localhost:3000'}${item.file_path}`;
                                  window.open(fileUrl, '_blank');
                                }}
                                title="Download"
                              >
                                <Download className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}

              {contentData?.content && contentData.content.length > 6 && (
                <div className="text-center pt-4">
                  <Button onClick={() => navigate('/content')} variant="outline" size="lg">
                    View All {contentData.content.length} Items
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </div>
              )}
            </TabsContent>

            <TabsContent value="analytics" className="space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <TrendingUp className="h-5 w-5" />
                      Progress Over Time
                    </CardTitle>
                    <CardDescription>Your weekly performance improvement</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {progressData.length > 0 ? (
                    <ChartContainer config={chartConfig} className="h-[300px]">
                      <AreaChart data={progressData}>
                        <defs>
                          <linearGradient id="fillScore" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <XAxis dataKey="week" />
                        <YAxis />
                        <ChartTooltip content={<ChartTooltipContent />} />
                        <Area 
                          type="monotone" 
                          dataKey="score" 
                          stroke="hsl(var(--primary))" 
                          fill="url(#fillScore)"
                          strokeWidth={2}
                        />
                      </AreaChart>
                    </ChartContainer>
                    ) : (
                      <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                        <div className="text-center">
                          <TrendingUp className="h-12 w-12 mx-auto mb-2 opacity-50" />
                          <p>No progress data yet</p>
                          <p className="text-sm">Start playing games to see your progress over time</p>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <BarChart3 className="h-5 w-5" />
                      Game Performance
                    </CardTitle>
                    <CardDescription>Your scores across different games</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {gamePerformanceData.length > 0 ? (
                    <ChartContainer config={chartConfig} className="h-[300px]">
                      <BarChart data={gamePerformanceData}>
                        <XAxis dataKey="game" />
                        <YAxis />
                        <ChartTooltip content={<ChartTooltipContent />} />
                        <Bar dataKey="score" fill="hsl(var(--primary))" radius={[8, 8, 0, 0]} />
                      </BarChart>
                    </ChartContainer>
                    ) : (
                      <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                        <div className="text-center">
                          <BarChart3 className="h-12 w-12 mx-auto mb-2 opacity-50" />
                          <p>No game performance data yet</p>
                          <p className="text-sm">Complete games to see your scores</p>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Strengths & Weaknesses</CardTitle>
                  <CardDescription>Your performance breakdown by game category</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {gameConfigs.map((gameConfig) => {
                      const gameProgress = stats?.gameProgress?.find(gp => gp.game_id === gameConfig.id);
                      const score = gameProgress ? Math.round(gameProgress.highest_score) : 0;
                      const colorMap: Record<string, string> = {
                        "phishing-detective": "bg-purple-500",
                        "legislation-architect": "bg-green-500",
                        "cyber-judge": "bg-amber-500",
                      };
                      const color = colorMap[gameConfig.id] || "bg-gray-500";
                      
                      return (
                        <div key={gameConfig.id} className="space-y-2">
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-medium">{gameConfig.title}</span>
                            <span className="text-sm font-bold">{score}%</span>
                        </div>
                        <div className="relative h-3 bg-muted rounded-full overflow-hidden">
                          <div 
                              className={`h-full ${color} rounded-full transition-all duration-500`}
                              style={{ width: `${score}%` }}
                          />
                          </div>
                        </div>
                      );
                    })}
                    {(!stats?.gameProgress || stats.gameProgress.length === 0) && (
                      <div className="text-center text-sm text-muted-foreground py-4">
                        No game data yet. Start playing to see your performance!
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              <div className="grid gap-4 md:grid-cols-3">
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium">Badges Collection</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-3 gap-3">
                      {userBadges.length > 0 ? (
                        userBadges.map((badge, index) => (
                        <div
                          key={index}
                            className={`aspect-square rounded-xl ${badge.color} flex items-center justify-center opacity-100 transition-opacity`}
                        >
                          <div className="text-white">
                            {badge.icon}
                          </div>
                        </div>
                        ))
                      ) : (
                        <div className="col-span-3 text-center text-sm text-muted-foreground py-4">
                          No badges earned yet. Start playing to earn achievements!
                        </div>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-3 text-center">
                      {userBadges.length} badge{userBadges.length !== 1 ? 's' : ''} earned
                    </p>
                  </CardContent>
                </Card>

                <Card className="md:col-span-2">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Award className="h-5 w-5" />
                      Recent Achievements
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {stats?.badges && stats.badges.length > 0 ? (
                        stats.badges.slice(0, 3).map((badge) => {
                          const iconMap: Record<string, React.ReactNode> = {
                            'Award': <Award className="h-5 w-5 text-yellow-500" />,
                            'Shield': <Shield className="h-5 w-5 text-purple-500" />,
                            'Scale': <Scale className="h-5 w-5 text-green-500" />,
                            'Gavel': <Gavel className="h-5 w-5 text-amber-500" />,
                            'Target': <Target className="h-5 w-5 text-blue-500" />,
                            'Trophy': <Trophy className="h-5 w-5 text-yellow-600" />,
                          };
                          const icon = iconMap[badge.icon] || <Award className="h-5 w-5 text-primary" />;
                          
                          // Format time ago
                          const earnedDate = new Date(badge.earned_at);
                          const now = new Date();
                          const diffTime = Math.abs(now.getTime() - earnedDate.getTime());
                          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                          const timeAgo = diffDays === 0 ? "Today" : 
                                         diffDays === 1 ? "1 day ago" : 
                                         diffDays < 7 ? `${diffDays} days ago` :
                                         diffDays < 30 ? `${Math.floor(diffDays / 7)} week${Math.floor(diffDays / 7) > 1 ? 's' : ''} ago` :
                                         `${Math.floor(diffDays / 30)} month${Math.floor(diffDays / 30) > 1 ? 's' : ''} ago`;

                          return (
                            <div key={badge.id} className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                          <div className="p-2 rounded-lg bg-background">
                                {icon}
                          </div>
                          <div className="flex-1">
                                <p className="font-semibold text-sm">{badge.name}</p>
                                <p className="text-xs text-muted-foreground">{badge.description}</p>
                              </div>
                              <span className="text-xs text-muted-foreground">{timeAgo}</span>
                          </div>
                          );
                        })
                      ) : (
                        <div className="text-center text-sm text-muted-foreground py-4">
                          No achievements yet. Start playing games to earn badges!
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="leaderboard" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Trophy className="h-5 w-5 text-warning" />
                    Global Leaderboard
                  </CardTitle>
                  <CardDescription>Top performers this month</CardDescription>
                </CardHeader>
                <CardContent>
                  {leaderboardLoading ? (
                    <div className="flex items-center justify-center py-8">
                      <Loader2 className="h-6 w-6 animate-spin text-primary" />
                    </div>
                  ) : (
                  <div className="space-y-3">
                      {leaderboard.length > 0 ? (
                        leaderboard.map((player) => (
                      <div
                        key={player.rank}
                        className={`flex items-center gap-4 p-4 rounded-lg border-2 transition-all ${
                          player.name === "You"
                            ? "bg-primary/10 border-primary/50 shadow-lg"
                            : "bg-card border-border hover:border-primary/30"
                        }`}
                      >
                        <div className="flex items-center gap-3 flex-1">
                          <div className="flex items-center justify-center w-10 h-10 rounded-full bg-muted font-bold">
                            {player.badge || `#${player.rank}`}
                          </div>
                          <div className="flex-1">
                            <p className="font-semibold">{player.name}</p>
                            <p className="text-sm text-muted-foreground">{player.xp.toLocaleString()} XP</p>
                          </div>
                        </div>
                        {player.rank <= 3 && (
                          <Badge variant={player.rank === 1 ? "default" : "secondary"}>
                            Top {player.rank}
                          </Badge>
                        )}
                      </div>
                        ))
                      ) : (
                        <div className="text-center text-muted-foreground py-8">
                          No leaderboard data available
                        </div>
                      )}
                  </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
};

export default Index;
