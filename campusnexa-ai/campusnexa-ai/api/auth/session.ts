import {
  getSupabaseServerConfig,
  verifyBearerCaller,
  type ApiRequest,
  type ApiResponse,
} from '../_lib/supabaseAdmin';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const cfg = getSupabaseServerConfig();
  if (!cfg.configured) {
    res.status(200).json({
      mode: 'demo-required',
      authenticated: false,
      message: 'Supabase server credentials not configured; frontend operates in clearly labeled Local Demo Mode.',
    });
    return;
  }

  const auth = await verifyBearerCaller(req);
  if (auth.mode === 'demo-required') {
    res.status(200).json({ mode: 'demo-required', authenticated: false });
    return;
  }
  if (auth.mode === 'unauthorized') {
    res.status(401).json({ mode: 'live', authenticated: false, error: auth.error });
    return;
  }

  res.status(200).json({
    mode: 'live',
    authenticated: true,
    user: auth.caller,
  });
}
