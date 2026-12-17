import { AlertCircle, ChevronLeft, ChevronRight, Inbox, TrendingDown, TrendingUp } from 'lucide-react';
import { pct, tone } from '../utils/format.js';

export const Card = ({ className = '', children }) => (
  <div className={`rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 ${className}`}>{children}</div>
);
export const Skeleton = ({ className = '' }) => <div className={`animate-pulse rounded bg-slate-200 dark:bg-slate-800 ${className}`} />;
export const ErrorBox = ({ message }) => (
  <div className="flex items-start gap-2 rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
    <AlertCircle size={18} className="mt-0.5 shrink-0" /><span>{message}</span>
  </div>
);
export const Empty = ({ text }) => (
  <div className="flex flex-col items-center gap-2 py-10 text-sm text-slate-500"><Inbox size={28} />{text}</div>
);
export const Change = ({ d, dp }) => (
  <span className={`inline-flex items-center gap-1 font-medium ${tone(dp)}`}>
    {dp > 0 ? <TrendingUp size={14} /> : dp < 0 ? <TrendingDown size={14} /> : null}
    {d == null ? 'N/A' : `${d > 0 ? '+' : ''}${d.toFixed(2)}`} ({pct(dp)})
  </span>
);
export const Stat = ({ label, children, loading }) => (
  <Card className="p-4 fade-in">
    <div className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</div>
    <div className="mt-1 text-xl font-semibold">{loading ? <Skeleton className="h-6 w-24" /> : children}</div>
  </Card>
);
export const Pager = ({ page, pages, onChange }) => pages > 1 && (
  <div className="flex items-center justify-end gap-2 p-3 text-sm">
    <button className="btn-ghost" disabled={page <= 1} onClick={() => onChange(page - 1)}><ChevronLeft size={14} /></button>
    <span>Page {page} of {pages}</span>
    <button className="btn-ghost" disabled={page >= pages} onClick={() => onChange(page + 1)}><ChevronRight size={14} /></button>
  </div>
);
export const SortTh = ({ k, sort, toggle, children }) => (
  <th className="cursor-pointer select-none" onClick={() => toggle(k)}>{children}{sort.key === k ? (sort.dir === 'asc' ? ' ▲' : ' ▼') : ''}</th>
);
export const go = (path) => { window.location.hash = path; };
