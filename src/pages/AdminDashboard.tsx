import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAdmin } from "@/contexts/AdminContext";
import { adminApi } from "@/lib/api";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  Users, BarChart3, TrendingUp, Clock, Target, FileText, Video, Upload,
  Trash2, Edit, LogOut, Shield, Loader2, X, Plus
} from "lucide-react";
import { toast } from "sonner";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Line, LineChart, XAxis, YAxis, Bar, BarChart } from "recharts";

const AdminDashboard = () => {
  const { admin, logout } = useAdmin();
  const queryClient = useQueryClient();
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [contentFormOpen, setContentFormOpen] = useState(false);
  const [editingContent, setEditingContent] = useState<any>(null);

  // Fetch users
  const { data: usersData, isLoading: usersLoading } = useQuery({
    queryKey: ['adminUsers'],
    queryFn: () => adminApi.getUsers(),
  });

  // Fetch user analytics
  const { data: userAnalytics, isLoading: analyticsLoading } = useQuery({
    queryKey: ['adminUserAnalytics', selectedUserId],
    queryFn: () => adminApi.getUserAnalytics(selectedUserId!),
    enabled: !!selectedUserId,
  });

  // Fetch content
  const { data: contentData, isLoading: contentLoading } = useQuery({
    queryKey: ['adminContent'],
    queryFn: () => adminApi.getContent(),
  });

  // Delete content mutation
  const deleteContentMutation = useMutation({
    mutationFn: (id: number) => adminApi.deleteContent(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminContent'] });
      toast.success('Content deleted successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to delete content');
    },
  });

  const users = usersData?.users || [];
  const content = contentData?.content || [];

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
              <Shield className="h-7 w-7 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">Admin Dashboard</h1>
              <p className="text-sm text-muted-foreground">{admin?.email}</p>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={logout} title="Logout">
            <LogOut className="h-5 w-5" />
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <Tabs defaultValue="analytics" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-8 bg-muted/50 p-1">
            <TabsTrigger value="analytics" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              User Analytics
            </TabsTrigger>
            <TabsTrigger value="content" className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Content Management
            </TabsTrigger>
          </TabsList>

          {/* User Analytics Tab */}
          <TabsContent value="analytics" className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2">
              {/* Users List */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5" />
                    All Users
                  </CardTitle>
                  <CardDescription>Select a user to view detailed analytics</CardDescription>
                </CardHeader>
                <CardContent>
                  {usersLoading ? (
                    <div className="flex items-center justify-center py-8">
                      <Loader2 className="h-6 w-6 animate-spin text-primary" />
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-[600px] overflow-y-auto">
                      {users.map((user: any) => (
                        <div
                          key={user.id}
                          onClick={() => setSelectedUserId(user.id)}
                          className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                            selectedUserId === user.id
                              ? "bg-primary/10 border-primary/50"
                              : "bg-card border-border hover:border-primary/30"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="font-semibold">{user.username}</p>
                              <p className="text-sm text-muted-foreground">{user.email}</p>
                            </div>
                            <div className="text-right">
                              <p className="font-bold">{user.total_xp} XP</p>
                              <p className="text-xs text-muted-foreground">Level {user.level}</p>
                            </div>
                          </div>
                          <div className="mt-2 flex gap-4 text-xs text-muted-foreground">
                            <span>Games: {user.games_played}</span>
                            <span>Score: {Math.round(user.average_score)}%</span>
                            <span>Badges: {user.badges_earned}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* User Details */}
              <Card>
                <CardHeader>
                  <CardTitle>User Analytics</CardTitle>
                  <CardDescription>
                    {selectedUserId ? "Detailed analytics for selected user" : "Select a user to view analytics"}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {!selectedUserId ? (
                    <div className="flex items-center justify-center py-12 text-muted-foreground">
                      <p>Select a user from the list to view their analytics</p>
                    </div>
                  ) : analyticsLoading ? (
                    <div className="flex items-center justify-center py-8">
                      <Loader2 className="h-6 w-6 animate-spin text-primary" />
                    </div>
                  ) : userAnalytics ? (
                    <div className="space-y-6">
                      {/* Stats */}
                      <div className="grid grid-cols-2 gap-4">
                        <div className="p-3 rounded-lg bg-muted/50">
                          <p className="text-xs text-muted-foreground">Total Playtime</p>
                          <p className="text-2xl font-bold">
                            {Math.round((userAnalytics.totalPlaytime || 0) / 60)} min
                          </p>
                        </div>
                        <div className="p-3 rounded-lg bg-muted/50">
                          <p className="text-xs text-muted-foreground">Total Attempts</p>
                          <p className="text-2xl font-bold">{userAnalytics.totalAttempts || 0}</p>
                        </div>
                      </div>

                      {/* Improvement Graph */}
                      {userAnalytics.improvementData && userAnalytics.improvementData.length > 0 && (
                        <div>
                          <h3 className="font-semibold mb-2">Score Improvement Over Time</h3>
                          <ChartContainer config={chartConfig} className="h-[200px]">
                            <LineChart data={userAnalytics.improvementData}>
                              <XAxis dataKey="attempt" />
                              <YAxis />
                              <ChartTooltip content={<ChartTooltipContent />} />
                              <Line type="monotone" dataKey="score" stroke="hsl(var(--primary))" strokeWidth={2} />
                            </LineChart>
                          </ChartContainer>
                        </div>
                      )}

                      {/* Game Progress */}
                      <div>
                        <h3 className="font-semibold mb-2">Game Progress</h3>
                        <div className="space-y-2">
                          {userAnalytics.gameProgress?.map((gp: any) => (
                            <div key={gp.game_id} className="p-2 rounded bg-muted/50">
                              <p className="font-medium text-sm">{gp.game_id}</p>
                              <div className="flex gap-4 text-xs text-muted-foreground mt-1">
                                <span>Plays: {gp.times_played}</span>
                                <span>High Score: {Math.round(gp.highest_score)}%</span>
                                <span>XP: {gp.xp}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center text-muted-foreground py-8">
                      No analytics data available
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Content Management Tab */}
          <TabsContent value="content" className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold">Content Management</h2>
                <p className="text-muted-foreground">Manage educational content for users</p>
              </div>
              <Button onClick={() => setContentFormOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Add Content
              </Button>
            </div>

            {/* Content Form Modal */}
            {contentFormOpen && (
              <ContentForm
                content={editingContent}
                onClose={() => {
                  setContentFormOpen(false);
                  setEditingContent(null);
                }}
                onSuccess={() => {
                  queryClient.invalidateQueries({ queryKey: ['adminContent'] });
                  setContentFormOpen(false);
                  setEditingContent(null);
                }}
              />
            )}

            {/* Content List */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {contentLoading ? (
                <div className="col-span-full flex items-center justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                </div>
              ) : content.length === 0 ? (
                <div className="col-span-full text-center text-muted-foreground py-8">
                  No content available. Add your first content item!
                </div>
              ) : (
                content.map((item: any) => (
                  <Card key={item.id}>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <CardTitle className="text-lg">{item.title}</CardTitle>
                          <CardDescription className="mt-1">{item.category}</CardDescription>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              setEditingContent(item);
                              setContentFormOpen(true);
                            }}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => deleteContentMutation.mutate(item.id)}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm">
                          {item.type === 'video' && <Video className="h-4 w-4" />}
                          {item.type === 'article' && <FileText className="h-4 w-4" />}
                          {item.type === 'pdf' && <FileText className="h-4 w-4" />}
                          {item.type === 'text' && <FileText className="h-4 w-4" />}
                          <span className="capitalize">{item.type}</span>
                        </div>
                        {item.description && (
                          <p className="text-sm text-muted-foreground line-clamp-2">{item.description}</p>
                        )}
                        {item.url && (
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-primary hover:underline"
                          >
                            View Content →
                          </a>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

// Content Form Component
const ContentForm = ({ content, onClose, onSuccess }: { content?: any; onClose: () => void; onSuccess: () => void }) => {
  const [formData, setFormData] = useState({
    title: content?.title || '',
    description: content?.description || '',
    type: content?.type || 'video',
    url: content?.url || '',
    category: content?.category || 'Cybersecurity',
  });
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('title', formData.title);
      formDataToSend.append('description', formData.description);
      formDataToSend.append('type', formData.type);
      formDataToSend.append('category', formData.category);
      if (formData.url) {
        formDataToSend.append('url', formData.url);
      }
      if (file) {
        formDataToSend.append('file', file);
      }

      if (content) {
        await adminApi.updateContent(content.id, formDataToSend);
        toast.success('Content updated successfully');
      } else {
        await adminApi.createContent(formDataToSend);
        toast.success('Content created successfully');
      }
      onSuccess();
    } catch (error: any) {
      toast.error(error.message || 'Failed to save content');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>{content ? 'Edit Content' : 'Add New Content'}</CardTitle>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Title *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="type">Type *</Label>
                <Select
                  value={formData.type}
                  onValueChange={(value) => setFormData({ ...formData, type: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="video">Video (YouTube)</SelectItem>
                    <SelectItem value="article">Article</SelectItem>
                    <SelectItem value="pdf">PDF</SelectItem>
                    <SelectItem value="text">Text</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="category">Category *</Label>
                <Select
                  value={formData.category}
                  onValueChange={(value) => setFormData({ ...formData, category: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Cybersecurity">Cybersecurity</SelectItem>
                    <SelectItem value="Cyber Ethics">Cyber Ethics</SelectItem>
                    <SelectItem value="IT Laws">IT Laws</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {formData.type === 'video' && (
              <div className="space-y-2">
                <Label htmlFor="url">YouTube URL *</Label>
                <Input
                  id="url"
                  type="url"
                  placeholder="https://www.youtube.com/watch?v=..."
                  value={formData.url}
                  onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                  required
                />
              </div>
            )}

            {(formData.type === 'article' || formData.type === 'pdf' || formData.type === 'text') && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="url">URL (optional)</Label>
                  <Input
                    id="url"
                    type="url"
                    placeholder="https://example.com/article"
                    value={formData.url}
                    onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="file">Upload File</Label>
                  <Input
                    id="file"
                    type="file"
                    accept={formData.type === 'pdf' ? '.pdf' : formData.type === 'article' ? '.txt,.md,.html' : '.txt'}
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                  />
                </div>
              </>
            )}

            <div className="flex gap-2 justify-end">
              <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  'Save Content'
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminDashboard;

