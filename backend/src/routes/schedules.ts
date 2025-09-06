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

// Get schedules for a specific date range
router.get('/', authenticateToken, async (req: any, res) => {
  try {
    const { startDate, endDate } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({ error: 'Start date and end date are required' });
    }

    const schedules = await new Promise((resolve, reject) => {
      db.all(
        `SELECT gs.*, g.title as goal_title, g.category 
         FROM generated_schedules gs 
         JOIN goals g ON gs.goal_id = g.id 
         WHERE gs.user_id = ? AND gs.scheduled_date BETWEEN ? AND ? 
         ORDER BY gs.scheduled_date, gs.start_time`,
        [req.userId, startDate, endDate],
        (err, rows) => {
          if (err) reject(err);
          else resolve(rows);
        }
      );
    });

    res.json({ schedules });
  } catch (error) {
    console.error('Get schedules error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create generated schedule
router.post('/', authenticateToken, async (req: any, res) => {
  try {
    const { goalId, scheduledDate, startTime, endTime } = req.body;

    if (!goalId || !scheduledDate || !startTime || !endTime) {
      return res.status(400).json({ error: 'Goal ID, scheduled date, start time, and end time are required' });
    }

    const result = await new Promise((resolve, reject) => {
      db.run(
        'INSERT INTO generated_schedules (user_id, goal_id, scheduled_date, start_time, end_time) VALUES (?, ?, ?, ?, ?)',
        [req.userId, goalId, scheduledDate, startTime, endTime],
        function(err) {
          if (err) reject(err);
          else resolve({ id: this.lastID });
        }
      );
    });

    res.status(201).json({
      message: 'Schedule created successfully',
      schedule: { id: (result as any).id, ...req.body }
    });
  } catch (error) {
    console.error('Create schedule error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update schedule status
router.put('/:id/status', authenticateToken, async (req: any, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status || !['pending', 'completed', 'missed', 'cancelled'].includes(status)) {
      return res.status(400).json({ error: 'Valid status is required' });
    }

    const result = await new Promise((resolve, reject) => {
      db.run(
        'UPDATE generated_schedules SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND user_id = ?',
        [status, id, req.userId],
        function(err) {
          if (err) reject(err);
          else resolve({ changes: this.changes });
        }
      );
    });

    if ((result as any).changes === 0) {
      return res.status(404).json({ error: 'Schedule not found' });
    }

    res.json({ message: 'Schedule status updated successfully' });
  } catch (error) {
    console.error('Update schedule status error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete schedule
router.delete('/:id', authenticateToken, async (req: any, res) => {
  try {
    const { id } = req.params;

    const result = await new Promise((resolve, reject) => {
      db.run(
        'DELETE FROM generated_schedules WHERE id = ? AND user_id = ?',
        [id, req.userId],
        function(err) {
          if (err) reject(err);
          else resolve({ changes: this.changes });
        }
      );
    });

    if ((result as any).changes === 0) {
      return res.status(404).json({ error: 'Schedule not found' });
    }

    res.json({ message: 'Schedule deleted successfully' });
  } catch (error) {
    console.error('Delete schedule error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get gap routine suggestions
router.get('/gap-suggestions', authenticateToken, async (req: any, res) => {
  try {
    const { startDate, endDate } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({ error: 'Start date and end date are required' });
    }

    const suggestions = await new Promise((resolve, reject) => {
      db.all(
        `SELECT grs.*, gr.title as routine_title, gr.duration, gr.category 
         FROM gap_routine_suggestions grs 
         LEFT JOIN gap_routines gr ON grs.routine_id = gr.id 
         WHERE grs.user_id = ? AND grs.suggested_date BETWEEN ? AND ? 
         ORDER BY grs.suggested_date, grs.start_time`,
        [req.userId, startDate, endDate],
        (err, rows) => {
          if (err) reject(err);
          else resolve(rows);
        }
      );
    });

    res.json({ suggestions });
  } catch (error) {
    console.error('Get gap suggestions error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Accept gap routine suggestion
router.post('/gap-suggestions/:id/accept', authenticateToken, async (req: any, res) => {
  try {
    const { id } = req.params;

    const result = await new Promise((resolve, reject) => {
      db.run(
        'UPDATE gap_routine_suggestions SET status = "accepted", updated_at = CURRENT_TIMESTAMP WHERE id = ? AND user_id = ?',
        [id, req.userId],
        function(err) {
          if (err) reject(err);
          else resolve({ changes: this.changes });
        }
      );
    });

    if ((result as any).changes === 0) {
      return res.status(404).json({ error: 'Suggestion not found' });
    }

    res.json({ message: 'Gap routine suggestion accepted' });
  } catch (error) {
    console.error('Accept gap suggestion error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Decline gap routine suggestion
router.post('/gap-suggestions/:id/decline', authenticateToken, async (req: any, res) => {
  try {
    const { id } = req.params;

    const result = await new Promise((resolve, reject) => {
      db.run(
        'UPDATE gap_routine_suggestions SET status = "declined", updated_at = CURRENT_TIMESTAMP WHERE id = ? AND user_id = ?',
        [id, req.userId],
        function(err) {
          if (err) reject(err);
          else resolve({ changes: this.changes });
        }
      );
    });

    if ((result as any).changes === 0) {
      return res.status(404).json({ error: 'Suggestion not found' });
    }

    res.json({ message: 'Gap routine suggestion declined' });
  } catch (error) {
    console.error('Decline gap suggestion error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get progress statistics
router.get('/progress', authenticateToken, async (req: any, res) => {
  try {
    const { goalId } = req.query;

    if (!goalId) {
      return res.status(400).json({ error: 'Goal ID is required' });
    }

    // Get goal details
    const goal = await new Promise((resolve, reject) => {
      db.get(
        'SELECT * FROM goals WHERE id = ? AND user_id = ?',
        [goalId, req.userId],
        (err, row) => {
          if (err) reject(err);
          else resolve(row);
        }
      );
    });

    if (!goal) {
      return res.status(404).json({ error: 'Goal not found' });
    }

    // Get schedule statistics
    const stats = await new Promise((resolve, reject) => {
      db.get(
        `SELECT 
           COUNT(*) as total_sessions,
           SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed_sessions,
           SUM(CASE WHEN status = 'missed' THEN 1 ELSE 0 END) as missed_sessions,
           SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending_sessions
         FROM generated_schedules 
         WHERE goal_id = ? AND user_id = ?`,
        [goalId, req.userId],
        (err, row) => {
          if (err) reject(err);
          else resolve(row);
        }
      );
    });

    const completionRate = (stats as any).total_sessions > 0 
      ? ((stats as any).completed_sessions / (stats as any).total_sessions) * 100 
      : 0;

    res.json({
      goal,
      statistics: {
        ...stats,
        completionRate: Math.round(completionRate * 100) / 100
      }
    });
  } catch (error) {
    console.error('Get progress error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export { router as scheduleRoutes };
