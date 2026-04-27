-- Make file_url nullable in notes table
ALTER TABLE notes ALTER COLUMN file_url DROP NOT NULL;
