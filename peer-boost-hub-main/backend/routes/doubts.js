import express from 'express';
import db from '../db/index.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Get all doubts
router.get('/', async (req, res) => {
  try {
    const result = await db.query(`
      SELECT
        d.*,
        p.full_name as asker_name
      FROM doubts d
      LEFT JOIN profiles p ON d.asker_id = p.id
      ORDER BY d.created_at DESC
    `);

    // Get responses for each doubt
    const doubtsWithResponses = await Promise.all(
      result.rows.map(async (doubt) => {
        const responsesResult = await db.query(`
          SELECT
            dr.*,
            p.full_name as responder_name
          FROM doubt_responses dr
          LEFT JOIN profiles p ON dr.responder_id = p.id
          WHERE dr.doubt_id = $1
          ORDER BY dr.created_at ASC
        `, [doubt.id]);

        return {
          ...doubt,
          doubt_responses: responsesResult.rows.map(r => ({
            ...r,
            profiles: { full_name: r.responder_name }
          })),
          profiles: { full_name: doubt.asker_name }
        };
      })
    );

    res.json(doubtsWithResponses);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get doubt by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query('SELECT * FROM doubts WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Doubt not found' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Create doubt
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { title, description, subject } = req.body;
    const asker_id = req.user.id;

    const result = await db.query(
      'INSERT INTO doubts (asker_id, title, description, subject) VALUES ($1, $2, $3, $4) RETURNING *',
      [asker_id, title, description, subject]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update doubt
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, subject, is_resolved } = req.body;

    // Check if user is the asker
    const doubtResult = await db.query('SELECT * FROM doubts WHERE id = $1', [id]);
    if (doubtResult.rows.length === 0) {
      return res.status(404).json({ error: 'Doubt not found' });
    }

    if (doubtResult.rows[0].asker_id !== req.user.id) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const result = await db.query(
      'UPDATE doubts SET title = COALESCE($1, title), description = COALESCE($2, description), subject = COALESCE($3, subject), is_resolved = COALESCE($4, is_resolved) WHERE id = $5 RETURNING *',
      [title, description, subject, is_resolved, id]
    );

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete doubt
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if user is the asker
    const doubtResult = await db.query('SELECT * FROM doubts WHERE id = $1', [id]);
    if (doubtResult.rows.length === 0) {
      return res.status(404).json({ error: 'Doubt not found' });
    }

    if (doubtResult.rows[0].asker_id !== req.user.id) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    await db.query('DELETE FROM doubts WHERE id = $1', [id]);
    res.json({ message: 'Doubt deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
