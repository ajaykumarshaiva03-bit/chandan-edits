import { createClient } from '@supabase/supabase-js';

const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const windowMs = 10 * 60 * 1000;
  const maxRequests = 5;
  const entry = rateLimitMap.get(ip);

  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + windowMs });
    return true;
  }

  if (entry.count >= maxRequests) {
    return false;
  }

  entry.count += 1;
  return true;
}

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
  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed.' }, 405);
  }

  const clientIp =
    req.headers.get('x-nf-client-connection-ip') ||
    (req.headers.get('x-forwarded-for') || 'unknown').split(',')[0].trim();

  if (!checkRateLimit(clientIp)) {
    return jsonResponse(
      { error: 'Too many messages sent recently. Please wait a few minutes and try again.' },
      429
    );
  }

  let parsedBody: Record<string, unknown>;
  try {
    const raw = await req.json();
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      return jsonResponse({ error: 'Invalid request body.' }, 400);
    }
    parsedBody = raw as Record<string, unknown>;
  } catch {
    return jsonResponse({ error: 'Invalid request body.' }, 400);
  }

  const honeypot = typeof parsedBody.website === 'string' ? parsedBody.website.trim() : '';
  if (honeypot.length > 0) {
    return jsonResponse({ ok: true }, 200);
  }

  const name = typeof parsedBody.name === 'string' ? parsedBody.name.trim() : '';
  const email = typeof parsedBody.email === 'string' ? parsedBody.email.trim() : '';
  const subject = typeof parsedBody.subject === 'string' ? parsedBody.subject.trim() : '';
  const message = typeof parsedBody.message === 'string' ? parsedBody.message.trim() : '';

  if (name.length < 2 || name.length > 120) {
    return jsonResponse({ error: 'Please enter a valid name (2-120 characters).' }, 400);
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) {
    return jsonResponse({ error: 'Please enter a valid email address.' }, 400);
  }
  if (subject.length < 2 || subject.length > 200) {
    return jsonResponse({ error: 'Please enter a subject (2-200 characters).' }, 400);
  }
  if (message.length < 5 || message.length > 5000) {
    return jsonResponse({ error: 'Please enter a message (5-5000 characters).' }, 400);
  }

  const supabaseUrl = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim();
  const supabaseAnonKey = (
    process.env.SUPABASE_ANON_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY ||
    ''
  ).trim();

  if (!supabaseUrl || !supabaseAnonKey) {
    return jsonResponse(
      { error: 'Database connection is not configured yet. Please configure Supabase environment variables.' },
      503
    );
  }

  try {
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      auth: { persistSession: false },
    });

    const { error } = await supabase.from('contact_messages').insert({
      name,
      email,
      subject,
      message,
    });

    if (error) {
      return jsonResponse({ error: 'Unable to save your message right now.' }, 500);
    }

    return jsonResponse({ ok: true }, 201);
  } catch {
    return jsonResponse({ error: 'Unexpected error while submitting your message.' }, 500);
  }
}
