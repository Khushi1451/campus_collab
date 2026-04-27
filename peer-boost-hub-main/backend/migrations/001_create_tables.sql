-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  full_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  total_points INTEGER DEFAULT 0
);

-- Create doubts table
CREATE TABLE IF NOT EXISTS doubts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  asker_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  description TEXT NOT NULL,
  subject TEXT NOT NULL,
  title TEXT NOT NULL,
  is_resolved BOOLEAN DEFAULT FALSE
);

-- Create doubt_responses table
CREATE TABLE IF NOT EXISTS doubt_responses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  doubt_id UUID NOT NULL REFERENCES doubts(id) ON DELETE CASCADE,
  responder_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  response TEXT NOT NULL,
  is_verified BOOLEAN DEFAULT FALSE,
  points_awarded BOOLEAN DEFAULT FALSE
);

-- Create notes table
CREATE TABLE IF NOT EXISTS notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  uploader_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  description TEXT,
  file_url TEXT NOT NULL,
  subject TEXT NOT NULL,
  title TEXT NOT NULL,
  points_awarded BOOLEAN DEFAULT FALSE
);

-- Create skills table
CREATE TABLE IF NOT EXISTS skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  teacher_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  title TEXT NOT NULL,
  max_attendees INTEGER,
  points_awarded BOOLEAN DEFAULT FALSE,
  session_date TIMESTAMP WITH TIME ZONE
);

-- Create skill_bookings table
CREATE TABLE IF NOT EXISTS skill_bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  learner_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  skill_id UUID NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  is_confirmed BOOLEAN DEFAULT FALSE,
  points_awarded BOOLEAN DEFAULT FALSE
);

-- Create badges table
CREATE TABLE IF NOT EXISTS badges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  description TEXT NOT NULL,
  icon TEXT NOT NULL,
  name TEXT NOT NULL,
  points_required INTEGER NOT NULL
);

-- Create points_log table
CREATE TABLE IF NOT EXISTS points_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  action TEXT NOT NULL,
  points INTEGER NOT NULL,
  reference_id UUID
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_doubts_asker_id ON doubts(asker_id);
CREATE INDEX IF NOT EXISTS idx_doubt_responses_doubt_id ON doubt_responses(doubt_id);
CREATE INDEX IF NOT EXISTS idx_doubt_responses_responder_id ON doubt_responses(responder_id);
CREATE INDEX IF NOT EXISTS idx_notes_uploader_id ON notes(uploader_id);
CREATE INDEX IF NOT EXISTS idx_skills_teacher_id ON skills(teacher_id);
CREATE INDEX IF NOT EXISTS idx_skill_bookings_learner_id ON skill_bookings(learner_id);
CREATE INDEX IF NOT EXISTS idx_skill_bookings_skill_id ON skill_bookings(skill_id);
CREATE INDEX IF NOT EXISTS idx_points_log_user_id ON points_log(user_id);
