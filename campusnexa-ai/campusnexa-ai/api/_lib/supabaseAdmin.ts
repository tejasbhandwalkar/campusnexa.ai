// Shared Vercel Serverless Supabase Helper (ignored as an endpoint because of _lib prefix)
// Uses server-side SUPABASE_SERVICE_ROLE_KEY only — NEVER expose service role keys to browser code.

import { createClient, type SupabaseClient } from '@supabase/supabase-js';

declare const process: { env: Record<string, string | undefined> };

export interface ApiRequest {
  method?: string;
  body?: unknown;
  headers?: Record<string, string | string[] | undefined>;
  query?: Record<string, string | string[] | undefined>;
}

export interface ApiResponse {
  status(code: number): {
    json(payload: unknown): void;
  };
}

export interface AuthenticatedCaller {
  id: string;
  email: string;
  role: 'student' | 'faculty' | 'staff' | 'admin';
  fullName: string;
  department: string;
}

export function getSupabaseServerConfig(): {
  url: string | undefined;
  anonKey: string | undefined;
  serviceRoleKey: string | undefined;
  configured: boolean;
} {
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const anonKey = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const configured = Boolean(
    url &&
      serviceRoleKey &&
      !url.includes('your-project-ref') &&
      !serviceRoleKey.includes('your-server-only')
  );
  return { url, anonKey, serviceRoleKey, configured };
}

export function createAdminSupabaseClient(): SupabaseClient | null {
  const { url, serviceRoleKey, configured } = getSupabaseServerConfig();
  if (!configured || !url || !serviceRoleKey) return null;
  return createClient(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export function parseJsonBody<T extends Record<string, unknown>>(req: ApiRequest): T {
  if (!req.body) return {} as T;
  if (typeof req.body === 'string') {
    return JSON.parse(req.body) as T;
  }
  return req.body as T;
}

export async function verifyBearerCaller(
  req: ApiRequest
): Promise<
  | { mode: 'demo-required' }
  | { mode: 'unauthorized'; error: string }
  | { mode: 'ok'; supabase: SupabaseClient; caller: AuthenticatedCaller }
> {
  const supabase = createAdminSupabaseClient();
  if (!supabase) {
    return { mode: 'demo-required' };
  }

  const rawAuth = req.headers?.authorization || req.headers?.Authorization;
  const headerValue = Array.isArray(rawAuth) ? rawAuth[0] : rawAuth;
  const token = headerValue?.startsWith('Bearer ') ? headerValue.slice(7).trim() : '';

  if (!token) {
    return { mode: 'unauthorized', error: 'Missing Bearer authentication token.' };
  }

  const { data: userData, error: userErr } = await supabase.auth.getUser(token);
  if (userErr || !userData.user) {
    return { mode: 'unauthorized', error: 'Invalid or expired authentication session.' };
  }

  const { data: profile, error: profErr } = await supabase
    .from('profiles')
    .select('id, email, role, full_name, department_name, is_active')
    .eq('id', userData.user.id)
    .single();

  if (profErr || !profile || !profile.is_active) {
    return { mode: 'unauthorized', error: 'Account profile not found or suspended.' };
  }

  return {
    mode: 'ok',
    supabase,
    caller: {
      id: profile.id,
      email: profile.email,
      role: profile.role,
      fullName: profile.full_name,
      department: profile.department_name,
    },
  };
}
