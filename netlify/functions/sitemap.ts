import { createClient } from '@supabase/supabase-js';

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function resolveBaseUrl(req: Request): string {
  const configured =
    (process.env.APP_URL && process.env.APP_URL !== 'MY_APP_URL' ? process.env.APP_URL : '') ||
    process.env.URL ||
    '';

  if (configured) {
    return configured.replace(/\/+$/, '');
  }

  const proto = req.headers.get('x-forwarded-proto') || 'https';
  const host = req.headers.get('x-forwarded-host') || req.headers.get('host');
  if (host) {
    return `${proto}://${host}`;
  }

  return new URL(req.url).origin;
}

export default async function handler(req: Request): Promise<Response> {
  const baseUrl = resolveBaseUrl(req);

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

  const supabaseUrl = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim();
  const supabaseAnonKey = (
    process.env.SUPABASE_ANON_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY ||
    ''
  ).trim();

  if (supabaseUrl && supabaseAnonKey) {
    try {
      const supabase = createClient(supabaseUrl, supabaseAnonKey, {
        auth: { persistSession: false },
      });
      const [tipsRes, tutorialsRes] = await Promise.all([
        supabase.from('editing_tips').select('slug, updated_at').eq('status', 'published'),
        supabase.from('tutorials').select('slug, updated_at').eq('status', 'published'),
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
      // Fallback cleanly to static routes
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

  return new Response(xml, {
    status: 200,
    headers: {
      'content-type': 'application/xml; charset=utf-8',
    },
  });
}
