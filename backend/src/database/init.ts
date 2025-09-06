import sqlite3 from 'sqlite3';
import path from 'path';

const dbPath = path.join(__dirname, '../../data/routine_master.db');

export const db = new sqlite3.Database(dbPath);

export async function initializeDatabase(): Promise<void> {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      // Users table
      db.run(`
        CREATE TABLE IF NOT EXISTS users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          email TEXT UNIQUE NOT NULL,
          password_hash TEXT NOT NULL,
          name TEXT NOT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // Essential routines table
      db.run(`
        CREATE TABLE IF NOT EXISTS essential_routines (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER NOT NULL,
          title TEXT NOT NULL,
          day_of_week INTEGER NOT NULL, -- 0=Sunday, 1=Monday, ..., 6=Saturday
          start_time TEXT NOT NULL, -- HH:MM format
          end_time TEXT NOT NULL, -- HH:MM format
          preparation_time INTEGER DEFAULT 0, -- minutes
          cleanup_time INTEGER DEFAULT 0, -- minutes
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users (id)
        )
      `);

      // Goals table
      db.run(`
        CREATE TABLE IF NOT EXISTS goals (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER NOT NULL,
          title TEXT NOT NULL,
          category TEXT NOT NULL, -- exercise, learning, hobby, etc.
          target_duration INTEGER NOT NULL, -- total minutes needed
          duration_per_session INTEGER NOT NULL, -- minutes per session
          target_sessions INTEGER NOT NULL, -- number of sessions needed
          start_date DATE NOT NULL,
          end_date DATE NOT NULL,
          status TEXT DEFAULT 'active', -- active, completed, paused
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users (id)
        )
      `);

      // Generated schedules table
      db.run(`
        CREATE TABLE IF NOT EXISTS generated_schedules (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER NOT NULL,
          goal_id INTEGER NOT NULL,
          scheduled_date DATE NOT NULL,
          start_time TEXT NOT NULL, -- HH:MM format
          end_time TEXT NOT NULL, -- HH:MM format
          status TEXT DEFAULT 'pending', -- pending, completed, missed, cancelled
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users (id),
          FOREIGN KEY (goal_id) REFERENCES goals (id)
        )
      `);

      // Gap routines table
      db.run(`
        CREATE TABLE IF NOT EXISTS gap_routines (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER NOT NULL,
          title TEXT NOT NULL,
          duration INTEGER NOT NULL, -- minutes
          category TEXT NOT NULL, -- meditation, stretching, reading, etc.
          is_active BOOLEAN DEFAULT 1,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users (id)
        )
      `);

      // Gap routine suggestions table
      db.run(`
        CREATE TABLE IF NOT EXISTS gap_routine_suggestions (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER NOT NULL,
          suggested_date DATE NOT NULL,
          start_time TEXT NOT NULL, -- HH:MM format
          end_time TEXT NOT NULL, -- HH:MM format
          routine_id INTEGER,
          status TEXT DEFAULT 'pending', -- pending, accepted, declined
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users (id),
          FOREIGN KEY (routine_id) REFERENCES gap_routines (id)
        )
      `);

      // Create indexes for better performance
      db.run(`CREATE INDEX IF NOT EXISTS idx_essential_routines_user_day ON essential_routines(user_id, day_of_week)`);
      db.run(`CREATE INDEX IF NOT EXISTS idx_generated_schedules_user_date ON generated_schedules(user_id, scheduled_date)`);
      db.run(`CREATE INDEX IF NOT EXISTS idx_goals_user_status ON goals(user_id, status)`);

      console.log('✅ Database initialized successfully');
      resolve();
    });
  });
}
