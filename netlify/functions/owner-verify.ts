import { createClient } from '@supabase/supabase-js';

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
    },
  });
}

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'GET') {
    return jsonResponse({ authorized: false, error: 'Method not allowed.' }, 405);
  }

  const supabaseUrl = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim();
  const supabaseAnonKey = (
    process.env.SUPABASE_ANON_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY ||
    ''
  ).trim();

  if (!supabaseUrl || !supabaseAnonKey) {
    return jsonResponse({ authorized: false, error: 'Supabase is not configured.' }, 503);
  }

  const authHeader = req.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return jsonResponse({ authorized: false, error: 'Missing authorization token.' }, 401);
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    return jsonResponse({ authorized: false, error: 'Invalid authorization token.' }, 401);
  }

  try {
    const authedClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: `Bearer ${token}` } },
      auth: { persistSession: false },
    });

    const { data: userData, error: userErr } = await authedClient.auth.getUser(token);
    if (userErr || !userData.user) {
      return jsonResponse({ authorized: false, error: 'Invalid or expired session.' }, 401);
    }

    const isAuthorizedEmail =
      (userData.user.email || '').trim().toLowerCase() === 'chandanrvchandanrv@gmail.com';

    const { data: profile, error: profileErr } = await authedClient
      .from('profiles')
      .select('id, role, full_name')
      .eq('id', userData.user.id)
      .maybeSingle();

    if (!isAuthorizedEmail || profileErr || !profile || profile.role !== 'owner') {
      return jsonResponse({ authorized: false, error: 'Owner permissions required.' }, 403);
    }

    return jsonResponse({
      authorized: true,
      userId: userData.user.id,
      email: userData.user.email,
      fullName: profile.full_name,
    });
  } catch {
    return jsonResponse({ authorized: false, error: 'Verification failed.' }, 500);
  }
}
