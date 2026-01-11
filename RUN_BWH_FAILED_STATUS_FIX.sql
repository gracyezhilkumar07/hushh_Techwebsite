-- RUN THIS IN SUPABASE SQL EDITOR (Dashboard > SQL Editor)
-- Fixes: Add "failed" status to bwh_generations constraint

-- Step 1: Drop existing constraint
ALTER TABLE bwh_generations DROP CONSTRAINT IF EXISTS bwh_generations_status_check;

-- Step 2: Add new constraint with "failed" included  
ALTER TABLE bwh_generations 
ADD CONSTRAINT bwh_generations_status_check 
CHECK (status IN ('pending', 'spawning', 'executing', 'evaluating', 'selecting', 'fixing', 'complete', 'error', 'failed'));

-- Step 3: Add error_message column if not exists
ALTER TABLE bwh_generations ADD COLUMN IF NOT EXISTS error_message TEXT;

-- Verify the fix
SELECT conname, pg_get_constraintdef(oid) 
FROM pg_constraint 
WHERE conrelid = 'bwh_generations'::regclass AND contype = 'c';
