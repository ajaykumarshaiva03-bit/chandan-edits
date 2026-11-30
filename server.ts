import express, { Request, Response } from 'express';
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const SUPABASE_URL = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '';
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || '';

const getSupabaseClient = () => {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) return null;
  return createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: false },
  });
};

// Simple in-memory rate limit store for contact submissions
const contactRateLimitMap = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const windowMs = 10 * 60 * 1000; // 10 minutes
  const maxRequests = 5;
  const entry = contactRateLimitMap.get(ip);

  if (!entry || now > entry.resetAt) {
    contactRateLimitMap.set(ip, { count: 1, resetAt: now + windowMs });
    return true;
  }

  if (entry.count >= maxRequests) {
    return false;
  }

  entry.count += 1;
  return true;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function getBaseUrl(req: Request): string {
  if (process.env.APP_URL && process.env.APP_URL !== 'MY_APP_URL') {
    return process.env.APP_URL.replace(/\/+$/, '');
  }
  const proto = (req.headers['x-forwarded-proto'] as string) || req.protocol || 'https';
  const host = (req.headers['x-forwarded-host'] as string) || req.get('host') || `localhost:${PORT}`;
  return `${proto}://${host}`;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));

  // Health & configuration status
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      supabaseConfigured: Boolean(SUPABASE_URL && SUPABASE_ANON_KEY),
    });
  });

  // Public Supabase runtime config (anon key is publishable by design)
  app.get('/api/public-config', (_req: Request, res: Response) => {
    res.json({
      supabaseUrl: SUPABASE_URL,
      supabaseAnonKey: SUPABASE_ANON_KEY,
    });
  });

  // Server-side verified owner check endpoint
  app.get('/api/owner/verify', async (req: Request, res: Response) => {
    const supabase = getSupabaseClient();
    if (!supabase) {
      return res.status(503).json({ authorized: false, error: 'Supabase is not configured.' });
    }

    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ authorized: false, error: 'Missing authorization token.' });
    }

    const token = authHeader.slice('Bearer '.length).trim();
    if (!token) {
      return res.status(401).json({ authorized: false, error: 'Invalid authorization token.' });
    }

    try {
      const authedClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
        global: { headers: { Authorization: `Bearer ${token}` } },
        auth: { persistSession: false },
      });

      const { data: userData, error: userErr } = await authedClient.auth.getUser(token);
      if (userErr || !userData.user) {
        return res.status(401).json({ authorized: false, error: 'Invalid or expired session.' });
      }

      const isAuthorizedEmail =
        (userData.user.email || '').trim().toLowerCase() === 'chandanrvchandanrv@gmail.com';

      const { data: profile, error: profileErr } = await authedClient
        .from('profiles')
        .select('id, role, full_name')
        .eq('id', userData.user.id)
        .maybeSingle();

      if (!isAuthorizedEmail || profileErr || !profile || profile.role !== 'owner') {
        return res.status(403).json({ authorized: false, error: 'Owner permissions required.' });
      }

      return res.json({
        authorized: true,
        userId: userData.user.id,
        email: userData.user.email,
        fullName: profile.full_name,
      });
    } catch {
      return res.status(500).json({ authorized: false, error: 'Verification failed.' });
    }
  });

  // Contact form submission with server-side validation, honeypot & rate limit
  app.post('/api/contact', async (req: Request, res: Response) => {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(clientIp)) {
      return res.status(429).json({
        error: 'Too many messages sent recently. Please wait a few minutes and try again.',
      });
    }

    const body = req.body || {};
    const honeypot = typeof body.website === 'string' ? body.website.trim() : '';
    if (honeypot.length > 0) {
      // Silently accept honeypot traps without saving
      return res.status(200).json({ ok: true });
    }

    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim() : '';
    const subject = typeof body.subject === 'string' ? body.subject.trim() : '';
    const message = typeof body.message === 'string' ? body.message.trim() : '';

    if (name.length < 2 || name.length > 120) {
      return res.status(400).json({ error: 'Please enter a valid name (2-120 characters).' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (subject.length < 2 || subject.length > 200) {
      return res.status(400).json({ error: 'Please enter a subject (2-200 characters).' });
    }
    if (message.length < 5 || message.length > 5000) {
      return res.status(400).json({ error: 'Please enter a message (5-5000 characters).' });
    }

    const supabase = getSupabaseClient();
    if (!supabase) {
      return res.status(503).json({
        error: 'Database connection is not configured yet. Please configure Supabase environment variables.',
      });
    }

    try {
      const { error } = await supabase.from('contact_messages').insert({
        name,
        email,
        subject,
        message,
      });

      if (error) {
        return res.status(500).json({ error: 'Unable to save your message right now.' });
      }

      return res.status(201).json({ ok: true });
    } catch {
      return res.status(500).json({ error: 'Unexpected error while submitting your message.' });
    }
  });

  // Robots.txt (Disallows private /owner routes)
  app.get('/robots.txt', (req: Request, res: Response) => {
    const baseUrl = getBaseUrl(req);
    const robots = [
      'User-agent: *',
      'Allow: /',
      'Disallow: /owner/',
      'Disallow: /api/',
      '',
      `Sitemap: ${baseUrl}/sitemap.xml`,
    ].join('\n');

    res.type('text/plain').send(robots);
  });

  // Dynamic Sitemap.xml
  app.get('/sitemap.xml', async (req: Request, res: Response) => {
    const baseUrl = getBaseUrl(req);
    const staticRoutes = [
      '/',
      '/about',
      '/portfolio',
      '/instagram',
      '/ai-prompts/photo',
      '/ai-prompts/video',
      '/ai-prompts/image',
      '/editing-tips',
      '/capcut-templates',
      '/vn-templates',
      '/tutorials',
      '/contact',
    ];

    const urls: Array<{ loc: string; lastmod?: string }> = staticRoutes.map((route) => ({
      loc: `${baseUrl}${route}`,
    }));

    const supabase = getSupabaseClient();
    if (supabase) {
      try {
        const [tipsRes, tutorialsRes] = await Promise.all([
          supabase
            .from('editing_tips')
            .select('slug, updated_at')
            .eq('status', 'published'),
          supabase
            .from('tutorials')
            .select('slug, updated_at')
            .eq('status', 'published'),
        ]);

        if (tipsRes.data) {
          for (const tip of tipsRes.data) {
            if (tip.slug) {
              urls.push({
                loc: `${baseUrl}/editing-tips/${encodeURIComponent(tip.slug)}`,
                lastmod: tip.updated_at ? new Date(tip.updated_at).toISOString() : undefined,
              });
            }
          }
        }

        if (tutorialsRes.data) {
          for (const tutorial of tutorialsRes.data) {
            if (tutorial.slug) {
              urls.push({
                loc: `${baseUrl}/tutorials/${encodeURIComponent(tutorial.slug)}`,
                lastmod: tutorial.updated_at ? new Date(tutorial.updated_at).toISOString() : undefined,
              });
            }
          }
        }
      } catch {
        // Fallback cleanly to static public routes
      }
    }

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (entry) => `  <url>
    <loc>${escapeXml(entry.loc)}</loc>${entry.lastmod ? `\n    <lastmod>${escapeXml(entry.lastmod)}</lastmod>` : ''}
  </url>`
  )
  .join('\n')}
</urlset>`;

    res.type('application/xml').send(xml);
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CHANDAN EDITS server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
