import {
  parseJsonBody,
  verifyBearerCaller,
  type ApiRequest,
  type ApiResponse,
} from '../_lib/supabaseAdmin';

const VALID_PRIORITIES = new Set(['Low', 'Medium', 'High', 'Critical']);
const VALID_STATUSES = new Set(['Submitted', 'Under Review', 'Assigned', 'In Progress', 'Resolved']);

export default async function handler(req: ApiRequest, res: ApiResponse) {
  const auth = await verifyBearerCaller(req);
  if (auth.mode === 'demo-required') {
    res.status(200).json({
      mode: 'demo-required',
      message: 'Supabase server credentials not set; client persists complaints in Local Demo Mode.',
    });
    return;
  }
  if (auth.mode === 'unauthorized') {
    res.status(401).json({ error: auth.error });
    return;
  }

  const { supabase, caller } = auth;

  try {
    if (req.method === 'GET') {
      let query = supabase
        .from('complaints')
        .select('*, complaint_updates(*)')
        .order('created_at', { ascending: false });

      if (caller.role === 'student' || caller.role === 'faculty') {
        query = query.eq('reporter_id', caller.id);
      } else if (caller.role === 'staff') {
        query = query.eq('assigned_staff_id', caller.id);
      }

      const { data, error } = await query;
      if (error) {
        res.status(500).json({ error: error.message });
        return;
      }
      res.status(200).json({ mode: 'live', complaints: data || [] });
      return;
    }

    if (req.method === 'POST') {
      const body = parseJsonBody<{
        title?: string;
        category?: string;
        description?: string;
        building?: string;
        floor?: string;
        roomNumber?: string;
        priority?: string;
        photoUrl?: string;
      }>(req);

      const title = String(body.title || '').trim();
      const description = String(body.description || '').trim();
      const category = String(body.category || 'Other campus-related issues').trim();
      const building = String(body.building || 'Main Central Block').trim();
      const floor = String(body.floor || 'Ground Floor').trim();
      const roomNumber = String(body.roomNumber || 'General').trim();
      const priority = VALID_PRIORITIES.has(String(body.priority)) ? String(body.priority) : 'Medium';

      if (title.length < 5 || description.length < 10) {
        res.status(400).json({ error: 'Title (min 5 chars) and description (min 10 chars) are required.' });
        return;
      }

      const ticketCode = `CNX-${Math.floor(1000 + Math.random() * 9000)}`;
      const { data: created, error } = await supabase
        .from('complaints')
        .insert({
          ticket_code: ticketCode,
          title,
          category,
          description,
          building,
          floor,
          room_number: roomNumber,
          priority,
          status: 'Submitted',
          photo_url: body.photoUrl ? String(body.photoUrl) : null,
          reporter_id: caller.id,
        })
        .select('*')
        .single();

      if (error || !created) {
        res.status(500).json({ error: error?.message || 'Failed to create complaint' });
        return;
      }

      await supabase.from('complaint_updates').insert({
        complaint_id: created.id,
        status: 'Submitted',
        note: 'Complaint logged via CampusNexa.ai API.',
        actor_id: caller.id,
        actor_name: caller.fullName,
      });

      const { data: admins } = await supabase.from('profiles').select('id').eq('role', 'admin').limit(3);
      for (const adm of admins || []) {
        await supabase.from('notifications').insert({
          user_id: adm.id,
          title: `New ${priority} Complaint ${ticketCode}`,
          message: `${title} (${building} • ${roomNumber})`,
          category: 'Complaint',
          link_path: `/admin/complaints/${created.id}`,
        });
      }

      res.status(201).json({ mode: 'live', complaint: created });
      return;
    }

    if (req.method === 'PATCH') {
      const body = parseJsonBody<{
        complaintId?: string;
        status?: string;
        note?: string;
        assignedStaffId?: string;
        resolutionNotes?: string;
      }>(req);

      const complaintId = String(body.complaintId || '').trim();
      const status = String(body.status || '').trim();
      if (!complaintId || !VALID_STATUSES.has(status)) {
        res.status(400).json({ error: 'Valid complaintId and status are required.' });
        return;
      }

      const { data: existing } = await supabase
        .from('complaints')
        .select('id, reporter_id, assigned_staff_id, ticket_code, title')
        .eq('id', complaintId)
        .single();

      if (!existing) {
        res.status(404).json({ error: 'Complaint not found.' });
        return;
      }

      const isAuthorized =
        caller.role === 'admin' || (caller.role === 'staff' && existing.assigned_staff_id === caller.id);

      if (!isAuthorized) {
        res.status(403).json({ error: 'Only administrators or assigned maintenance staff can update tickets.' });
        return;
      }

      const updates: Record<string, unknown> = {
        status,
        updated_at: new Date().toISOString(),
      };
      if (caller.role === 'admin' && body.assignedStaffId) {
        updates.assigned_staff_id = body.assignedStaffId;
      }
      if (body.resolutionNotes) {
        updates.resolution_notes = String(body.resolutionNotes);
      }

      const { data: updated, error: upErr } = await supabase
        .from('complaints')
        .update(updates)
        .eq('id', complaintId)
        .select('*')
        .single();

      if (upErr) {
        res.status(500).json({ error: upErr.message });
        return;
      }

      await supabase.from('complaint_updates').insert({
        complaint_id: complaintId,
        status,
        note: String(body.note || `Status updated to ${status}`).slice(0, 500),
        actor_id: caller.id,
        actor_name: caller.fullName,
      });

      await supabase.from('notifications').insert({
        user_id: existing.reporter_id,
        title: `Complaint ${existing.ticket_code}: ${status}`,
        message: String(body.note || `Your complaint "${existing.title}" is now ${status}.`),
        category: 'Complaint',
        link_path: `/student/complaints/${complaintId}`,
      });

      res.status(200).json({ mode: 'live', complaint: updated });
      return;
    }

    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Complaint API error' });
  }
}
