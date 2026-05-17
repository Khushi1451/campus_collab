import express from 'express';
import db from '../db/index.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Get responses for a doubt
router.get('/doubt/:doubtId', async (req, res) => {
  try {
    const { doubtId } = req.params;
    const result = await db.query(`
      SELECT
        dr.*,
        p.full_name as responder_name
      FROM doubt_responses dr
      LEFT JOIN profiles p ON dr.responder_id = p.id
      WHERE dr.doubt_id = $1
      ORDER BY dr.created_at ASC
    `, [doubtId]);

    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Create doubt response
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { doubt_id, response } = req.body;
    const responder_id = req.user.id;

    const doubtCheck = await db.query('SELECT asker_id FROM doubts WHERE id = $1', [doubt_id]);
    if (doubtCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Doubt not found' });
    }
    
    if (doubtCheck.rows[0].asker_id === responder_id) {
      return res.status(400).json({ error: 'You cannot answer your own doubt' });
    }

    const result = await db.query(
      'INSERT INTO doubt_responses (doubt_id, responder_id, response) VALUES ($1, $2, $3) RETURNING *',
      [doubt_id, responder_id, response]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update doubt response (for verification)
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { is_verified } = req.body;

    const result = await db.query(
      'UPDATE doubt_responses SET is_verified = $1 WHERE id = $2 RETURNING *',
      [is_verified, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Response not found' });
    }

    const response = result.rows[0];

    // Award points if verified and not already awarded
    if (is_verified && !response.points_awarded) {
      const points = 7;
      await db.query('UPDATE profiles SET total_points = total_points + $1 WHERE id = $2', [points, response.responder_id]);
      await db.query('INSERT INTO points_log (user_id, points, action, reference_id) VALUES ($1, $2, $3, $4)', [response.responder_id, points, 'helped_with_doubt', response.id]);
      await db.query('UPDATE doubt_responses SET points_awarded = true WHERE id = $1', [id]);
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete doubt response
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if user is the responder
    const responseResult = await db.query('SELECT * FROM doubt_responses WHERE id = $1', [id]);
    if (responseResult.rows.length === 0) {
      return res.status(404).json({ error: 'Response not found' });
    }

    if (responseResult.rows[0].responder_id !== req.user.id) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    await db.query('DELETE FROM doubt_responses WHERE id = $1', [id]);
    res.json({ message: 'Response deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
