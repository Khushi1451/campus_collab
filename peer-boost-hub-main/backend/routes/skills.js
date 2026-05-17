import express from 'express';
import db from '../db/index.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Get all skills
router.get('/', async (req, res) => {
  try {
    const result = await db.query(`
      SELECT
        s.*,
        p.full_name as teacher_name,
        COUNT(sb.id) as booking_count
      FROM skills s
      LEFT JOIN profiles p ON s.teacher_id = p.id
      LEFT JOIN skill_bookings sb ON s.id = sb.skill_id
      GROUP BY s.id, p.full_name
      ORDER BY s.created_at DESC
    `);

    // Get bookings for each skill
    const skillsWithBookings = await Promise.all(
      result.rows.map(async (skill) => {
        const bookingsResult = await db.query(`
          SELECT
            sb.*,
            p.full_name as learner_name
          FROM skill_bookings sb
          LEFT JOIN profiles p ON sb.learner_id = p.id
          WHERE sb.skill_id = $1
          ORDER BY sb.created_at ASC
        `, [skill.id]);

        return {
          ...skill,
          skill_bookings: bookingsResult.rows.map(b => ({
            ...b,
            profiles: { full_name: b.learner_name }
          })),
          profiles: { full_name: skill.teacher_name }
        };
      })
    );

    res.json(skillsWithBookings);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get skill by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query('SELECT * FROM skills WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Skill not found' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Create skill
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { title, description, category, max_attendees, session_date } = req.body;
    const teacher_id = req.user.id;

    const result = await db.query(
      'INSERT INTO skills (teacher_id, title, description, category, max_attendees, session_date) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [teacher_id, title, description, category, max_attendees, session_date]
    );

    const skill = result.rows[0];

    // Award points
    const points = 10;
    await db.query('UPDATE profiles SET total_points = total_points + $1 WHERE id = $2', [points, teacher_id]);
    await db.query('INSERT INTO points_log (user_id, points, action, reference_id) VALUES ($1, $2, $3, $4)', [teacher_id, points, 'offered_skill', skill.id]);
    await db.query('UPDATE skills SET points_awarded = true WHERE id = $1', [skill.id]);

    res.status(201).json(skill);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update skill
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, category, max_attendees, session_date } = req.body;

    // Check if user is the teacher
    const skillResult = await db.query('SELECT * FROM skills WHERE id = $1', [id]);
    if (skillResult.rows.length === 0) {
      return res.status(404).json({ error: 'Skill not found' });
    }

    if (skillResult.rows[0].teacher_id !== req.user.id) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const result = await db.query(
      'UPDATE skills SET title = $1, description = $2, category = $3, max_attendees = $4, session_date = $5 WHERE id = $6 RETURNING *',
      [title, description, category, max_attendees, session_date, id]
    );

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete skill
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if user is the teacher
    const skillResult = await db.query('SELECT * FROM skills WHERE id = $1', [id]);
    if (skillResult.rows.length === 0) {
      return res.status(404).json({ error: 'Skill not found' });
    }

    if (skillResult.rows[0].teacher_id !== req.user.id) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    await db.query('DELETE FROM skills WHERE id = $1', [id]);
    res.json({ message: 'Skill deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get bookings for a skill
router.get('/:id/bookings', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if user is the teacher
    const skillResult = await db.query('SELECT * FROM skills WHERE id = $1', [id]);
    if (skillResult.rows.length === 0) {
      return res.status(404).json({ error: 'Skill not found' });
    }

    if (skillResult.rows[0].teacher_id !== req.user.id) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const result = await db.query(`
      SELECT
        sb.*,
        p.full_name as learner_name
      FROM skill_bookings sb
      LEFT JOIN profiles p ON sb.learner_id = p.id
      WHERE sb.skill_id = $1
      ORDER BY sb.created_at DESC
    `, [id]);

    res.json(result.rows.map(booking => ({
      ...booking,
      profiles: { full_name: booking.learner_name }
    })));
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Create booking
router.post('/:id/bookings', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const learner_id = req.user.id;

    // Check if skill exists
    const skillResult = await db.query('SELECT * FROM skills WHERE id = $1', [id]);
    if (skillResult.rows.length === 0) {
      return res.status(404).json({ error: 'Skill not found' });
    }

    if (skillResult.rows[0].teacher_id === learner_id) {
      return res.status(400).json({ error: 'You cannot book your own session' });
    }

    // Check if already booked
    const existingBooking = await db.query(
      'SELECT * FROM skill_bookings WHERE learner_id = $1 AND skill_id = $2',
      [learner_id, id]
    );
    if (existingBooking.rows.length > 0) {
      return res.status(400).json({ error: 'Already booked for this skill' });
    }

    const result = await db.query(
      'INSERT INTO skill_bookings (learner_id, skill_id) VALUES ($1, $2) RETURNING *',
      [learner_id, id]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update booking (confirm)
router.put('/:skillId/bookings/:bookingId', authenticateToken, async (req, res) => {
  try {
    const { skillId, bookingId } = req.params;
    const { is_confirmed } = req.body;

    // Check if user is the teacher
    const skillResult = await db.query('SELECT * FROM skills WHERE id = $1', [skillId]);
    if (skillResult.rows.length === 0) {
      return res.status(404).json({ error: 'Skill not found' });
    }

    if (skillResult.rows[0].teacher_id !== req.user.id) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const result = await db.query(
      'UPDATE skill_bookings SET is_confirmed = $1 WHERE id = $2 AND skill_id = $3 RETURNING *',
      [is_confirmed, bookingId, skillId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete booking
router.delete('/:skillId/bookings/:bookingId', authenticateToken, async (req, res) => {
  try {
    const { skillId, bookingId } = req.params;

    // Check if user is the learner or teacher
    const bookingResult = await db.query('SELECT * FROM skill_bookings WHERE id = $1', [bookingId]);
    if (bookingResult.rows.length === 0) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    const booking = bookingResult.rows[0];
    if (booking.learner_id !== req.user.id) {
      // Check if teacher
      const skillResult = await db.query('SELECT * FROM skills WHERE id = $1', [skillId]);
      if (skillResult.rows[0].teacher_id !== req.user.id) {
        return res.status(403).json({ error: 'Unauthorized' });
      }
    }

    await db.query('DELETE FROM skill_bookings WHERE id = $1', [bookingId]);
    res.json({ message: 'Booking deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
