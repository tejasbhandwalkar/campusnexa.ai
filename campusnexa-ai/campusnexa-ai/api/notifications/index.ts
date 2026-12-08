import {
  parseJsonBody,
  verifyBearerCaller,
  type ApiRequest,
  type ApiResponse,
} from '../_lib/supabaseAdmin';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  const auth = await verifyBearerCaller(req);
  if (auth.mode === 'demo-required') {
    res.status(200).json({
      mode: 'demo-required',
      message: 'Supabase server credentials not configured; notifications use Local Demo Mode.',
    });
    return;
  }
  if (auth.mode === 'unauthorized') {
    res.status(401).json({ error: auth.error });
    return;
  }

  const { supabase, caller } = auth;

  if (req.method === 'GET') {
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', caller.id)
      .order('created_at', { ascending: false });

    if (error) {
      res.status(500).json({ error: error.message });
      return;
    }
    res.status(200).json({ mode: 'live', notifications: data || [] });
    return;
  }

  if (req.method === 'PATCH') {
    const body = parseJsonBody<{ notificationId?: string; markAll?: boolean }>(req);
    if (body.markAll) {
      await supabase.from('notifications').update({ is_read: true }).eq('user_id', caller.id);
      res.status(200).json({ mode: 'live', updated: 'all' });
      return;
    }
    if (!body.notificationId) {
      res.status(400).json({ error: 'notificationId or markAll is required.' });
      return;
    }
    await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('id', body.notificationId)
      .eq('user_id', caller.id);

    res.status(200).json({ mode: 'live', updated: body.notificationId });
    return;
  }

  res.status(405).json({ error: 'Method not allowed' });
}
