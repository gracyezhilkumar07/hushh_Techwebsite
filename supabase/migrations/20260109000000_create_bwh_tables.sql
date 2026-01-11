-- Migration: Create BuildingWithHushh (BWH) Tables
-- Purpose: Database schema for the BuildingWithHushh product
-- Date: 2026-01-09

-- ============================================
-- 1. BWH Events Table (Analytics/Tracking)
-- ============================================
CREATE TABLE IF NOT EXISTS public.bwh_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    event_type TEXT NOT NULL,
    event_data JSONB DEFAULT '{}',
    page_url TEXT,
    user_agent TEXT,
    session_id TEXT,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for efficient querying
CREATE INDEX IF NOT EXISTS idx_bwh_events_user_id ON public.bwh_events(user_id);
CREATE INDEX IF NOT EXISTS idx_bwh_events_event_type ON public.bwh_events(event_type);
CREATE INDEX IF NOT EXISTS idx_bwh_events_created_at ON public.bwh_events(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_bwh_events_session_id ON public.bwh_events(session_id);

-- Enable RLS
ALTER TABLE public.bwh_events ENABLE ROW LEVEL SECURITY;

-- RLS Policies for bwh_events
CREATE POLICY "Users can insert own events"
    ON public.bwh_events
    FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view own events"
    ON public.bwh_events
    FOR SELECT
    TO authenticated
    USING (auth.uid() = user_id);

CREATE POLICY "Service role has full access to events"
    ON public.bwh_events
    FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);

-- ============================================
-- 2. BWH Users Table (Extended user data for BWH)
-- ============================================
CREATE TABLE IF NOT EXISTS public.bwh_users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT,
    full_name TEXT,
    avatar_url TEXT,
    first_login_at TIMESTAMPTZ DEFAULT NOW(),
    last_login_at TIMESTAMPTZ DEFAULT NOW(),
    login_count INTEGER DEFAULT 1,
    auth_provider TEXT,
    preferences JSONB DEFAULT '{}',
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_bwh_users_email ON public.bwh_users(email);
CREATE INDEX IF NOT EXISTS idx_bwh_users_last_login ON public.bwh_users(last_login_at DESC);

-- Enable RLS
ALTER TABLE public.bwh_users ENABLE ROW LEVEL SECURITY;

-- RLS Policies for bwh_users
CREATE POLICY "Users can view own data"
    ON public.bwh_users
    FOR SELECT
    TO authenticated
    USING (auth.uid() = id);

CREATE POLICY "Users can update own data"
    ON public.bwh_users
    FOR UPDATE
    TO authenticated
    USING (auth.uid() = id)
    WITH CHECK (auth.uid() = id);

CREATE POLICY "Service role has full access to users"
    ON public.bwh_users
    FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);

-- ============================================
-- 3. BWH User Credits Table (Subscription/Credits)
-- ============================================
CREATE TABLE IF NOT EXISTS public.bwh_user_credits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
    credits_remaining INTEGER DEFAULT 10,
    credits_used INTEGER DEFAULT 0,
    plan TEXT DEFAULT 'free' CHECK (plan IN ('free', 'pro', 'enterprise')),
    plan_expires_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.bwh_user_credits ENABLE ROW LEVEL SECURITY;

-- RLS Policies for bwh_user_credits
CREATE POLICY "Users can view own credits"
    ON public.bwh_user_credits
    FOR SELECT
    TO authenticated
    USING (auth.uid() = user_id);

CREATE POLICY "Service role has full access to credits"
    ON public.bwh_user_credits
    FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);

-- ============================================
-- 4. BWH Projects Table (Future use)
-- ============================================
CREATE TABLE IF NOT EXISTS public.bwh_projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    original_prompt TEXT NOT NULL,
    status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'generating', 'ready', 'published', 'archived')),
    template_id UUID,
    published_url TEXT,
    thumbnail_url TEXT,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_bwh_projects_user_id ON public.bwh_projects(user_id);
CREATE INDEX IF NOT EXISTS idx_bwh_projects_status ON public.bwh_projects(status);
CREATE INDEX IF NOT EXISTS idx_bwh_projects_created_at ON public.bwh_projects(created_at DESC);

-- Enable RLS
ALTER TABLE public.bwh_projects ENABLE ROW LEVEL SECURITY;

-- RLS Policies for bwh_projects
CREATE POLICY "Users can CRUD own projects"
    ON public.bwh_projects
    FOR ALL
    TO authenticated
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Service role has full access to projects"
    ON public.bwh_projects
    FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);

-- ============================================
-- 5. BWH Generations Table (AI generation history)
-- ============================================
CREATE TABLE IF NOT EXISTS public.bwh_generations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID REFERENCES public.bwh_projects(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    prompt TEXT NOT NULL,
    generated_html TEXT,
    generated_css TEXT,
    generated_js TEXT,
    generated_react TEXT,
    ai_model TEXT DEFAULT 'gemini-2.0-flash',
    generation_time_ms INTEGER,
    token_usage JSONB DEFAULT '{}',
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'generating', 'completed', 'failed')),
    error_message TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_bwh_generations_project_id ON public.bwh_generations(project_id);
CREATE INDEX IF NOT EXISTS idx_bwh_generations_user_id ON public.bwh_generations(user_id);
CREATE INDEX IF NOT EXISTS idx_bwh_generations_status ON public.bwh_generations(status);
CREATE INDEX IF NOT EXISTS idx_bwh_generations_created_at ON public.bwh_generations(created_at DESC);

-- Enable RLS
ALTER TABLE public.bwh_generations ENABLE ROW LEVEL SECURITY;

-- RLS Policies for bwh_generations
CREATE POLICY "Users can CRUD own generations"
    ON public.bwh_generations
    FOR ALL
    TO authenticated
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Service role has full access to generations"
    ON public.bwh_generations
    FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);

-- ============================================
-- 6. TRIGGER: Auto-create BWH user on first login
-- ============================================
CREATE OR REPLACE FUNCTION public.bwh_handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    -- Insert into bwh_users
    INSERT INTO public.bwh_users (id, email, full_name, avatar_url, auth_provider)
    VALUES (
        NEW.id,
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name'),
        COALESCE(NEW.raw_user_meta_data->>'avatar_url', NEW.raw_user_meta_data->>'picture'),
        NEW.raw_app_meta_data->>'provider'
    )
    ON CONFLICT (id) DO UPDATE SET
        last_login_at = NOW(),
        login_count = public.bwh_users.login_count + 1,
        updated_at = NOW();

    -- Create initial credits record
    INSERT INTO public.bwh_user_credits (user_id)
    VALUES (NEW.id)
    ON CONFLICT (user_id) DO NOTHING;

    -- Log the sign-up/sign-in event
    INSERT INTO public.bwh_events (user_id, event_type, event_data, metadata)
    VALUES (
        NEW.id,
        CASE 
            WHEN NEW.created_at = NEW.last_sign_in_at THEN 'user_signed_up'
            ELSE 'user_signed_in'
        END,
        jsonb_build_object(
            'email', NEW.email,
            'provider', NEW.raw_app_meta_data->>'provider'
        ),
        jsonb_build_object(
            'productId', 'buildingwithhushh',
            'timestamp', NOW()
        )
    );

    RETURN NEW;
END;
$$;

-- Note: The trigger on auth.users is created separately if it doesn't exist
-- This function will be called when users sign up/sign in
-- For BWH-specific tracking, we rely on client-side event tracking

-- ============================================
-- 7. Helper Functions
-- ============================================

-- Function to track BWH events (can be called from client via RPC)
CREATE OR REPLACE FUNCTION public.bwh_track_event(
    p_user_id UUID,
    p_event_type TEXT,
    p_event_data JSONB DEFAULT '{}',
    p_page_url TEXT DEFAULT NULL,
    p_session_id TEXT DEFAULT NULL
)
RETURNS public.bwh_events
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    result public.bwh_events;
BEGIN
    INSERT INTO public.bwh_events (user_id, event_type, event_data, page_url, session_id, metadata)
    VALUES (
        p_user_id,
        p_event_type,
        p_event_data,
        p_page_url,
        p_session_id,
        jsonb_build_object('productId', 'buildingwithhushh', 'timestamp', NOW())
    )
    RETURNING * INTO result;
    
    RETURN result;
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION public.bwh_track_event TO authenticated;

-- Function to get user's BWH stats
CREATE OR REPLACE FUNCTION public.bwh_get_user_stats(p_user_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    stats JSONB;
BEGIN
    SELECT jsonb_build_object(
        'user', (SELECT row_to_json(u) FROM public.bwh_users u WHERE u.id = p_user_id),
        'credits', (SELECT row_to_json(c) FROM public.bwh_user_credits c WHERE c.user_id = p_user_id),
        'projectCount', (SELECT COUNT(*) FROM public.bwh_projects WHERE user_id = p_user_id),
        'generationCount', (SELECT COUNT(*) FROM public.bwh_generations WHERE user_id = p_user_id),
        'eventCount', (SELECT COUNT(*) FROM public.bwh_events WHERE user_id = p_user_id)
    ) INTO stats;
    
    RETURN stats;
END;
$$;

-- Grant execute permission
GRANT EXECUTE ON FUNCTION public.bwh_get_user_stats TO authenticated;

-- ============================================
-- 8. Comments for documentation
-- ============================================
COMMENT ON TABLE public.bwh_events IS 'BuildingWithHushh event tracking table for analytics';
COMMENT ON TABLE public.bwh_users IS 'BuildingWithHushh user data (extends auth.users)';
COMMENT ON TABLE public.bwh_user_credits IS 'User credits/subscription for BuildingWithHushh';
COMMENT ON TABLE public.bwh_projects IS 'User website projects in BuildingWithHushh';
COMMENT ON TABLE public.bwh_generations IS 'AI generation history for BuildingWithHushh';
COMMENT ON FUNCTION public.bwh_track_event IS 'Track events for BuildingWithHushh analytics';
COMMENT ON FUNCTION public.bwh_get_user_stats IS 'Get user statistics for BuildingWithHushh';
