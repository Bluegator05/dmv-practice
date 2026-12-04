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

-- 3. Parent-Student progress review links (read-only access for linked parents)
CREATE TABLE IF NOT EXISTS public.parent_student_links (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    parent_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    student_name TEXT NOT NULL DEFAULT 'Student',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT timezone('utc'::text, now()),
    UNIQUE (parent_id, student_id)
);

CREATE INDEX IF NOT EXISTS idx_parent_student_links_parent
    ON public.parent_student_links (parent_id);

CREATE INDEX IF NOT EXISTS idx_parent_student_links_student
    ON public.parent_student_links (student_id);

ALTER TABLE public.parent_student_links ENABLE ROW LEVEL SECURITY;

GRANT SELECT, DELETE ON public.parent_student_links TO authenticated;

CREATE POLICY "Parents and students can view their own links"
    ON public.parent_student_links FOR SELECT
    TO authenticated
    USING ((select auth.uid()) = parent_id OR (select auth.uid()) = student_id);

CREATE POLICY "Parents and students can remove their own links"
    ON public.parent_student_links FOR DELETE
    TO authenticated
    USING ((select auth.uid()) = parent_id OR (select auth.uid()) = student_id);

CREATE POLICY "Linked parents can view student progress"
    ON public.user_progress FOR SELECT
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.parent_student_links l
            WHERE l.parent_id = (select auth.uid())
              AND l.student_id = user_progress.user_id
        )
    );

CREATE POLICY "Linked parents can view student study state"
    ON public.user_study_state FOR SELECT
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.parent_student_links l
            WHERE l.parent_id = (select auth.uid())
              AND l.student_id = user_study_state.user_id
        )
    );

-- 4. Daily active study time tracking (pauses when idle or backgrounded)
CREATE TABLE IF NOT EXISTS public.user_study_sessions (
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    study_date DATE NOT NULL,
    active_seconds INTEGER NOT NULL DEFAULT 0 CHECK (active_seconds >= 0),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT timezone('utc'::text, now()),
    PRIMARY KEY (user_id, study_date)
);

CREATE INDEX IF NOT EXISTS idx_user_study_sessions_user_date
    ON public.user_study_sessions (user_id, study_date DESC);

ALTER TABLE public.user_study_sessions ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE ON public.user_study_sessions TO authenticated;

CREATE POLICY "Users can view their own study sessions"
    ON public.user_study_sessions FOR SELECT
    TO authenticated
    USING ((select auth.uid()) = user_id);

CREATE POLICY "Users can insert their own study sessions"
    ON public.user_study_sessions FOR INSERT
    TO authenticated
    WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can update their own study sessions"
    ON public.user_study_sessions FOR UPDATE
    TO authenticated
    USING ((select auth.uid()) = user_id)
    WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Linked parents can view student study sessions"
    ON public.user_study_sessions FOR SELECT
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.parent_student_links l
            WHERE l.parent_id = (select auth.uid())
              AND l.student_id = user_study_sessions.user_id
        )
    );

ALTER TABLE public.user_progress
    ADD COLUMN IF NOT EXISTS duration_seconds INTEGER NOT NULL DEFAULT 0;
