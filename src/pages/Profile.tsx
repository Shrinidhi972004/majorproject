import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { api } from "@/lib/api";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  User, Mail, Calendar, Shield, Scale, Gavel, 
  Trophy, Award, Target, Flame, ArrowLeft, 
  Edit2, Save, X, Loader2, BarChart3, Play, LogOut
} from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

const Profile = () => {
  const navigate = useNavigate();
  const { user: authUser, logout } = useAuth();
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [username, setUsername] = useState("");

  const { data: profile, isLoading: profileLoading } = useQuery({
    queryKey: ['userProfile'],
    queryFn: () => api.getUserProfile(),
  });

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['userStats'],
    queryFn: () => api.getUserStats(),
  });

  const updateUsernameMutation = useMutation({
    mutationFn: (newUsername: string) => api.updateProfile(newUsername),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userProfile'] });
      queryClient.invalidateQueries({ queryKey: ['userStats'] });
      setIsEditing(false);
      toast.success('Username updated successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to update username');
    },
  });

  const handleEdit = () => {
    setUsername(profile?.user?.username || "");
    setIsEditing(true);
  };

  const handleSave = () => {
    if (!username.trim() || username.length < 3) {
      toast.error('Username must be at least 3 characters');
      return;
    }
    updateUsernameMutation.mutate(username);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setUsername("");
  };

  if (profileLoading || statsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const user = profile?.user || authUser;
  const totalXP = user?.total_xp || 0;
  const currentLevel = user?.level || 1;
  
  // Calculate XP needed for next level
  // Level 1: 0-999 XP, Level 2: 1000-1999 XP, Level 3: 2000-2999 XP, etc.
  const xpForCurrentLevel = (currentLevel - 1) * 1000;
  const xpForNextLevel = currentLevel * 1000;
  const xpProgress = totalXP > 0 
    ? Math.min(100, ((totalXP - xpForCurrentLevel) / (xpForNextLevel - xpForCurrentLevel)) * 100)
    : 0;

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

  const gameConfigs = [
    { id: "phishing-detective", title: "Phishing Detective", icon: Shield, color: "purple" },
    { id: "legislation-architect", title: "Legislation Architect", icon: Scale, color: "green" },
    { id: "cyber-judge", title: "Cyber Judge", icon: Gavel, color: "amber" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      {/* Header */}
      <header className="border-b border-border/50 bg-card/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('/')}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-xl font-bold text-foreground">User Profile</h1>
              <p className="text-sm text-muted-foreground">Manage your account and view your progress</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto space-y-6">
          {/* Profile Header Card */}
          <Card className="border-2 border-primary/20">
            <CardContent className="pt-6">
              <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
                <Avatar className="h-24 w-24 border-4 border-primary/20">
                  <AvatarFallback className="text-2xl bg-gradient-to-br from-primary to-secondary text-primary-foreground">
                    {user?.username?.charAt(0).toUpperCase() || 'U'}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 space-y-4">
                  <div>
                    {isEditing ? (
                      <div className="space-y-2">
                        <Label htmlFor="username">Username</Label>
                        <div className="flex gap-2">
                          <Input
                            id="username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className="max-w-xs"
                            minLength={3}
                            maxLength={20}
                          />
                          <Button
                            size="sm"
                            onClick={handleSave}
                            disabled={updateUsernameMutation.isPending}
                          >
                            {updateUsernameMutation.isPending ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Save className="h-4 w-4" />
                            )}
                          </Button>
                          <Button size="sm" variant="outline" onClick={handleCancel}>
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <h2 className="text-3xl font-bold">{user?.username || 'User'}</h2>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={handleEdit}
                        >
                          <Edit2 className="h-4 w-4" />
                        </Button>
                      </div>
                    )}
                    <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Mail className="h-4 w-4" />
                        <span>{user?.email}</span>
                      </div>
                      {user?.created_at && (
                        <div className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          <span>Joined {format(new Date(user.created_at), 'MMM yyyy')}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <Badge variant="secondary" className="text-sm px-3 py-1">
                      Level {currentLevel}
                    </Badge>
                    <div className="flex items-center gap-2">
                      <Flame className="h-4 w-4 text-warning" />
                      <span className="font-semibold">{totalXP.toLocaleString()} XP</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Level Progress */}
          <Card>
            <CardHeader>
              <CardTitle>Level Progress</CardTitle>
              <CardDescription>Progress to Level {currentLevel + 1}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Current XP</span>
                  <span className="font-semibold">{totalXP.toLocaleString()} / {xpForNextLevel.toLocaleString()} XP</span>
                </div>
                <Progress value={xpProgress} className="h-3" />
                <p className="text-xs text-muted-foreground text-center">
                  {xpForNextLevel - totalXP} XP needed for next level
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Stats Grid */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Games Played</CardTitle>
                  <Play className="h-4 w-4 text-primary" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stats?.user?.games_played || 0}</div>
                <p className="text-xs text-muted-foreground mt-1">Total games completed</p>
              </CardContent>
            </Card>

            <Card>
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

            <Card>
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

            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Total XP</CardTitle>
                  <Trophy className="h-4 w-4 text-accent" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{totalXP.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground mt-1">Experience points</p>
              </CardContent>
            </Card>
          </div>

          {/* Game Progress */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Game Progress
              </CardTitle>
              <CardDescription>Your progress across all games</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {gameConfigs.map((gameConfig) => {
                  const progress = stats?.gameProgress?.find(gp => gp.game_id === gameConfig.id);
                  if (!progress) return null;
                  
                  const GameIcon = gameConfig.icon;
                  const xpProgress = progress.next_level_xp > 0 
                    ? (progress.xp / progress.next_level_xp) * 100 
                    : 0;

                  const colorClasses: Record<string, { bg: string; text: string }> = {
                    purple: { bg: 'bg-purple-500/10', text: 'text-purple-500' },
                    green: { bg: 'bg-green-500/10', text: 'text-green-500' },
                    amber: { bg: 'bg-amber-500/10', text: 'text-amber-500' },
                  };
                  const colors = colorClasses[gameConfig.color] || colorClasses.purple;

                  return (
                    <div key={gameConfig.id} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-lg ${colors.bg}`}>
                            <GameIcon className={`h-5 w-5 ${colors.text}`} />
                          </div>
                          <div>
                            <p className="font-semibold">{gameConfig.title}</p>
                            <p className="text-xs text-muted-foreground">
                              Level {progress.level} • {progress.times_played} games played
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold">{progress.xp} / {progress.next_level_xp} XP</p>
                          <p className="text-xs text-muted-foreground">
                            High Score: {Math.round(progress.highest_score)}%
                          </p>
                        </div>
                      </div>
                      <Progress value={xpProgress} className="h-2" />
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Badges */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="h-5 w-5" />
                Badges & Achievements
              </CardTitle>
              <CardDescription>Your earned achievements</CardDescription>
            </CardHeader>
            <CardContent>
              {stats?.badges && stats.badges.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {stats.badges.map((badge) => (
                    <div
                      key={badge.id}
                      className={`p-4 rounded-lg ${badgeColors[badge.color] || 'bg-gray-500'} text-white space-y-2`}
                    >
                      <div className="flex justify-center">
                        {badgeIcons[badge.icon] || <Award className="h-8 w-8" />}
                      </div>
                      <div className="text-center">
                        <p className="font-semibold text-sm">{badge.name}</p>
                        <p className="text-xs opacity-90">{badge.description}</p>
                        <p className="text-xs opacity-75 mt-1">
                          {format(new Date(badge.earned_at), 'MMM yyyy')}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Award className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>No badges earned yet. Start playing games to earn achievements!</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Account Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Account Actions</CardTitle>
              <CardDescription>Manage your account settings</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Button variant="outline" className="w-full justify-start" onClick={logout}>
                  <LogOut className="h-4 w-4 mr-2" />
                  Sign Out
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default Profile;

