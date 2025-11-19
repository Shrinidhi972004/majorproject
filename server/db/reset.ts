import { db } from './database.js';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Reset all game data and user stats to zero
 * WARNING: This will delete all game progress, sessions, completed levels, and badges
 * User accounts will remain but all their stats will be reset
 */
async function resetAllData() {
  try {
    console.log('🔄 Starting data reset...');

    // Delete all game sessions
    const sessionsDeleted = await db.run('DELETE FROM game_sessions');
    console.log(`✅ Deleted all game sessions (${sessionsDeleted.changes || 0} rows)`);

    // Delete all completed levels
    const levelsDeleted = await db.run('DELETE FROM completed_levels');
    console.log(`✅ Deleted all completed levels (${levelsDeleted.changes || 0} rows)`);

    // Delete all game progress
    const progressDeleted = await db.run('DELETE FROM game_progress');
    console.log(`✅ Deleted all game progress (${progressDeleted.changes || 0} rows)`);

    // Delete all user badges
    const badgesDeleted = await db.run('DELETE FROM user_badges');
    console.log(`✅ Deleted all user badges (${badgesDeleted.changes || 0} rows)`);

    // Reset all user stats to zero
    const usersReset = await db.run(`
      UPDATE users 
      SET 
        total_xp = 0,
        level = 1,
        games_played = 0,
        average_score = 0,
        badges_earned = 0,
        updated_at = CURRENT_TIMESTAMP
    `);
    console.log(`✅ Reset all user stats (${usersReset.changes || 0} users)`);

    console.log('\n✨ Data reset completed successfully!');
    console.log('📊 All game progress, sessions, levels, badges, and user stats have been reset to zero.');
    console.log('👤 User accounts remain intact.');
  } catch (error) {
    console.error('❌ Error resetting data:', error);
    process.exit(1);
  } finally {
    await db.close();
  }
}

// Run the reset
resetAllData();

