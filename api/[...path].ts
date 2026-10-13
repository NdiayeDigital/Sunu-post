import type { IncomingMessage, ServerResponse } from 'http';
import app from '../server.ts';

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  try {
    if (req.url) {
      const matchedPath = (req.headers['x-matched-path'] as string) || (req.headers['x-forwarded-uri'] as string);
      if (matchedPath && matchedPath.startsWith('/api')) {
        req.url = matchedPath;
      } else if (req.url.includes('[...path]')) {
        const parsed = new URL(req.url, 'http://localhost');
        const pathParam = parsed.searchParams.get('path');
        if (pathParam) {
          req.url = `/api/${pathParam}`;
        }
      }
    }
    return await (app as any)(req, res);
  } catch (err: any) {
    console.warn('[Vercel API Handler Exception]:', err?.message || err);
    if (!res.headersSent) {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ success: false, error: { message: 'Erreur interne du serveur' } }));
    }
  }
}

