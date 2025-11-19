import { Router, Response, Request } from 'express';
import { db } from '../db/database.js';
import { authenticateToken, AuthRequest } from '../middleware/auth.js';
import { checkAndAwardBadges } from '../utils/badgeAwarder.js';

const router = Router();

// Get public content (no auth required)
router.get('/content', async (req: Request, res: Response) => {
  try {
    const category = req.query.category as string | undefined;
    
    let query = 'SELECT id, title, description, type, url, file_path, category, thumbnail_url, created_at FROM content';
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

// Get user profile
router.get('/profile', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const user = await db.get<{
      id: number;
      email: string;
      username: string;
      total_xp: number;
      level: number;
      games_played: number;
      average_score: number;
      badges_earned: number;
      created_at: string;
    }>(
      'SELECT id, email, username, total_xp, level, games_played, average_score, badges_earned, created_at FROM users WHERE id = ?',
      [req.userId]
    );

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ user });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update user profile
router.patch('/profile', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const { username } = req.body;

    if (!username || username.length < 3 || username.length > 20) {
      return res.status(400).json({ error: 'Username must be between 3 and 20 characters' });
    }

    // Check if username is already taken
    const existingUser = await db.get<{ id: number }>(
      'SELECT id FROM users WHERE username = ? AND id != ?',
      [username, req.userId]
    );

    if (existingUser) {
      return res.status(400).json({ error: 'Username already taken' });
    }

    // Update username
    await db.run(
      'UPDATE users SET username = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [username, req.userId]
    );

    // Get updated user
    const user = await db.get<{
      id: number;
      email: string;
      username: string;
      total_xp: number;
      level: number;
      games_played: number;
      average_score: number;
      badges_earned: number;
      created_at: string;
    }>(
      'SELECT id, email, username, total_xp, level, games_played, average_score, badges_earned, created_at FROM users WHERE id = ?',
      [req.userId]
    );

    res.json({ user, message: 'Profile updated successfully' });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get user stats
router.get('/stats', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const user = await db.get<{
      total_xp: number;
      level: number;
      games_played: number;
      average_score: number;
      badges_earned: number;
    }>(
      'SELECT total_xp, level, games_played, average_score, badges_earned FROM users WHERE id = ?',
      [req.userId]
    );

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Get game progress
    const gameProgress = await db.all<{
      game_id: string;
      level: number;
      xp: number;
      next_level_xp: number;
      highest_score: number;
      times_played: number;
    }>(
      'SELECT game_id, level, xp, next_level_xp, highest_score, times_played FROM game_progress WHERE user_id = ?',
      [req.userId]
    );

    // Get recent game sessions
    const recentSessions = await db.all<{
      game_id: string;
      score: number;
      xp_earned: number;
      created_at: string;
    }>(
      'SELECT game_id, score, xp_earned, created_at FROM game_sessions WHERE user_id = ? ORDER BY created_at DESC LIMIT 10',
      [req.userId]
    );

    // Get user badges
    const badges = await db.all<{
      id: number;
      name: string;
      description: string;
      icon: string;
      color: string;
      earned_at: string;
    }>(
      `SELECT b.id, b.name, b.description, b.icon, b.color, ub.earned_at 
       FROM badges b
       INNER JOIN user_badges ub ON b.id = ub.badge_id
       WHERE ub.user_id = ?
       ORDER BY ub.earned_at DESC`,
      [req.userId]
    );

    res.json({
      user,
      gameProgress,
      recentSessions,
      badges,
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get leaderboard
router.get('/leaderboard', async (req: AuthRequest, res: Response) => {
  try {
    const limit = parseInt(req.query.limit as string) || 10;
    const offset = parseInt(req.query.offset as string) || 0;

    const leaderboard = await db.all<{
      id: number;
      username: string;
      total_xp: number;
      level: number;
      rank: number;
    }>(
      'SELECT id, username, total_xp, level, rank FROM leaderboard LIMIT ? OFFSET ?',
      [limit, offset]
    );

    res.json({ leaderboard });
  } catch (error) {
    console.error('Get leaderboard error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get game progress for a specific game
router.get('/game-progress/:gameId', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const { gameId } = req.params;

    // Get game progress
    const gameProgress = await db.get<{
      game_id: string;
      level: number;
      xp: number;
      next_level_xp: number;
      highest_score: number;
      times_played: number;
    }>(
      'SELECT game_id, level, xp, next_level_xp, highest_score, times_played FROM game_progress WHERE user_id = ? AND game_id = ?',
      [req.userId, gameId]
    );

    // Get completed levels
    const completedLevels = await db.all<{
      level_number: number;
      score: number;
      xp_earned: number;
      completed_at: string;
    }>(
      'SELECT level_number, score, xp_earned, completed_at FROM completed_levels WHERE user_id = ? AND game_id = ? ORDER BY level_number',
      [req.userId, gameId]
    );

    // Get recent scores for ML predictions
    const recentSessions = await db.all<{
      score: number;
    }>(
      'SELECT score FROM game_sessions WHERE user_id = ? AND game_id = ? ORDER BY created_at DESC LIMIT 10',
      [req.userId, gameId]
    );

    res.json({
      gameProgress: gameProgress || null,
      completedLevels: completedLevels.map(cl => cl.level_number),
      completedLevelsDetails: completedLevels,
      recentScores: recentSessions.map(s => s.score),
    });
  } catch (error) {
    console.error('Get game progress error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Complete a level
router.post('/complete-level', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const { gameId, levelNumber, score, xpEarned } = req.body;

    if (!gameId || levelNumber === undefined || score === undefined) {
      return res.status(400).json({ error: 'gameId, levelNumber, and score are required' });
    }

    // Insert or update completed level
    await db.run(
      `INSERT OR REPLACE INTO completed_levels (user_id, game_id, level_number, score, xp_earned, completed_at)
       VALUES (?, ?, ?, ?, ?, CURRENT_TIMESTAMP)`,
      [req.userId, gameId, levelNumber, score, xpEarned || 0]
    );

    // Create game session record
    await db.run(
      `INSERT INTO game_sessions (user_id, game_id, level, score, xp_earned, time_spent, completed)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [req.userId, gameId, levelNumber, score, xpEarned || 0, 0, 1]
    );

    // Update game progress
    const gameProgress = await db.get<{
      xp: number;
      level: number;
      next_level_xp: number;
      highest_score: number;
      times_played: number;
    }>(
      'SELECT xp, level, next_level_xp, highest_score, times_played FROM game_progress WHERE user_id = ? AND game_id = ?',
      [req.userId, gameId]
    );

    if (gameProgress) {
      const newXp = gameProgress.xp + (xpEarned || 0);
      const newTimesPlayed = gameProgress.times_played + 1;
      const newHighestScore = Math.max(gameProgress.highest_score, score);

      // Calculate if level up
      let newLevel = gameProgress.level;
      let newNextLevelXp = gameProgress.next_level_xp;
      if (newXp >= gameProgress.next_level_xp) {
        newLevel += 1;
        newNextLevelXp = newLevel * 1000;
      }

      await db.run(
        `UPDATE game_progress 
         SET xp = ?, level = ?, next_level_xp = ?, highest_score = ?, times_played = ?, last_played = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
         WHERE user_id = ? AND game_id = ?`,
        [newXp, newLevel, newNextLevelXp, newHighestScore, newTimesPlayed, req.userId, gameId]
      );
    } else {
      // Create initial game progress if it doesn't exist
      await db.run(
        `INSERT INTO game_progress (user_id, game_id, level, xp, next_level_xp, highest_score, times_played)
         VALUES (?, ?, 1, ?, 1000, ?, 1)`,
        [req.userId, gameId, xpEarned || 0, score]
      );
    }

    // Update user stats
    const user = await db.get<{ total_xp: number; games_played: number; average_score: number }>(
      'SELECT total_xp, games_played, average_score FROM users WHERE id = ?',
      [req.userId]
    );

    let awardedBadges: string[] = [];

    if (user) {
      const newTotalXp = user.total_xp + (xpEarned || 0);
      const newGamesPlayed = user.games_played + 1;
      const newAverageScore = user.games_played > 0 
        ? ((user.average_score * user.games_played) + score) / newGamesPlayed
        : score;
      const newUserLevel = Math.floor(newTotalXp / 1000) + 1;

      await db.run(
        `UPDATE users 
         SET total_xp = ?, level = ?, games_played = ?, average_score = ?, updated_at = CURRENT_TIMESTAMP
         WHERE id = ?`,
        [newTotalXp, newUserLevel, newGamesPlayed, newAverageScore, req.userId]
      );

      // Check and award badges
      if (req.userId) {
        awardedBadges = await checkAndAwardBadges(req.userId);
        if (awardedBadges.length > 0) {
          console.log(`User ${req.userId} earned badges: ${awardedBadges.join(', ')}`);
        }
      }
    }

    res.json({ 
      message: 'Level completed successfully',
      awardedBadges: awardedBadges.length > 0 ? awardedBadges : undefined
    });
  } catch (error) {
    console.error('Complete level error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update game progress
router.post('/game-progress', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const { gameId, level, score, xpEarned, timeSpent, completed } = req.body;

    if (!gameId || score === undefined) {
      return res.status(400).json({ error: 'gameId and score are required' });
    }

    // Create game session
    await db.run(
      `INSERT INTO game_sessions (user_id, game_id, level, score, xp_earned, time_spent, completed)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [req.userId, gameId, level || 1, score, xpEarned || 0, timeSpent || 0, completed ? 1 : 0]
    );

    // Update game progress
    const gameProgress = await db.get<{
      xp: number;
      level: number;
      next_level_xp: number;
      highest_score: number;
      times_played: number;
    }>(
      'SELECT xp, level, next_level_xp, highest_score, times_played FROM game_progress WHERE user_id = ? AND game_id = ?',
      [req.userId, gameId]
    );

    if (gameProgress) {
      const newXp = gameProgress.xp + (xpEarned || 0);
      const newTimesPlayed = gameProgress.times_played + 1;
      const newHighestScore = Math.max(gameProgress.highest_score, score);

      // Calculate if level up
      let newLevel = gameProgress.level;
      let newNextLevelXp = gameProgress.next_level_xp;
      if (newXp >= gameProgress.next_level_xp) {
        newLevel += 1;
        newNextLevelXp = newLevel * 1000;
      }

      await db.run(
        `UPDATE game_progress 
         SET xp = ?, level = ?, next_level_xp = ?, highest_score = ?, times_played = ?, last_played = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
         WHERE user_id = ? AND game_id = ?`,
        [newXp, newLevel, newNextLevelXp, newHighestScore, newTimesPlayed, req.userId, gameId]
      );
    } else {
      // Create initial game progress if it doesn't exist
      await db.run(
        `INSERT INTO game_progress (user_id, game_id, level, xp, next_level_xp, highest_score, times_played)
         VALUES (?, ?, 1, ?, 1000, ?, 1)`,
        [req.userId, gameId, xpEarned || 0, score]
      );
    }

    // Update user stats
    const user = await db.get<{ total_xp: number; games_played: number; average_score: number }>(
      'SELECT total_xp, games_played, average_score FROM users WHERE id = ?',
      [req.userId]
    );

    let awardedBadges: string[] = [];

    if (user) {
      const newTotalXp = user.total_xp + (xpEarned || 0);
      const newGamesPlayed = user.games_played + 1;
      const newAverageScore = user.games_played > 0
        ? ((user.average_score * user.games_played) + score) / newGamesPlayed
        : score;

      // Calculate user level based on total XP
      const newUserLevel = Math.floor(newTotalXp / 1000) + 1;

      await db.run(
        `UPDATE users 
         SET total_xp = ?, level = ?, games_played = ?, average_score = ?, updated_at = CURRENT_TIMESTAMP
         WHERE id = ?`,
        [newTotalXp, newUserLevel, newGamesPlayed, newAverageScore, req.userId]
      );

      // Check and award badges
      if (req.userId) {
        awardedBadges = await checkAndAwardBadges(req.userId);
        if (awardedBadges.length > 0) {
          console.log(`User ${req.userId} earned badges: ${awardedBadges.join(', ')}`);
        }
      }
    }

    res.json({ 
      message: 'Game progress updated successfully',
      awardedBadges: awardedBadges.length > 0 ? awardedBadges : undefined
    });
  } catch (error) {
    console.error('Update game progress error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Save assessment scores
router.post('/assessment', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const { gameId, preAssessmentScore, postAssessmentScore, questionsAnswered, totalQuestions } = req.body;

    if (!gameId || preAssessmentScore === undefined) {
      return res.status(400).json({ error: 'Game ID and pre-assessment score are required' });
    }

    // Check if assessment already exists
    const existing = await db.get<{ id: number }>(
      'SELECT id FROM assessment_scores WHERE user_id = ? AND game_id = ?',
      [req.userId, gameId]
    );

    if (existing) {
      // Update existing assessment
      await db.run(
        `UPDATE assessment_scores 
         SET pre_assessment_score = ?, 
             post_assessment_score = ?,
             questions_answered = ?,
             total_questions = ?,
             updated_at = CURRENT_TIMESTAMP
         WHERE id = ?`,
        [preAssessmentScore, postAssessmentScore || null, questionsAnswered || null, totalQuestions || null, existing.id]
      );
    } else {
      // Create new assessment
      await db.run(
        `INSERT INTO assessment_scores (user_id, game_id, pre_assessment_score, post_assessment_score, questions_answered, total_questions)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [req.userId, gameId, preAssessmentScore, postAssessmentScore || null, questionsAnswered || null, totalQuestions || null]
      );
    }

    res.json({ message: 'Assessment scores saved successfully' });
  } catch (error) {
    console.error('Save assessment error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;

