// Vercel serverless proxy. The API key lives only in server-side env vars.
const ALLOWED = new Set([
  'quote', 'search', 'stock/profile2', 'stock/candle', 'company-news', 'news',
  'calendar/earnings', 'calendar/ipo', 'forex/rates',
]);

export default async function handler(req, res) {
  const key = process.env.FINNHUB_API_KEY;
  if (!key) return res.status(500).json({ error: 'Server is missing FINNHUB_API_KEY.' });
  const { endpoint, ...params } = req.query;
  if (!ALLOWED.has(endpoint)) return res.status(400).json({ error: 'Endpoint not allowed.' });
  const qs = new URLSearchParams(params);
  qs.set('token', key);
  try {
    const upstream = await fetch(`https://finnhub.io/api/v1/${endpoint}?${qs}`);
    const body = await upstream.text();
    res.setHeader('Content-Type', 'application/json');
    if (upstream.ok) res.setHeader('Cache-Control', 's-maxage=30, stale-while-revalidate=60');
    return res.status(upstream.status).send(body || '{}');
  } catch {
    return res.status(502).json({ error: 'Could not reach Finnhub.' });
  }
}
