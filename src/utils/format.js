export const money = (n) => (n == null || isNaN(n) ? 'N/A' : n.toLocaleString('en-US', { style: 'currency', currency: 'USD' }));
export const pct = (n) => (n == null || isNaN(n) ? 'N/A' : `${n > 0 ? '+' : ''}${n.toFixed(2)}%`);
export const compact = (n) => (n == null || isNaN(n) ? 'N/A' : Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 2 }).format(n));
export const tone = (n) => (n > 0 ? 'text-emerald-500' : n < 0 ? 'text-red-500' : 'text-slate-400');
export const validQuote = (q) => q && typeof q.c === 'number' && q.c > 0;
export const heat = (dp = 0) => {
  const a = Math.min(0.25 + Math.abs(dp) / 4, 0.95);
  return dp >= 0 ? `rgba(16,185,129,${a})` : `rgba(239,68,68,${a})`;
};
export const dateStr = (d) => d.toISOString().slice(0, 10);
