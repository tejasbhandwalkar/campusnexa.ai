import { verifyBearerCaller, type ApiRequest, type ApiResponse } from '../_lib/supabaseAdmin';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const auth = await verifyBearerCaller(req);
  if (auth.mode === 'demo-required') {
    res.status(200).json({
      mode: 'demo-required',
      message: 'Supabase server credentials not configured; private academic isolation runs in Demo Mode.',
    });
    return;
  }
  if (auth.mode === 'unauthorized') {
    res.status(401).json({ error: auth.error });
    return;
  }

  const { supabase, caller } = auth;
  if (caller.role !== 'student') {
    res.status(403).json({ error: 'Student role required for private student academic endpoint.' });
    return;
  }

  const [studentRes, marksRes, attRes, timetableRes, assignRes] = await Promise.all([
    supabase.from('student_profiles').select('*').eq('user_id', caller.id).maybeSingle(),
    supabase
      .from('marks')
      .select('*, subjects(code, name, semester)')
      .eq('student_id', caller.id),
    supabase
      .from('attendance')
      .select('*, subjects(code, name)')
      .eq('student_id', caller.id),
    supabase.from('timetable_entries').select('*').eq('department_name', caller.department),
    supabase.from('assignments').select('*').eq('department_name', caller.department),
  ]);

  res.status(200).json({
    mode: 'live',
    studentProfile: studentRes.data,
    marks: marksRes.data || [],
    attendance: attRes.data || [],
    timetable: timetableRes.data || [],
    assignments: assignRes.data || [],
  });
}
