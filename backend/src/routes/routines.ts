import express from 'express';
import jwt from 'jsonwebtoken';
import { db } from '../database/init';

const router = express.Router();

// Middleware to verify JWT token
const authenticateToken = (req: any, res: any, next: any) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key') as any;
    req.userId = decoded.userId;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid token' });
  }
};

// Get all essential routines for a user
router.get('/essential', authenticateToken, async (req: any, res) => {
  try {
    const routines = await new Promise((resolve, reject) => {
      db.all(
        'SELECT * FROM essential_routines WHERE user_id = ? ORDER BY day_of_week, start_time',
        [req.userId],
        (err, rows) => {
          if (err) reject(err);
          else resolve(rows);
        }
      );
    });

    res.json({ routines });
  } catch (error) {
    console.error('Get routines error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create essential routine
router.post('/essential', authenticateToken, async (req: any, res) => {
  try {
    const { title, dayOfWeek, startTime, endTime, preparationTime = 0, cleanupTime = 0 } = req.body;

    if (!title || dayOfWeek === undefined || !startTime || !endTime) {
      return res.status(400).json({ error: 'Title, day of week, start time, and end time are required' });
    }

    const result = await new Promise((resolve, reject) => {
      db.run(
        'INSERT INTO essential_routines (user_id, title, day_of_week, start_time, end_time, preparation_time, cleanup_time) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [req.userId, title, dayOfWeek, startTime, endTime, preparationTime, cleanupTime],
        function(err) {
          if (err) reject(err);
          else resolve({ id: this.lastID });
        }
      );
    });

    res.status(201).json({
      message: 'Essential routine created successfully',
      routine: { id: (result as any).id, ...req.body }
    });
  } catch (error) {
    console.error('Create routine error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update essential routine
router.put('/essential/:id', authenticateToken, async (req: any, res) => {
  try {
    const { id } = req.params;
    const { title, dayOfWeek, startTime, endTime, preparationTime, cleanupTime } = req.body;

    const result = await new Promise((resolve, reject) => {
      db.run(
        'UPDATE essential_routines SET title = ?, day_of_week = ?, start_time = ?, end_time = ?, preparation_time = ?, cleanup_time = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND user_id = ?',
        [title, dayOfWeek, startTime, endTime, preparationTime, cleanupTime, id, req.userId],
        function(err) {
          if (err) reject(err);
          else resolve({ changes: this.changes });
        }
      );
    });

    if ((result as any).changes === 0) {
      return res.status(404).json({ error: 'Routine not found' });
    }

    res.json({ message: 'Essential routine updated successfully' });
  } catch (error) {
    console.error('Update routine error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete essential routine
router.delete('/essential/:id', authenticateToken, async (req: any, res) => {
  try {
    const { id } = req.params;

    const result = await new Promise((resolve, reject) => {
      db.run(
        'DELETE FROM essential_routines WHERE id = ? AND user_id = ?',
        [id, req.userId],
        function(err) {
          if (err) reject(err);
          else resolve({ changes: this.changes });
        }
      );
    });

    if ((result as any).changes === 0) {
      return res.status(404).json({ error: 'Routine not found' });
    }

    res.json({ message: 'Essential routine deleted successfully' });
  } catch (error) {
    console.error('Delete routine error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get all goals for a user
router.get('/goals', authenticateToken, async (req: any, res) => {
  try {
    const goals = await new Promise((resolve, reject) => {
      db.all(
        'SELECT * FROM goals WHERE user_id = ? ORDER BY created_at DESC',
        [req.userId],
        (err, rows) => {
          if (err) reject(err);
          else resolve(rows);
        }
      );
    });

    res.json({ goals });
  } catch (error) {
    console.error('Get goals error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create goal
router.post('/goals', authenticateToken, async (req: any, res) => {
  try {
    const { title, category, targetDuration, durationPerSession, targetSessions, startDate, endDate } = req.body;

    if (!title || !category || !targetDuration || !durationPerSession || !targetSessions || !startDate || !endDate) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    const result = await new Promise((resolve, reject) => {
      db.run(
        'INSERT INTO goals (user_id, title, category, target_duration, duration_per_session, target_sessions, start_date, end_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [req.userId, title, category, targetDuration, durationPerSession, targetSessions, startDate, endDate],
        function(err) {
          if (err) reject(err);
          else resolve({ id: this.lastID });
        }
      );
    });

    res.status(201).json({
      message: 'Goal created successfully',
      goal: { id: (result as any).id, ...req.body }
    });
  } catch (error) {
    console.error('Create goal error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update goal
router.put('/goals/:id', authenticateToken, async (req: any, res) => {
  try {
    const { id } = req.params;
    const { title, category, targetDuration, durationPerSession, targetSessions, startDate, endDate, status } = req.body;

    const result = await new Promise((resolve, reject) => {
      db.run(
        'UPDATE goals SET title = ?, category = ?, target_duration = ?, duration_per_session = ?, target_sessions = ?, start_date = ?, end_date = ?, status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND user_id = ?',
        [title, category, targetDuration, durationPerSession, targetSessions, startDate, endDate, status, id, req.userId],
        function(err) {
          if (err) reject(err);
          else resolve({ changes: this.changes });
        }
      );
    });

    if ((result as any).changes === 0) {
      return res.status(404).json({ error: 'Goal not found' });
    }

    res.json({ message: 'Goal updated successfully' });
  } catch (error) {
    console.error('Update goal error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete goal
router.delete('/goals/:id', authenticateToken, async (req: any, res) => {
  try {
    const { id } = req.params;

    const result = await new Promise((resolve, reject) => {
      db.run(
        'DELETE FROM goals WHERE id = ? AND user_id = ?',
        [id, req.userId],
        function(err) {
          if (err) reject(err);
          else resolve({ changes: this.changes });
        }
      );
    });

    if ((result as any).changes === 0) {
      return res.status(404).json({ error: 'Goal not found' });
    }

    res.json({ message: 'Goal deleted successfully' });
  } catch (error) {
    console.error('Delete goal error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export { router as routineRoutes };
