-- Run this in your Supabase SQL Editor (https://supabase.com/dashboard/project/wrmxcfqrvntsvufvaiol/sql)

-- 1. Authorized Admin Users table (add your auth.users UUID here)
CREATE TABLE IF NOT EXISTS public.admin_users (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can read own admin record"
  ON public.admin_users
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- 2. Quiz Submissions table
CREATE TABLE IF NOT EXISTS public.quiz_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  visitor_name text NOT NULL CHECK (char_length(trim(visitor_name)) BETWEEN 1 AND 60),
  answers jsonb NOT NULL DEFAULT '{}'::jsonb,
  open_ended_response text NOT NULL DEFAULT '' CHECK (char_length(open_ended_response) <= 2000),
  is_completed boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.quiz_submissions ENABLE ROW LEVEL SECURITY;

-- Visitors can insert their own submission
CREATE POLICY "Public can submit quiz responses"
  ON public.quiz_submissions
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Only authorized admins can read, update, or delete submissions
CREATE POLICY "Admins can read all submissions"
  ON public.quiz_submissions
  FOR SELECT
  TO authenticated
  USING (EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = auth.uid()));

CREATE POLICY "Admins can update submissions"
  ON public.quiz_submissions
  FOR UPDATE
  TO authenticated
  USING (EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = auth.uid()));

-- 3. Admin Quiz Questions table (for Quiz Management)
CREATE TABLE IF NOT EXISTS public.quiz_questions_admin (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sort_order integer NOT NULL,
  type text NOT NULL CHECK (type IN ('multiple-choice', 'open-ended')),
  question text NOT NULL CHECK (char_length(trim(question)) > 0),
  options jsonb NOT NULL DEFAULT '[]'::jsonb,
  correct_index integer,
  is_available boolean NOT NULL DEFAULT true,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.quiz_questions_admin ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage quiz questions"
  ON public.quiz_questions_admin
  FOR ALL
  TO authenticated
  USING (EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = auth.uid()));

-- Allow visitors to read only published & available questions
CREATE POLICY "Public reads published available questions"
  ON public.quiz_questions_admin
  FOR SELECT
  TO anon, authenticated
  USING (status = 'published' AND is_available = true);

-- Note: Once your `submit-quiz` Edge Function is deployed with Turnstile,
-- drop the direct anonymous INSERT policy so Turnstile cannot be bypassed:
-- DROP POLICY IF EXISTS "Public can submit quiz responses" ON public.quiz_submissions;

-- 5. Least-privilege table grants
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

GRANT INSERT ON TABLE public.quiz_submissions TO anon, authenticated;
GRANT SELECT, UPDATE ON TABLE public.quiz_submissions TO authenticated;
GRANT ALL ON TABLE public.quiz_submissions TO service_role;

GRANT SELECT ON TABLE public.quiz_questions_admin TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.quiz_questions_admin TO authenticated;
GRANT ALL ON TABLE public.quiz_questions_admin TO service_role;

GRANT SELECT, INSERT ON TABLE public.admin_audit_logs TO authenticated;
GRANT ALL ON TABLE public.admin_audit_logs TO service_role;

-- 4. Admin Audit Logs
CREATE TABLE IF NOT EXISTS public.admin_audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  action text NOT NULL,
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.admin_audit_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can read and insert audit logs"
  ON public.admin_audit_logs
  FOR ALL
  TO authenticated
  USING (EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = auth.uid()))
  WITH CHECK (
    auth.uid() = admin_user_id
    AND EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = auth.uid())
  );
