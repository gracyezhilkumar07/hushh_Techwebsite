-- Migration: Add "failed" to bwh_generations status check constraint
-- This allows the genetic agent to properly record failed evolution attempts

-- Drop existing constraint if it exists
ALTER TABLE bwh_generations DROP CONSTRAINT IF EXISTS bwh_generations_status_check;

-- Add new constraint with "failed" status included
ALTER TABLE bwh_generations 
ADD CONSTRAINT bwh_generations_status_check 
CHECK (status IN ('pending', 'spawning', 'executing', 'evaluating', 'selecting', 'fixing', 'complete', 'error', 'failed'));

-- Also add error_message column if it doesn't exist
ALTER TABLE bwh_generations 
ADD COLUMN IF NOT EXISTS error_message TEXT;

-- Add comment for clarity
COMMENT ON COLUMN bwh_generations.status IS 'Generation status: pending, spawning, executing, evaluating, selecting, fixing, complete, error, or failed';
