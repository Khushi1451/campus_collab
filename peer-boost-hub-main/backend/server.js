import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const port = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));

// Placeholder route
app.get('/', (req, res) => {
  res.send('Backend API is running');
});

import authRoutes from './routes/auth.js';
import profileRoutes from './routes/profiles.js';

// TODO: Add routes here
app.use('/api/auth', authRoutes);
app.use('/api/profiles', profileRoutes);
import doubtRoutes from './routes/doubts.js';
app.use('/api/doubts', doubtRoutes);
import doubtResponseRoutes from './routes/doubt-responses.js';
app.use('/api/doubt-responses', doubtResponseRoutes);
import pointsLogRoutes from './routes/points-log.js';
app.use('/api/points-log', pointsLogRoutes);
import notesRoutes from './routes/notes.js';
app.use('/api/notes', notesRoutes);
import skillsRoutes from './routes/skills.js';
app.use('/api/skills', skillsRoutes);
import badgesRoutes from './routes/badges.js';
app.use('/api/badges', badgesRoutes);

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
