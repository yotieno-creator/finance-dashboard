import { useEffect, useState } from 'react';
import { BarChart3, Bell, CalendarDays, GitCompare, LayoutDashboard, Menu, Moon, Newspaper, Search, Star, Sun, Wallet, X } from 'lucide-react';
import { useApp } from '../context.jsx';
import { search } from '../services/api.js';
import { go } from './ui.jsx';

const NAV = [
  ['dashboard', 'Dashboard', LayoutDashboard], ['watchlist', 'Watchlist', Star], ['portfolio', 'Portfolio', Wallet],
  ['compare', 'Compare', GitCompare], ['news', 'News', Newspaper], ['alerts', 'Alerts', Bell], ['calendar', 'Calendar & FX', CalendarDays],
];

export function Sidebar({ page, open, onClose }) {
  return (
    <>
      {open && <div className="fixed inset-0 z-30 bg-black/50 lg:hidden" onClick={onClose} />}
      <aside className={`fixed inset-y-0 left-0 z-40 w-60 border-r border-slate-200 bg-white p-4 transition-transform dark:border-slate-800 dark:bg-slate-900 lg:translate-x-0 ${open ? '' : '-translate-x-full'}`}>
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2 text-lg font-bold"><BarChart3 className="text-emerald-500" />MarketPulse</div>
          <button className="lg:hidden" onClick={onClose} aria-label="Close menu"><X size={20} /></button>
        </div>
        <nav className="space-y-1">
          {NAV.map(([id, label, Icon]) => (
            <a key={id} href={`#/${id}`} onClick={onClose}
              className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition ${page === id ? 'bg-emerald-600 text-white' : 'hover:bg-slate-100 dark:hover:bg-slate-800'}`}>
              <Icon size={18} />{label}
            </a>
          ))}
        </nav>
        <p className="absolute bottom-4 left-4 right-4 text-xs text-slate-500">Educational use only. Not financial advice. No real trades are made.</p>
      </aside>
    </>
  );
}

function SearchBox() {
  const [q, setQ] = useState('');
  const [res, setRes] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => {
    if (q.trim().length < 2) { setRes(null); setErr(''); return; }
    const t = setTimeout(() => {
      search(q.trim()).then((d) => { setRes((d.result || []).filter((r) => r.type === 'Common Stock' && !r.symbol.includes('.')).slice(0, 8)); setErr(''); })
        .catch((e) => setErr(e.message));
    }, 400);
    return () => clearTimeout(t);
  }, [q]);
  const pick = (s) => { setQ(''); setRes(null); go(`/stock/${s}`); };
  return (
    <div className="relative w-full max-w-md">
      <Search size={16} className="absolute left-3 top-2.5 text-slate-400" />
      <input className="input pl-9" placeholder="Search company or ticker (e.g. Apple, AAPL)" value={q} onChange={(e) => setQ(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && q.trim() && pick(q.trim().toUpperCase())} />
      {(res || err) && (
        <div className="absolute z-20 mt-1 w-full overflow-hidden rounded-lg border border-slate-200 bg-white shadow-lg dark:border-slate-700 dark:bg-slate-900">
          {err ? <div className="p-3 text-sm text-red-500">{err}</div>
            : res.length === 0 ? <div className="p-3 text-sm text-slate-500">No matching US stocks found.</div>
            : res.map((r) => (
              <button key={r.symbol} onClick={() => pick(r.symbol)} className="flex w-full justify-between px-3 py-2 text-left text-sm hover:bg-slate-100 dark:hover:bg-slate-800">
                <span className="font-semibold">{r.symbol}</span><span className="truncate pl-3 text-slate-500">{r.description}</span>
              </button>))}
        </div>
      )}
    </div>
  );
}

export function Header({ onMenu }) {
  const { theme, setTheme } = useApp();
  return (
    <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-slate-200 bg-white/80 px-4 py-3 backdrop-blur dark:border-slate-800 dark:bg-slate-950/80">
      <button className="lg:hidden" onClick={onMenu} aria-label="Open menu"><Menu size={22} /></button>
      <SearchBox />
      <button className="btn-ghost ml-auto" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label="Toggle theme">
        {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
      </button>
    </header>
  );
}

export function Toasts() {
  const { toasts } = useApp();
  return (
    <div className="fixed bottom-4 right-4 z-50 space-y-2">
      {toasts.map((t) => (
        <div key={t.id} className={`fade-in max-w-xs rounded-lg px-4 py-3 text-sm text-white shadow-lg ${t.type === 'alert' ? 'bg-amber-600' : 'bg-slate-800'}`}>{t.msg}</div>
      ))}
    </div>
  );
}
