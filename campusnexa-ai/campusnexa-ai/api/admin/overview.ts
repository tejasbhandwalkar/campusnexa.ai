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
      message: 'Supabase server credentials not set; admin analytics use Local Demo Mode.',
    });
    return;
  }
  if (auth.mode === 'unauthorized') {
    res.status(401).json({ error: auth.error });
    return;
  }

  const { supabase, caller } = auth;
  if (caller.role !== 'admin') {
    res.status(403).json({ error: 'Administrator role required.' });
    return;
  }

  const [studentsCount, facultyCount, complaintsRes, departmentsCount, facilitiesCount, grievancesRes] =
    await Promise.all([
      supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('role', 'student'),
      supabase.from('faculty_profiles').select('id', { count: 'exact', head: true }),
      supabase.from('complaints').select('id, status, category, priority'),
      supabase.from('departments').select('id', { count: 'exact', head: true }),
      supabase.from('facilities').select('id', { count: 'exact', head: true }),
      supabase.from('grievances').select('id, status'),
    ]);

  const complaints = complaintsRes.data || [];
  const pendingComplaints = complaints.filter((c) => c.status !== 'Resolved').length;
  const resolvedComplaints = complaints.filter((c) => c.status === 'Resolved').length;
  const openGrievances = (grievancesRes.data || []).filter((g) => g.status !== 'Resolved').length;

  res.status(200).json({
    mode: 'live',
    metrics: {
      totalStudents: studentsCount.count || 0,
      totalFaculty: facultyCount.count || 0,
      totalComplaints: complaints.length,
      pendingComplaints,
      resolvedComplaints,
      totalDepartments: departmentsCount.count || 0,
      totalFacilities: facilitiesCount.count || 0,
      openGrievances,
    },
  });
}
