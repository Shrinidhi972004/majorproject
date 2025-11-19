import { db } from '../db/database.js';

interface Badge {
  id: number;
  name: string;
  description: string;
  icon: string;
  color: string;
}

/**
 * Award a badge to a user if they don't already have it
 */
async function awardBadge(userId: number, badgeName: string): Promise<boolean> {
  try {
    // Check if user already has this badge
    const existingBadge = await db.get<{ id: number }>(
      `SELECT ub.id 
       FROM user_badges ub
       INNER JOIN badges b ON ub.badge_id = b.id
       WHERE ub.user_id = ? AND b.name = ?`,
      [userId, badgeName]
    );

    if (existingBadge) {
      return false; // User already has this badge
    }

    // Get badge ID
    const badge = await db.get<{ id: number }>(
      'SELECT id FROM badges WHERE name = ?',
      [badgeName]
    );

    if (!badge) {
      console.warn(`Badge "${badgeName}" not found`);
      return false;
    }

    // Award the badge
    await db.run(
      'INSERT INTO user_badges (user_id, badge_id, earned_at) VALUES (?, ?, CURRENT_TIMESTAMP)',
      [userId, badge.id]
    );

    // Update user's badges_earned count
    await db.run(
      'UPDATE users SET badges_earned = badges_earned + 1 WHERE id = ?',
      [userId]
    );

    return true;
  } catch (error) {
    console.error(`Error awarding badge "${badgeName}" to user ${userId}:`, error);
    return false;
  }
}

/**
 * Check and award badges based on user's game progress
 */
export async function checkAndAwardBadges(userId: number): Promise<string[]> {
  const awardedBadges: string[] = [];

  try {
    // Get user stats
    const user = await db.get<{
      games_played: number;
      total_xp: number;
    }>(
      'SELECT games_played, total_xp FROM users WHERE id = ?',
      [userId]
    );

    if (!user) return awardedBadges;

    // 1. First Steps - Complete your first game
    if (user.games_played === 1) {
      if (await awardBadge(userId, 'First Steps')) {
        awardedBadges.push('First Steps');
      }
    }

    // 2. 100 Games - Play 100 games total
    if (user.games_played >= 100) {
      if (await awardBadge(userId, '100 Games')) {
        awardedBadges.push('100 Games');
      }
    }

    // Get game-specific progress
    const phishingProgress = await db.get<{
      times_played: number;
      highest_score: number;
    }>(
      'SELECT times_played, highest_score FROM game_progress WHERE user_id = ? AND game_id = ?',
      [userId, 'phishing-detective']
    );

    const legislationProgress = await db.get<{
      highest_score: number;
    }>(
      'SELECT highest_score FROM game_progress WHERE user_id = ? AND game_id = ?',
      [userId, 'legislation-architect']
    );

    const cyberJudgeProgress = await db.get<{
      times_played: number;
    }>(
      'SELECT times_played FROM game_progress WHERE user_id = ? AND game_id = ?',
      [userId, 'cyber-judge']
    );

    // 3. Phishing Master - Complete 10 phishing scenarios
    if (phishingProgress && phishingProgress.times_played >= 10) {
      if (await awardBadge(userId, 'Phishing Master')) {
        awardedBadges.push('Phishing Master');
      }
    }

    // 4. Legal Expert - Score 90%+ in Legislation Architect
    if (legislationProgress && legislationProgress.highest_score >= 90) {
      if (await awardBadge(userId, 'Legal Expert')) {
        awardedBadges.push('Legal Expert');
      }
    }

    // 5. Judge Pro - Complete 20 Cyber Judge cases
    if (cyberJudgeProgress && cyberJudgeProgress.times_played >= 20) {
      if (await awardBadge(userId, 'Judge Pro')) {
        awardedBadges.push('Judge Pro');
      }
    }

    // 6. Perfect Score - Achieve 100% on any game
    const perfectScores = await db.all<{ game_id: string }>(
      'SELECT DISTINCT game_id FROM game_progress WHERE user_id = ? AND highest_score >= 100',
      [userId]
    );

    if (perfectScores.length > 0) {
      if (await awardBadge(userId, 'Perfect Score')) {
        awardedBadges.push('Perfect Score');
      }
    }

    return awardedBadges;
  } catch (error) {
    console.error(`Error checking badges for user ${userId}:`, error);
    return awardedBadges;
  }
}

