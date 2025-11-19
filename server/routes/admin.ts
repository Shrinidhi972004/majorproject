import { Router, Response } from 'express';
import { db } from '../db/database.js';
import { authenticateAdmin, AdminRequest } from '../middleware/adminAuth.js';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = Router();

// Configure multer for file uploads
const uploadDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({ 
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
});

// ========== USER ANALYTICS ==========

// Get all users with analytics
router.get('/users', authenticateAdmin, async (req: AdminRequest, res: Response) => {
  try {
    const users = await db.all<{
      id: number;
      username: string;
      email: string;
      total_xp: number;
      level: number;
      games_played: number;
      average_score: number;
      badges_earned: number;
      created_at: string;
    }>(
      `SELECT id, username, email, total_xp, level, games_played, average_score, badges_earned, created_at 
       FROM users 
       ORDER BY total_xp DESC`
    );

    // Get detailed analytics for each user
    const usersWithAnalytics = await Promise.all(
      users.map(async (user) => {
        // Get game progress
        const gameProgress = await db.all<{
          game_id: string;
          times_played: number;
          highest_score: number;
          xp: number;
        }>(
          'SELECT game_id, times_played, highest_score, xp FROM game_progress WHERE user_id = ?',
          [user.id]
        );

        // Get game sessions for playtime calculation
        const sessions = await db.all<{
          time_spent: number;
          created_at: string;
        }>(
          'SELECT time_spent, created_at FROM game_sessions WHERE user_id = ?',
          [user.id]
        );

        const totalPlaytime = sessions.reduce((sum, s) => sum + (s.time_spent || 0), 0);

        // Get assessment results (from game sessions)
        const assessmentResults = await db.all<{
          game_id: string;
          score: number;
          created_at: string;
        }>(
          'SELECT game_id, score, created_at FROM game_sessions WHERE user_id = ? ORDER BY created_at DESC',
          [user.id]
        );

        // Calculate improvement over time
        const improvementData = sessions
          .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
          .map((session, index) => ({
            date: session.created_at,
            attempt: index + 1,
            score: 0, // Will be populated from game_sessions if available
          }));

        return {
          ...user,
          gameProgress,
          totalPlaytime,
          totalAttempts: sessions.length,
          assessmentResults,
          improvementData,
        };
      })
    );

    res.json({ users: usersWithAnalytics });
  } catch (error) {
    console.error('Get users analytics error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get detailed analytics for a specific user
router.get('/users/:userId', authenticateAdmin, async (req: AdminRequest, res: Response) => {
  try {
    const userId = parseInt(req.params.userId);

    const user = await db.get<{
      id: number;
      username: string;
      email: string;
      total_xp: number;
      level: number;
      games_played: number;
      average_score: number;
      badges_earned: number;
      created_at: string;
    }>(
      'SELECT id, username, email, total_xp, level, games_played, average_score, badges_earned, created_at FROM users WHERE id = ?',
      [userId]
    );

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Get game progress
    const gameProgress = await db.all<{
      game_id: string;
      times_played: number;
      highest_score: number;
      xp: number;
      level: number;
    }>(
      'SELECT game_id, times_played, highest_score, xp, level FROM game_progress WHERE user_id = ?',
      [userId]
    );

    // Get all game sessions
    const sessions = await db.all<{
      id: number;
      game_id: string;
      level: number;
      score: number;
      xp_earned: number;
      time_spent: number;
      completed: number;
      created_at: string;
    }>(
      'SELECT id, game_id, level, score, xp_earned, time_spent, completed, created_at FROM game_sessions WHERE user_id = ? ORDER BY created_at DESC',
      [userId]
    );

    // Get completed levels
    const completedLevels = await db.all<{
      game_id: string;
      level_number: number;
      score: number;
      xp_earned: number;
      completed_at: string;
    }>(
      'SELECT game_id, level_number, score, xp_earned, completed_at FROM completed_levels WHERE user_id = ? ORDER BY completed_at DESC',
      [userId]
    );

    // Calculate improvement graph data
    const improvementData = sessions.map((session, index) => ({
      date: session.created_at,
      attempt: index + 1,
      score: session.score,
      gameId: session.game_id,
    }));

    const totalPlaytime = sessions.reduce((sum, s) => sum + (s.time_spent || 0), 0);

    res.json({
      user,
      gameProgress,
      sessions,
      completedLevels,
      improvementData,
      totalPlaytime,
      totalAttempts: sessions.length,
    });
  } catch (error) {
    console.error('Get user analytics error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ========== CONTENT MANAGEMENT ==========

// Get all content
router.get('/content', authenticateAdmin, async (req: AdminRequest, res: Response) => {
  try {
    const category = req.query.category as string | undefined;
    
    let query = 'SELECT * FROM content';
    const params: any[] = [];
    
    if (category) {
      query += ' WHERE category = ?';
      params.push(category);
    }
    
    query += ' ORDER BY created_at DESC';

    const content = await db.all(query, params);
    res.json({ content });
  } catch (error) {
    console.error('Get content error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create content (YouTube video, article, PDF, text)
router.post('/content', authenticateAdmin, upload.single('file'), async (req: AdminRequest, res: Response) => {
  try {
    const { title, description, type, url, category } = req.body;

    if (!title || !type || !category) {
      return res.status(400).json({ error: 'Title, type, and category are required' });
    }

    if (type === 'video' && !url) {
      return res.status(400).json({ error: 'URL is required for video content' });
    }

    if ((type === 'pdf' || type === 'article') && !req.file && !url) {
      return res.status(400).json({ error: 'File or URL is required for PDF/article content' });
    }

    const filePath = req.file ? `/uploads/${req.file.filename}` : null;

    const result = await db.run(
      `INSERT INTO content (title, description, type, url, file_path, category, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)`,
      [title, description || null, type, url || null, filePath, category]
    );

    const newContent = await db.get(
      'SELECT * FROM content WHERE id = ?',
      [result.lastID]
    );

    res.status(201).json({ content: newContent, message: 'Content created successfully' });
  } catch (error) {
    console.error('Create content error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update content
router.put('/content/:id', authenticateAdmin, upload.single('file'), async (req: AdminRequest, res: Response) => {
  try {
    const contentId = parseInt(req.params.id);
    const { title, description, type, url, category } = req.body;

    // Get existing content
    const existing = await db.get('SELECT * FROM content WHERE id = ?', [contentId]);
    if (!existing) {
      return res.status(404).json({ error: 'Content not found' });
    }

    const filePath = req.file ? `/uploads/${req.file.filename}` : existing.file_path;

    await db.run(
      `UPDATE content 
       SET title = ?, description = ?, type = ?, url = ?, file_path = ?, category = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [title, description, type, url, filePath, category, contentId]
    );

    const updated = await db.get('SELECT * FROM content WHERE id = ?', [contentId]);
    res.json({ content: updated, message: 'Content updated successfully' });
  } catch (error) {
    console.error('Update content error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete content
router.delete('/content/:id', authenticateAdmin, async (req: AdminRequest, res: Response) => {
  try {
    const contentId = parseInt(req.params.id);

    const content = await db.get('SELECT * FROM content WHERE id = ?', [contentId]);
    if (!content) {
      return res.status(404).json({ error: 'Content not found' });
    }

    // Delete file if exists
    if (content.file_path) {
      const filePath = path.join(__dirname, '../..', content.file_path);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    await db.run('DELETE FROM content WHERE id = ?', [contentId]);
    res.json({ message: 'Content deleted successfully' });
  } catch (error) {
    console.error('Delete content error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;

