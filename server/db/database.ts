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

class Database {
  private db: sqlite3.Database;

  constructor() {
    this.db = new sqlite3.Database(dbPath, (err) => {
      if (err) {
        console.error('Error opening database:', err);
        throw err;
      }
    });

    // Enable foreign keys
    this.db.run('PRAGMA foreign_keys = ON');
    
    // Ensure assessment_scores table exists (fire and forget - will complete asynchronously)
    this.ensureAssessmentScoresTable().catch(err => {
      console.error('Failed to ensure assessment_scores table:', err);
    });
  }

  private async ensureAssessmentScoresTable() {
    try {
      // Check if table exists
      const tableExists = await new Promise<boolean>((resolve, reject) => {
        this.db.get(
          "SELECT name FROM sqlite_master WHERE type='table' AND name='assessment_scores'",
          (err, row) => {
            if (err) {
              console.error('Error checking for assessment_scores table:', err);
              reject(err);
            } else {
              resolve(!!row);
            }
          }
        );
      });

      if (!tableExists) {
        console.log('Creating assessment_scores table...');
        await this.run(`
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
        console.log('✅ assessment_scores table created');
      }
    } catch (error) {
      console.error('Error ensuring assessment_scores table:', error);
      // Re-throw to ensure it's logged
      throw error;
    }
  }

  run(sql: string, params: any[] = []): Promise<sqlite3.RunResult> {
    return new Promise((resolve, reject) => {
      this.db.run(sql, params, function(err) {
        if (err) reject(err);
        else resolve(this);
      });
    });
  }

  get<T = any>(sql: string, params: any[] = []): Promise<T | undefined> {
    return new Promise((resolve, reject) => {
      this.db.get(sql, params, (err, row) => {
        if (err) reject(err);
        else resolve(row as T);
      });
    });
  }

  all<T = any>(sql: string, params: any[] = []): Promise<T[]> {
    return new Promise((resolve, reject) => {
      this.db.all(sql, params, (err, rows) => {
        if (err) reject(err);
        else resolve(rows as T[]);
      });
    });
  }

  close(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.db.close((err) => {
        if (err) reject(err);
        else resolve();
      });
    });
  }
}

export const db = new Database();

