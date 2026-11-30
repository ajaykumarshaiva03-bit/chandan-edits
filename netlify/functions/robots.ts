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
  const robots = [
    'User-agent: *',
    'Allow: /',
    'Disallow: /owner/',
    'Disallow: /api/',
    'Disallow: /.netlify/',
    '',
    `Sitemap: ${baseUrl}/sitemap.xml`,
  ].join('\n');

  return new Response(robots, {
    status: 200,
    headers: {
      'content-type': 'text/plain; charset=utf-8',
    },
  });
}
