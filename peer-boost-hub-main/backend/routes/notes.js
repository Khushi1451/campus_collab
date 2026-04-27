import express from 'express';
import db from '../db/index.js';
import { authenticateToken } from '../middleware/auth.js';
import multer from 'multer';
import path from 'path';

const router = express.Router();

// Multer config for file upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ storage: storage });

// Get all notes
router.get('/', async (req, res) => {
  try {
    const result = await db.query(`
      SELECT
        n.*,
        p.full_name as uploader_name
      FROM notes n
      LEFT JOIN profiles p ON n.uploader_id = p.id
      ORDER BY n.created_at DESC
    `);

    res.json(result.rows.map(note => ({
      ...note,
      profiles: { full_name: note.uploader_name }
    })));
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get note by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query('SELECT * FROM notes WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Note not found' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Create note
router.post('/', authenticateToken, upload.single('file'), async (req, res) => {
  try {
    const { title, description, subject, branch } = req.body;
    const uploader_id = req.user.id;
    const file_url = req.file ? `/uploads/${req.file.filename}` : null;

    if (!file_url) {
      return res.status(400).json({ error: 'File is required' });
    }

    const result = await db.query(
      'INSERT INTO notes (uploader_id, title, description, subject, file_url, branch) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [uploader_id, title, description || null, subject, file_url, branch || null]
    );

    const note = result.rows[0];

    // Award points
    const points = 5;
    await db.query('UPDATE profiles SET total_points = total_points + $1 WHERE id = $2', [points, uploader_id]);
    await db.query('INSERT INTO points_log (user_id, points, action, reference_id) VALUES ($1, $2, $3, $4)', [uploader_id, points, 'uploaded_note', note.id]);
    await db.query('UPDATE notes SET points_awarded = true WHERE id = $1', [note.id]);

    res.status(201).json(note);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update note
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, subject, file_url, branch } = req.body;

    // Check if user is the uploader
    const noteResult = await db.query('SELECT * FROM notes WHERE id = $1', [id]);
    if (noteResult.rows.length === 0) {
      return res.status(404).json({ error: 'Note not found' });
    }

    if (noteResult.rows[0].uploader_id !== req.user.id) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const result = await db.query(
      'UPDATE notes SET title = $1, description = $2, subject = $3, file_url = $4, branch = $5 WHERE id = $6 RETURNING *',
      [title, description, subject, file_url, branch, id]
    );

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete note
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if user is the uploader
    const noteResult = await db.query('SELECT * FROM notes WHERE id = $1', [id]);
    if (noteResult.rows.length === 0) {
      return res.status(404).json({ error: 'Note not found' });
    }

    if (noteResult.rows[0].uploader_id !== req.user.id) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    await db.query('DELETE FROM notes WHERE id = $1', [id]);
    res.json({ message: 'Note deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
