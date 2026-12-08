import {
  parseJsonBody,
  verifyBearerCaller,
  type ApiRequest,
  type ApiResponse,
} from '../_lib/supabaseAdmin';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST' && req.method !== 'PATCH') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const auth = await verifyBearerCaller(req);
  if (auth.mode === 'demo-required') {
    res.status(200).json({
      mode: 'demo-required',
      message: 'Supabase server credentials not set; faculty academic updates use Local Demo Mode.',
    });
    return;
  }
  if (auth.mode === 'unauthorized') {
    res.status(401).json({ error: auth.error });
    return;
  }

  const { supabase, caller } = auth;
  if (caller.role !== 'faculty' && caller.role !== 'admin') {
    res.status(403).json({ error: 'Only authorized faculty or administrators can modify official academic records.' });
    return;
  }

  try {
    const body = parseJsonBody<{
      action?: 'update_mark' | 'update_attendance' | 'answer_doubt';
      recordId?: string;
      internalMarks?: number;
      practicalMarks?: number;
      externalMarks?: number;
      attendedClasses?: number;
      totalClasses?: number;
      facultyResponse?: string;
    }>(req);

    if (body.action === 'update_mark' && body.recordId) {
      const internal = Number(body.internalMarks ?? 0);
      const practical = Number(body.practicalMarks ?? 0);
      const external = Number(body.externalMarks ?? 0);

      if (
        internal < 0 ||
        internal > 40 ||
        practical < 0 ||
        practical > 25 ||
        external < 0 ||
        external > 100
      ) {
        res.status(400).json({ error: 'Mark values exceed permitted grading ranges.' });
        return;
      }

      const total = internal + practical + external;
      const grade = total >= 90 ? 'A+' : total >= 80 ? 'A' : total >= 70 ? 'B+' : total >= 60 ? 'B' : 'C';

      const { data, error } = await supabase
        .from('marks')
        .update({
          internal_marks: internal,
          practical_marks: practical,
          external_marks: external,
          grade,
          updated_by: caller.id,
          updated_at: new Date().toISOString(),
        })
        .eq('id', body.recordId)
        .select('*')
        .single();

      if (error || !data) {
        res.status(500).json({ error: error?.message || 'Unable to update marks.' });
        return;
      }

      await supabase.from('notifications').insert({
        user_id: data.student_id,
        title: 'Official Marks Updated',
        message: `${caller.fullName} updated your marks (${total}/100, Grade ${grade}).`,
        category: 'Academic',
        link_path: '/student/academics',
      });

      res.status(200).json({ mode: 'live', mark: data });
      return;
    }

    if (body.action === 'update_attendance' && body.recordId) {
      const attended = Number(body.attendedClasses ?? 0);
      const total = Number(body.totalClasses ?? 0);
      if (attended < 0 || total < 0 || attended > total) {
        res.status(400).json({ error: 'Attended classes must be between 0 and total classes.' });
        return;
      }

      const { data, error } = await supabase
        .from('attendance')
        .update({
          attended_classes: attended,
          total_classes: total,
          updated_by: caller.id,
          updated_at: new Date().toISOString(),
        })
        .eq('id', body.recordId)
        .select('*')
        .single();

      if (error || !data) {
        res.status(500).json({ error: error?.message || 'Unable to update attendance.' });
        return;
      }

      const pct = total > 0 ? Math.round((attended / total) * 100) : 100;
      if (pct < 75) {
        await supabase.from('notifications').insert({
          user_id: data.student_id,
          title: `Low Attendance Alert (${pct}%)`,
          message: `Your attendance dropped to ${pct}% (below 75% requirement).`,
          category: 'Attendance',
          link_path: '/student/academics',
        });
      }

      res.status(200).json({ mode: 'live', attendance: data });
      return;
    }

    if (body.action === 'answer_doubt' && body.recordId) {
      const responseText = String(body.facultyResponse || '').trim();
      if (responseText.length < 5) {
        res.status(400).json({ error: 'Faculty response must be at least 5 characters.' });
        return;
      }

      const { data, error } = await supabase
        .from('student_doubts')
        .update({
          faculty_response: responseText,
          status: 'Resolved',
          updated_at: new Date().toISOString(),
        })
        .eq('id', body.recordId)
        .select('*')
        .single();

      if (error || !data) {
        res.status(500).json({ error: error?.message || 'Unable to save doubt response.' });
        return;
      }

      await supabase.from('notifications').insert({
        user_id: data.student_id,
        title: `Doubt Answered: ${data.title}`,
        message: `${caller.fullName} posted a faculty explanation for your question.`,
        category: 'Doubt',
        link_path: '/doubts',
      });

      res.status(200).json({ mode: 'live', doubt: data });
      return;
    }

    res.status(400).json({ error: 'Unsupported faculty action.' });
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Faculty API error' });
  }
}
