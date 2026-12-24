
-- 1. Study Sessions
CREATE TABLE IF NOT EXISTS public.study_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  subject text NOT NULL CHECK (char_length(btrim(subject)) BETWEEN 1 AND 80),
  topic text NOT NULL CHECK (char_length(btrim(topic)) BETWEEN 1 AND 160),
  start_time timestamptz NOT NULL,
  end_time timestamptz NOT NULL,
  is_completed boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (end_time > start_time)
);

-- 2. Study Tasks
CREATE TABLE IF NOT EXISTS public.study_tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL CHECK (char_length(btrim(title)) BETWEEN 1 AND 160),
  description text NOT NULL DEFAULT '',
  subject text NOT NULL CHECK (char_length(btrim(subject)) BETWEEN 1 AND 80),
  priority text NOT NULL DEFAULT 'Medium'
    CHECK (priority IN ('Low', 'Medium', 'High')),
  due_date date,
  is_completed boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 3. Study Goals
CREATE TABLE IF NOT EXISTS public.study_goals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  daily_goal_hours numeric(4,2) NOT NULL
    CHECK (daily_goal_hours > 0 AND daily_goal_hours <= 24),
  weekly_goal_hours numeric(5,2) NOT NULL
    CHECK (weekly_goal_hours > 0 AND weekly_goal_hours <= 168),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id)
);

-- 4. Indexes
CREATE INDEX IF NOT EXISTS study_sessions_user_start_idx
ON public.study_sessions (user_id, start_time);

CREATE INDEX IF NOT EXISTS study_tasks_user_due_idx
ON public.study_tasks (user_id, due_date);

-- 5. Enable RLS
ALTER TABLE public.study_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_goals ENABLE ROW LEVEL SECURITY;

-- 6. Permissions
REVOKE ALL PRIVILEGES ON TABLE public.study_sessions FROM anon, authenticated;
REVOKE ALL PRIVILEGES ON TABLE public.study_tasks FROM anon, authenticated;
REVOKE ALL PRIVILEGES ON TABLE public.study_goals FROM anon, authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.study_sessions TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.study_tasks TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.study_goals TO authenticated;

-- 7. Remove old policies before recreating
DROP POLICY IF EXISTS study_sessions_owner_all ON public.study_sessions;
DROP POLICY IF EXISTS study_tasks_owner_all ON public.study_tasks;
DROP POLICY IF EXISTS study_goals_owner_all ON public.study_goals;

-- 8. Secure owner-only policies
CREATE POLICY study_sessions_owner_all
ON public.study_sessions
FOR ALL TO authenticated
USING (user_id = (SELECT auth.uid()))
WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY study_tasks_owner_all
ON public.study_tasks
FOR ALL TO authenticated
USING (user_id = (SELECT auth.uid()))
WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY study_goals_owner_all
ON public.study_goals
FOR ALL TO authenticated
USING (user_id = (SELECT auth.uid()))
WITH CHECK (user_id = (SELECT auth.uid()));

-- 9. Automatically update updated_at
CREATE OR REPLACE FUNCTION public.set_study_planner_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS study_tasks_updated_at ON public.study_tasks;
CREATE TRIGGER study_tasks_updated_at
BEFORE UPDATE ON public.study_tasks
FOR EACH ROW EXECUTE FUNCTION public.set_study_planner_updated_at();

DROP TRIGGER IF EXISTS study_goals_updated_at ON public.study_goals;
CREATE TRIGGER study_goals_updated_at
BEFORE UPDATE ON public.study_goals
FOR EACH ROW EXECUTE FUNCTION public.set_study_planner_updated_at();

NOTIFY pgrst, 'reload schema';
