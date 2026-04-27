import express from 'express';
import db from '../db/index.js';

const router = express.Router();

// Get all badges
router.get('/', async (req, res) => {
  try {
    const result = await db.query('SELECT name, description, icon, points_required FROM badges ORDER BY points_required');
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
