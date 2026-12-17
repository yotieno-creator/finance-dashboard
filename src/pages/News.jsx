import { useState } from 'react';
import useAsync from '../hooks/useAsync.js';
import { marketNews } from '../services/api.js';
import NewsList from '../components/NewsList.jsx';
import { ErrorBox, Skeleton } from '../components/ui.jsx';

const CATS = [['general', 'General'], ['forex', 'Forex'], ['crypto', 'Crypto'], ['merger', 'Mergers']];
export default function News() {
  const [cat, setCat] = useState('general'); const [kw, setKw] = useState('');
  const { data, loading, error } = useAsync(() => marketNews(cat), [cat]);
  const items = (data || []).filter((n) => !kw || (n.headline + ' ' + (n.summary || '')).toLowerCase().includes(kw.toLowerCase()));
  return (
    <div className="space-y-4 fade-in">
      <h1 className="text-2xl font-bold">Financial News</h1>
      <div className="flex flex-wrap items-center gap-2">
        {CATS.map(([k, l]) => <button key={k} onClick={() => setCat(k)} className={`rounded-full px-3 py-1.5 text-sm ${cat === k ? 'bg-emerald-600 text-white' : 'border border-slate-300 dark:border-slate-700'}`}>{l}</button>)}
        <button onClick={() => setKw(kw === 'tech' ? '' : 'tech')} className={`rounded-full px-3 py-1.5 text-sm ${kw === 'tech' ? 'bg-emerald-600 text-white' : 'border border-slate-300 dark:border-slate-700'}`}>Technology filter</button>
        <input className="input max-w-xs" placeholder="Filter headlines..." value={kw} onChange={(e) => setKw(e.target.value)} />
      </div>
      {loading ? <Skeleton className="h-64 w-full" /> : error ? <ErrorBox message={error} /> : <NewsList items={items} />}
    </div>
  );
}
