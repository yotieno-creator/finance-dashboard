// All requests go to our own serverless endpoint; the key is never in the browser.
const cache = new Map();

export function fh(endpoint, params = {}, ttl = 60000) {
  const qs = new URLSearchParams({ endpoint, ...params }).toString();
  const hit = cache.get(qs);
  if (hit && Date.now() - hit.t < ttl) return hit.p;
  const p = fetch('/api/finnhub?' + qs).then(async (r) => {
    let d = null;
    try { d = await r.json(); } catch { /* empty body */ }
    if (!r.ok) {
      const msg = r.status === 429 ? 'Rate limit reached. Please wait a moment and retry.'
        : r.status === 403 ? 'This data is not available on the free Finnhub plan.'
        : (d && d.error) || `Request failed (${r.status}).`;
      const e = new Error(msg); e.status = r.status; throw e;
    }
    return d;
  }).catch((e) => { cache.delete(qs); throw e; });
  cache.set(qs, { t: Date.now(), p });
  return p;
}

const day = (d) => Math.floor(d / 1000);
export const quote = (symbol) => fh('quote', { symbol }, 30000);
export const profile = (symbol) => fh('stock/profile2', { symbol }, 3600000);
export const search = (q) => fh('search', { q }, 300000);
export const candles = (symbol, resolution, days) => {
  const to = Date.now();
  return fh('stock/candle', { symbol, resolution, from: day(to - days * 864e5), to: day(to) }, 300000);
};
export const companyNews = (symbol) => {
  const to = new Date(), from = new Date(Date.now() - 7 * 864e5);
  const f = (d) => d.toISOString().slice(0, 10);
  return fh('company-news', { symbol, from: f(from), to: f(to) }, 300000);
};
export const marketNews = (category = 'general') => fh('news', { category }, 300000);
export const earnings = (from, to) => fh('calendar/earnings', { from, to }, 900000);
export const ipos = (from, to) => fh('calendar/ipo', { from, to }, 900000);
export const fxRates = (base = 'USD') => fh('forex/rates', { base }, 900000);
