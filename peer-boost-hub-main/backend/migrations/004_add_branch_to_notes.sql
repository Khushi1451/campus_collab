-- Add branch column to notes table
ALTER TABLE notes ADD COLUMN IF NOT EXISTS branch TEXT;
