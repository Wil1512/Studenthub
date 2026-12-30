ALTER TABLE public.student_profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "admin_read_student_profiles" ON public.student_profiles;
CREATE POLICY "admin_read_student_profiles"
ON public.student_profiles
FOR SELECT
TO authenticated
USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');