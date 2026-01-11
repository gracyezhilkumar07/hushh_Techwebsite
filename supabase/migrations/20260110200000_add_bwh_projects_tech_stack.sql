-- Migration: Add tech_stack column to bwh_projects
-- Purpose: Required by the bwh-genetic-agent API
-- Date: 2026-01-10

-- Add tech_stack column to bwh_projects
ALTER TABLE public.bwh_projects 
ADD COLUMN IF NOT EXISTS tech_stack TEXT DEFAULT 'react-tailwind';

-- Add files column if not exists (from previous migration that might not have been applied)
ALTER TABLE public.bwh_projects 
ADD COLUMN IF NOT EXISTS files JSONB DEFAULT '{}';

-- Add preview_url column if not exists
ALTER TABLE public.bwh_projects 
ADD COLUMN IF NOT EXISTS preview_url TEXT;

-- Comment
COMMENT ON COLUMN public.bwh_projects.tech_stack IS 'Target tech stack for the project (react-tailwind, vue-tailwind, etc.)';
