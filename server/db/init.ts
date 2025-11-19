import sqlite3 from 'sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = process.env.DATABASE_PATH || path.join(__dirname, '../data/database.db');
const dbDir = path.dirname(dbPath);

// Ensure data directory exists
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database:', err);
    process.exit(1);
  }
  console.log('Connected to SQLite database');
});

function run(sql: string, params: any[] = []): Promise<sqlite3.RunResult> {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function(err) {
      if (err) reject(err);
      else resolve(this);
    });
  });
}

function get<T = any>(sql: string, params: any[] = []): Promise<T | undefined> {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row as T);
    });
  });
}

async function initDatabase() {
  try {
    // Users table
    await run(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE NOT NULL,
        username TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        total_xp INTEGER DEFAULT 0,
        level INTEGER DEFAULT 1,
        games_played INTEGER DEFAULT 0,
        average_score REAL DEFAULT 0,
        badges_earned INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Game progress table
    await run(`
      CREATE TABLE IF NOT EXISTS game_progress (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        game_id TEXT NOT NULL,
        level INTEGER DEFAULT 1,
        xp INTEGER DEFAULT 0,
        next_level_xp INTEGER DEFAULT 1000,
        highest_score REAL DEFAULT 0,
        times_played INTEGER DEFAULT 0,
        last_played DATETIME,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        UNIQUE(user_id, game_id)
      )
    `);

    // Game sessions table (for tracking individual game plays)
    await run(`
      CREATE TABLE IF NOT EXISTS game_sessions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        game_id TEXT NOT NULL,
        level INTEGER NOT NULL,
        score REAL NOT NULL,
        xp_earned INTEGER DEFAULT 0,
        completed BOOLEAN DEFAULT 0,
        time_spent INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

    // Completed levels table (tracks which levels each user has completed)
    await run(`
      CREATE TABLE IF NOT EXISTS completed_levels (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        game_id TEXT NOT NULL,
        level_number INTEGER NOT NULL,
        score REAL NOT NULL,
        xp_earned INTEGER DEFAULT 0,
        completed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        UNIQUE(user_id, game_id, level_number)
      )
    `);

    // Badges table
    await run(`
      CREATE TABLE IF NOT EXISTS badges (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT UNIQUE NOT NULL,
        description TEXT,
        icon TEXT,
        color TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // User badges table (many-to-many relationship)
    await run(`
      CREATE TABLE IF NOT EXISTS user_badges (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        badge_id INTEGER NOT NULL,
        earned_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (badge_id) REFERENCES badges(id) ON DELETE CASCADE,
        UNIQUE(user_id, badge_id)
      )
    `);

    // Leaderboard view (for quick access)
    await run(`
      CREATE VIEW IF NOT EXISTS leaderboard AS
      SELECT 
        id,
        username,
        total_xp,
        level,
        games_played,
        average_score,
        ROW_NUMBER() OVER (ORDER BY total_xp DESC) as rank
      FROM users
      ORDER BY total_xp DESC
    `);

      // Content table (for admin-managed content)
      await run(`
        CREATE TABLE IF NOT EXISTS content (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          title TEXT NOT NULL,
          description TEXT,
          type TEXT NOT NULL CHECK(type IN ('video', 'article', 'pdf', 'text')),
          url TEXT,
          file_path TEXT,
          category TEXT NOT NULL CHECK(category IN ('Cybersecurity', 'Cyber Ethics', 'IT Laws')),
          thumbnail_url TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // Assessment scores table (for pre/post assessment tracking)
      await run(`
        CREATE TABLE IF NOT EXISTS assessment_scores (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER NOT NULL,
          game_id TEXT NOT NULL,
          pre_assessment_score REAL NOT NULL,
          post_assessment_score REAL,
          questions_answered INTEGER,
          total_questions INTEGER,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
      `);

    // Insert default badges
    const defaultBadges = [
      { name: 'First Steps', description: 'Complete your first game', icon: 'Award', color: 'yellow' },
      { name: 'Phishing Master', description: 'Complete 10 phishing scenarios', icon: 'Shield', color: 'purple' },
      { name: 'Legal Expert', description: 'Score 90%+ in Legislation Architect', icon: 'Scale', color: 'green' },
      { name: 'Judge Pro', description: 'Complete 20 Cyber Judge cases', icon: 'Gavel', color: 'amber' },
      { name: 'Perfect Score', description: 'Achieve 100% on any game', icon: 'Target', color: 'blue' },
      { name: '100 Games', description: 'Play 100 games total', icon: 'Trophy', color: 'gold' },
    ];

    for (const badge of defaultBadges) {
      await run(`
        INSERT OR IGNORE INTO badges (name, description, icon, color)
        VALUES (?, ?, ?, ?)
      `, [badge.name, badge.description, badge.icon, badge.color]);
    }

    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Error initializing database:', error);
    process.exit(1);
  } finally {
    db.close();
  }
}

initDatabase();

