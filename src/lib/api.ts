const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export interface User {
  id: number;
  email: string;
  username: string;
  total_xp: number;
  level: number;
  games_played?: number;
  average_score?: number;
  badges_earned?: number;
}

export interface AuthResponse {
  message: string;
  token: string;
  user: User;
}

export interface GameProgress {
  game_id: string;
  level: number;
  xp: number;
  next_level_xp: number;
  highest_score: number;
  times_played: number;
}

export interface UserStats {
  user: User;
  gameProgress: GameProgress[];
  recentSessions: Array<{
    game_id: string;
    score: number;
    xp_earned: number;
    created_at: string;
  }>;
  badges: Array<{
    id: number;
    name: string;
    description: string;
    icon: string;
    color: string;
    earned_at: string;
  }>;
}

class ApiClient {
  private getToken(): string | null {
    return localStorage.getItem('token');
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const token = this.getToken();
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Request failed' }));
      throw new Error(error.error || `HTTP error! status: ${response.status}`);
    }

    return response.json();
  }

  // Auth endpoints
  async register(email: string, username: string, password: string): Promise<AuthResponse> {
    return this.request<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, username, password }),
    });
  }

  async login(email: string, password: string): Promise<AuthResponse> {
    return this.request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  async verify(): Promise<{ user: User }> {
    return this.request<{ user: User }>('/auth/verify');
  }

  // User endpoints
  async getUserProfile(): Promise<{ user: User & { created_at: string } }> {
    return this.request<{ user: User & { created_at: string } }>('/users/profile');
  }

  async updateProfile(username: string): Promise<{ user: User & { created_at: string }; message: string }> {
    return this.request<{ user: User & { created_at: string }; message: string }>('/users/profile', {
      method: 'PATCH',
      body: JSON.stringify({ username }),
    });
  }

  async getUserStats(): Promise<UserStats> {
    return this.request<UserStats>('/users/stats');
  }

  async getLeaderboard(limit = 10, offset = 0): Promise<{ leaderboard: Array<User & { rank: number }> }> {
    return this.request<{ leaderboard: Array<User & { rank: number }> }>(`/users/leaderboard?limit=${limit}&offset=${offset}`);
  }

  async getGameProgress(gameId: string): Promise<{
    gameProgress: {
      game_id: string;
      level: number;
      xp: number;
      next_level_xp: number;
      highest_score: number;
      times_played: number;
    } | null;
    completedLevels: number[];
    completedLevelsDetails: Array<{
      level_number: number;
      score: number;
      xp_earned: number;
      completed_at: string;
    }>;
    recentScores: number[];
  }> {
    return this.request(`/users/game-progress/${gameId}`);
  }

  async saveAssessment(
    gameId: string,
    preAssessmentScore: number,
    postAssessmentScore?: number,
    questionsAnswered?: number,
    totalQuestions?: number
  ): Promise<{ message: string }> {
    return this.request('/users/assessment', {
      method: 'POST',
      body: JSON.stringify({
        gameId,
        preAssessmentScore,
        postAssessmentScore,
        questionsAnswered,
        totalQuestions,
      }),
    });
  }

        async completeLevel(
          gameId: string,
          levelNumber: number,
          score: number,
          xpEarned: number
        ): Promise<{ message: string; awardedBadges?: string[] }> {
          return this.request<{ message: string; awardedBadges?: string[] }>('/users/complete-level', {
            method: 'POST',
            body: JSON.stringify({
              gameId,
              levelNumber,
              score,
              xpEarned,
            }),
          });
        }

        async updateGameProgress(
          gameId: string,
          level: number,
          score: number,
          xpEarned: number,
          timeSpent?: number,
          completed?: boolean
        ): Promise<{ message: string; awardedBadges?: string[] }> {
          return this.request<{ message: string; awardedBadges?: string[] }>('/users/game-progress', {
            method: 'POST',
            body: JSON.stringify({
              gameId,
              level,
              score,
              xpEarned,
              timeSpent,
              completed,
            }),
          });
        }

        async getContent(category?: string): Promise<{ content: Array<{
          id: number;
          title: string;
          description: string;
          type: string;
          url: string;
          file_path: string;
          category: string;
          thumbnail_url: string;
          created_at: string;
        }> }> {
          const url = category ? `/users/content?category=${category}` : '/users/content';
          return this.request(url);
        }
}

export const api = new ApiClient();

// Admin API Client
class AdminApiClient {
  private getToken(): string | null {
    return localStorage.getItem('adminToken');
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const token = this.getToken();
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';
    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Request failed' }));
      throw new Error(error.error || `HTTP error! status: ${response.status}`);
    }

    return response.json();
  }

  async login(email: string, password: string): Promise<{ message: string; token: string; admin: { id: string; email: string } }> {
    return this.request('/auth/admin/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  async getUsers(): Promise<{ users: any[] }> {
    return this.request('/admin/users');
  }

  async getUserAnalytics(userId: number): Promise<any> {
    return this.request(`/admin/users/${userId}`);
  }

  async getContent(category?: string): Promise<{ content: any[] }> {
    const url = category ? `/admin/content?category=${category}` : '/admin/content';
    return this.request(url);
  }

  async createContent(formData: FormData): Promise<{ content: any; message: string }> {
    const token = this.getToken();
    const response = await fetch(
      `${import.meta.env.VITE_API_URL || 'http://localhost:3000/api'}/admin/content`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      }
    );

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Request failed' }));
      throw new Error(error.error || `HTTP error! status: ${response.status}`);
    }

    return response.json();
  }

  async updateContent(id: number, formData: FormData): Promise<{ content: any; message: string }> {
    const token = this.getToken();
    const response = await fetch(
      `${import.meta.env.VITE_API_URL || 'http://localhost:3000/api'}/admin/content/${id}`,
      {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      }
    );

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Request failed' }));
      throw new Error(error.error || `HTTP error! status: ${response.status}`);
    }

    return response.json();
  }

  async deleteContent(id: number): Promise<{ message: string }> {
    return this.request(`/admin/content/${id}`, {
      method: 'DELETE',
    });
  }
}

export const adminApi = new AdminApiClient();

