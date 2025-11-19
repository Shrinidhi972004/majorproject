import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { api } from "@/lib/api";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  BookOpen, Video, FileText, ArrowLeft, LogOut, User, Loader2,
  ExternalLink, Download, Play
} from "lucide-react";
import { format } from "date-fns";

const Content = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>(undefined);

  const { data: contentData, isLoading: contentLoading } = useQuery({
    queryKey: ['content', selectedCategory],
    queryFn: () => api.getContent(selectedCategory),
  });

  const content = contentData?.content || [];

  const categories = [
    { id: undefined, name: 'All', icon: BookOpen },
    { id: 'Cybersecurity', name: 'Cybersecurity', icon: BookOpen },
    { id: 'Cyber Ethics', name: 'Cyber Ethics', icon: BookOpen },
    { id: 'IT Laws', name: 'IT Laws', icon: BookOpen },
  ];

  const getContentIcon = (type: string) => {
    switch (type) {
      case 'video':
        return <Video className="h-5 w-5" />;
      case 'article':
      case 'pdf':
      case 'text':
        return <FileText className="h-5 w-5" />;
      default:
        return <FileText className="h-5 w-5" />;
    }
  };

  const getContentColor = (type: string) => {
    switch (type) {
      case 'video':
        return 'text-red-500 bg-red-500/10';
      case 'article':
        return 'text-blue-500 bg-blue-500/10';
      case 'pdf':
        return 'text-purple-500 bg-purple-500/10';
      case 'text':
        return 'text-green-500 bg-green-500/10';
      default:
        return 'text-gray-500 bg-gray-500/10';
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

  const extractYouTubeId = (url: string) => {
    if (!url) return null;
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      {/* Header */}
      <header className="border-b border-border/50 bg-card/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('/')} title="Back to Dashboard">
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-lg">
              <BookOpen className="h-7 w-7 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">Educational Content</h1>
              <p className="text-sm text-muted-foreground">
                {user?.username ? `${user.username} • ` : ''}Learn and grow
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('/profile')} title="Profile">
              <User className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="icon" onClick={logout} title="Logout">
              <LogOut className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto space-y-8">
          {/* Category Filter */}
          <Tabs value={selectedCategory || 'all'} onValueChange={(value) => setSelectedCategory(value === 'all' ? undefined : value)}>
            <TabsList className="grid w-full grid-cols-4 mb-8 bg-muted/50 p-1">
              {categories.map((cat) => (
                <TabsTrigger key={cat.id || 'all'} value={cat.id || 'all'} className="flex items-center gap-2">
                  <cat.icon className="h-4 w-4" />
                  {cat.name}
                </TabsTrigger>
              ))}
            </TabsList>

            <TabsContent value={selectedCategory || 'all'} className="space-y-6">
              {contentLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : content.length === 0 ? (
                <Card>
                  <CardContent className="py-12 text-center">
                    <BookOpen className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                    <p className="text-lg font-semibold mb-2">No content available</p>
                    <p className="text-muted-foreground">
                      {selectedCategory 
                        ? `No content found in ${selectedCategory} category.`
                        : 'No educational content has been added yet.'}
                    </p>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {content.map((item: any) => {
                    const isVideo = item.type === 'video';
                    const youtubeId = isVideo ? extractYouTubeId(item.url) : null;
                    const videoEmbedUrl = youtubeId ? `https://www.youtube.com/embed/${youtubeId}` : null;

                    return (
                      <Card key={item.id} className="group hover:shadow-lg transition-all duration-300">
                        <CardHeader>
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <div className={`p-2 rounded-lg ${getContentColor(item.type)}`}>
                                  {getContentIcon(item.type)}
                                </div>
                                <Badge variant="outline" className={getCategoryColor(item.category)}>
                                  {item.category}
                                </Badge>
                              </div>
                              <CardTitle className="text-lg mb-1">{item.title}</CardTitle>
                              {item.description && (
                                <CardDescription className="line-clamp-2">
                                  {item.description}
                                </CardDescription>
                              )}
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          {/* Video Embed */}
                          {isVideo && videoEmbedUrl && (
                            <div className="aspect-video rounded-lg overflow-hidden bg-muted">
                              <iframe
                                src={videoEmbedUrl}
                                title={item.title}
                                className="w-full h-full"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                              />
                            </div>
                          )}

                          {/* File Preview */}
                          {item.file_path && (
                            <div className="p-4 rounded-lg bg-muted/50 flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <FileText className="h-5 w-5 text-muted-foreground" />
                                <span className="text-sm font-medium">File Available</span>
                              </div>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  const fileUrl = `${import.meta.env.VITE_API_URL || 'http://localhost:3000'}${item.file_path}`;
                                  window.open(fileUrl, '_blank');
                                }}
                              >
                                <Download className="h-4 w-4 mr-2" />
                                Download
                              </Button>
                            </div>
                          )}

                          {/* Action Buttons */}
                          <div className="flex gap-2">
                            {item.url && (
                              <Button
                                variant="default"
                                className="flex-1"
                                onClick={() => window.open(item.url, '_blank')}
                              >
                                {isVideo ? (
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
                          </div>

                          <p className="text-xs text-muted-foreground">
                            Added {format(new Date(item.created_at), "MMM dd, yyyy")}
                          </p>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
};

export default Content;

