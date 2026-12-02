-- Texas DPS Permit & License Prep — Supabase Schema
-- Live in project: DMV Practice (ijzntvasvyhzoqsotbyb)

-- 1. Test scores, drills, and simulator attempts
CREATE TABLE IF NOT EXISTS public.user_progress (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    type TEXT NOT NULL CHECK (type IN ('practice_test', 'simulator')),
    mode TEXT NOT NULL DEFAULT 'exam',
    score INTEGER NOT NULL,
    total INTEGER NOT NULL,
    passed BOOLEAN NOT NULL,
    weak_categories TEXT[] DEFAULT '{}',
    category_stats JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_user_progress_user_created
    ON public.user_progress (user_id, created_at DESC);

ALTER TABLE public.user_progress ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can insert their own progress"
    ON public.user_progress FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view their own progress"
    ON public.user_progress FOR SELECT
    USING (auth.uid() = user_id);

-- 2. Cross-device study state (missed questions, mastered signs, checklist, category accuracy)
CREATE TABLE IF NOT EXISTS public.user_study_state (
    user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    missed_questions TEXT[] NOT NULL DEFAULT '{}',
    mastered_questions TEXT[] NOT NULL DEFAULT '{}',
    mastered_signs TEXT[] NOT NULL DEFAULT '{}',
    permit_checklist JSONB NOT NULL DEFAULT '{}'::jsonb,
    category_accuracy JSONB NOT NULL DEFAULT '{}'::jsonb,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.user_study_state ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_study_state TO authenticated;

CREATE POLICY "Users can view their own study state"
    ON public.user_study_state FOR SELECT
    TO authenticated
    USING ((select auth.uid()) = user_id);

CREATE POLICY "Users can insert their own study state"
    ON public.user_study_state FOR INSERT
    TO authenticated
    WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can update their own study state"
    ON public.user_study_state FOR UPDATE
    TO authenticated
    USING ((select auth.uid()) = user_id)
    WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can delete their own study state"
    ON public.user_study_state FOR DELETE
    TO authenticated
    USING ((select auth.uid()) = user_id);
