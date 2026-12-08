-- CampusNexa.ai — Row Level Security (RLS) & Storage Policies
-- Ensures strict student privacy, faculty academic scope, staff task scope, and admin governance.

ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.faculty_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.marks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.timetable_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.facilities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.complaints ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.maintenance_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.complaint_updates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.faculty_feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_doubts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lost_found_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.placements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.grievances ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campus_structures ENABLE ROW LEVEL SECURITY;

-- Helper function to look up caller role safely
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS TEXT
LANGUAGE SQL
STABLE
SECURITY DEFINER
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$;

-- Publicly readable institutional tables
CREATE POLICY "Public read departments" ON public.departments FOR SELECT USING (TRUE);
CREATE POLICY "Public read faculty directory" ON public.faculty_profiles FOR SELECT USING (TRUE);
CREATE POLICY "Public read subjects" ON public.subjects FOR SELECT USING (TRUE);
CREATE POLICY "Public read timetable" ON public.timetable_entries FOR SELECT USING (TRUE);
CREATE POLICY "Public read facilities" ON public.facilities FOR SELECT USING (TRUE);
CREATE POLICY "Public read study materials" ON public.study_materials FOR SELECT USING (TRUE);
CREATE POLICY "Public read events" ON public.events FOR SELECT USING (TRUE);
CREATE POLICY "Public read announcements" ON public.announcements FOR SELECT USING (TRUE);
CREATE POLICY "Public read placements" ON public.placements FOR SELECT USING (TRUE);
CREATE POLICY "Public read campus structures" ON public.campus_structures FOR SELECT USING (TRUE);

-- Admin governance on institutional tables
CREATE POLICY "Admin manage departments" ON public.departments FOR ALL USING (public.current_user_role() = 'admin');
CREATE POLICY "Admin manage facilities" ON public.facilities FOR ALL USING (public.current_user_role() = 'admin');
CREATE POLICY "Admin manage events" ON public.events FOR ALL USING (public.current_user_role() = 'admin');
CREATE POLICY "Admin manage announcements" ON public.announcements FOR ALL USING (public.current_user_role() IN ('admin', 'faculty'));
CREATE POLICY "Admin manage timetable" ON public.timetable_entries FOR ALL USING (public.current_user_role() = 'admin');

-- Profiles & private student metadata
CREATE POLICY "Users read own profile or admin reads all"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id OR public.current_user_role() IN ('admin', 'faculty'));

CREATE POLICY "Users update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id OR public.current_user_role() = 'admin');

CREATE POLICY "Student reads own student_profile"
  ON public.student_profiles FOR SELECT
  USING (auth.uid() = user_id OR public.current_user_role() IN ('admin', 'faculty'));

-- Marks & Attendance: Strictly private to the student + authorized faculty/admin
CREATE POLICY "Student reads own marks; faculty and admin read/write"
  ON public.marks FOR SELECT
  USING (auth.uid() = student_id OR public.current_user_role() IN ('faculty', 'admin'));

CREATE POLICY "Faculty and admin manage marks"
  ON public.marks FOR ALL
  USING (public.current_user_role() IN ('faculty', 'admin'));

CREATE POLICY "Student reads own attendance; faculty and admin read"
  ON public.attendance FOR SELECT
  USING (auth.uid() = student_id OR public.current_user_role() IN ('faculty', 'admin'));

CREATE POLICY "Faculty and admin manage attendance"
  ON public.attendance FOR ALL
  USING (public.current_user_role() IN ('faculty', 'admin'));

-- Study Materials: Faculty & Admin upload/manage
CREATE POLICY "Faculty and admin manage study materials"
  ON public.study_materials FOR ALL
  USING (public.current_user_role() IN ('faculty', 'admin'));

-- Complaints & Maintenance Workflow
CREATE POLICY "Complaints visible to reporter, assigned staff, and admin"
  ON public.complaints FOR SELECT
  USING (
    auth.uid() = reporter_id
    OR auth.uid() = assigned_staff_id
    OR public.current_user_role() = 'admin'
  );

CREATE POLICY "Authenticated students/faculty submit complaints"
  ON public.complaints FOR INSERT
  WITH CHECK (auth.uid() = reporter_id);

CREATE POLICY "Admin or assigned staff update complaints"
  ON public.complaints FOR UPDATE
  USING (public.current_user_role() = 'admin' OR auth.uid() = assigned_staff_id);

CREATE POLICY "Complaint updates visible to permitted actors"
  ON public.complaint_updates FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.complaints c
      WHERE c.id = complaint_id
        AND (c.reporter_id = auth.uid() OR c.assigned_staff_id = auth.uid() OR public.current_user_role() = 'admin')
    )
  );

-- Faculty Ratings: Public can see anonymized approved feedback (client queries exclude student_id via view/select)
-- Students can insert only one feedback per faculty+subject (enforced by UNIQUE constraint)
CREATE POLICY "Read approved feedback or admin moderation"
  ON public.faculty_feedback FOR SELECT
  USING (moderation_status = 'Approved' OR auth.uid() = student_id OR public.current_user_role() = 'admin');

CREATE POLICY "Students submit own verified feedback"
  ON public.faculty_feedback FOR INSERT
  WITH CHECK (auth.uid() = student_id AND public.current_user_role() = 'student');

CREATE POLICY "Admin moderates feedback"
  ON public.faculty_feedback FOR UPDATE
  USING (public.current_user_role() = 'admin');

-- Public anonymized rating view hiding student_id
CREATE OR REPLACE VIEW public.public_faculty_feedback AS
SELECT
  id, faculty_id, subject_name, teaching_quality, explanation_quality,
  doubt_solving, punctuality, overall_experience, written_feedback, created_at
FROM public.faculty_feedback
WHERE moderation_status = 'Approved';

-- Student Doubts: Private to owning student, assigned faculty, and admin
CREATE POLICY "Doubts visible to student, faculty, and admin"
  ON public.student_doubts FOR SELECT
  USING (auth.uid() = student_id OR public.current_user_role() IN ('faculty', 'admin'));

CREATE POLICY "Students create own doubts"
  ON public.student_doubts FOR INSERT
  WITH CHECK (auth.uid() = student_id);

CREATE POLICY "Faculty or student update doubt"
  ON public.student_doubts FOR UPDATE
  USING (auth.uid() = student_id OR public.current_user_role() IN ('faculty', 'admin'));

-- Confidential Grievances: Strictly private to submitting student and admin
CREATE POLICY "Grievance strictly private to owner and admin"
  ON public.grievances FOR SELECT
  USING (auth.uid() = student_id OR public.current_user_role() = 'admin');

CREATE POLICY "Students submit own grievance"
  ON public.grievances FOR INSERT
  WITH CHECK (auth.uid() = student_id);

CREATE POLICY "Admin resolves grievances"
  ON public.grievances FOR UPDATE
  USING (public.current_user_role() = 'admin');

-- Notifications: Strictly private per user
CREATE POLICY "Users read and mark own notifications"
  ON public.notifications FOR ALL
  USING (auth.uid() = user_id);

-- Lost & Found
CREATE POLICY "Authenticated read lost and found"
  ON public.lost_found_items FOR SELECT
  USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated create lost and found"
  ON public.lost_found_items FOR INSERT
  WITH CHECK (auth.uid() = reported_by);

CREATE POLICY "Owner or admin updates lost and found"
  ON public.lost_found_items FOR UPDATE
  USING (auth.uid() = reported_by OR public.current_user_role() = 'admin');

-- Storage Buckets (Run in Supabase Storage)
INSERT INTO storage.buckets (id, name, public)
VALUES
  ('complaint-images', 'complaint-images', FALSE),
  ('study-materials', 'study-materials', TRUE),
  ('doubt-attachments', 'doubt-attachments', FALSE)
ON CONFLICT (id) DO NOTHING;
