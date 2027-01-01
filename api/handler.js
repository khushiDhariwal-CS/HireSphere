import app from '../backend/src/app.js';
import { connectDB } from '../backend/src/config/db.js';

export default async function handler(req, res) {
  // Standalone Vercel functions need an explicit rewrite for nested API paths.
  // Preserve the incoming API path; recover it from the routing capture only
  // when the runtime presents the rewritten target URL.
  const url = new URL(req.url, 'http://localhost');
  const routed = url.searchParams.get('__hire_route');
  url.searchParams.delete('__hire_route');
  if (url.pathname === '/api/handler') {
    if (!routed || !/^[a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_-]+)*$/.test(routed))
      return res.status(404).json({ success: false, message: 'API route not found.' });
    url.pathname = '/api/' + routed;
  }
  req.url = url.pathname + url.search;
  try {
    await connectDB();
  } catch {
    return res.status(503).json({ success: false, message: 'Database unavailable. Please retry.' });
  }
  return app(req, res);
}
