-- Migration: Fix BWH Generations Schema for Genetic Evolution
-- Purpose: Add missing columns needed by the bwh-genetic-agent API
-- Date: 2026-01-10

-- ============================================
-- 1. Add missing columns to bwh_generations
-- ============================================

-- Add current_phase column for tracking generation workflow phase
ALTER TABLE public.bwh_generations 
ADD COLUMN IF NOT EXISTS current_phase TEXT DEFAULT 'initializing';

-- Add progress column (0.0 to 1.0)
ALTER TABLE public.bwh_generations 
ADD COLUMN IF NOT EXISTS progress REAL DEFAULT 0.0;

-- Add population column for storing genetic variations
ALTER TABLE public.bwh_generations 
ADD COLUMN IF NOT EXISTS population JSONB DEFAULT '[]';

-- Add best_variant column for the winning variation
ALTER TABLE public.bwh_generations 
ADD COLUMN IF NOT EXISTS best_variant JSONB;

-- Add final_files column for the generated code files
ALTER TABLE public.bwh_generations 
ADD COLUMN IF NOT EXISTS final_files JSONB DEFAULT '{}';

-- Add preview_url column
ALTER TABLE public.bwh_generations 
ADD COLUMN IF NOT EXISTS preview_url TEXT;

-- Add updated_at column
ALTER TABLE public.bwh_generations 
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

-- Update status check constraint to include new statuses
-- First drop the old constraint if it exists
ALTER TABLE public.bwh_generations 
DROP CONSTRAINT IF EXISTS bwh_generations_status_check;

-- Add new constraint with all valid statuses
ALTER TABLE public.bwh_generations 
ADD CONSTRAINT bwh_generations_status_check 
CHECK (status IN ('pending', 'generating', 'completed', 'failed', 'spawning', 'evaluating', 'evolving', 'complete', 'error', 'routing', 'architecting', 'executing', 'selecting', 'fixing'));

-- ============================================
-- 2. Add missing columns to bwh_projects
-- ============================================

-- Add files column for storing generated code files
ALTER TABLE public.bwh_projects 
ADD COLUMN IF NOT EXISTS files JSONB DEFAULT '{}';

-- ============================================
-- 3. Update trigger for updated_at on bwh_generations
-- ============================================

CREATE OR REPLACE FUNCTION public.bwh_update_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$;

-- Create trigger if it doesn't exist
DROP TRIGGER IF EXISTS bwh_generations_updated_at ON public.bwh_generations;
CREATE TRIGGER bwh_generations_updated_at
    BEFORE UPDATE ON public.bwh_generations
    FOR EACH ROW
    EXECUTE FUNCTION public.bwh_update_updated_at();

-- ============================================
-- 4. Add index on current_phase for faster queries
-- ============================================

CREATE INDEX IF NOT EXISTS idx_bwh_generations_current_phase ON public.bwh_generations(current_phase);

-- ============================================
-- 5. Comment updates
-- ============================================

COMMENT ON COLUMN public.bwh_generations.current_phase IS 'Current phase of the genetic evolution workflow';
COMMENT ON COLUMN public.bwh_generations.progress IS 'Generation progress from 0.0 to 1.0';
COMMENT ON COLUMN public.bwh_generations.population IS 'Array of genetic variations being evaluated';
COMMENT ON COLUMN public.bwh_generations.best_variant IS 'The best-performing variation after evolution';
COMMENT ON COLUMN public.bwh_generations.final_files IS 'Final generated code files';
COMMENT ON COLUMN public.bwh_generations.preview_url IS 'URL to preview the generated website';
