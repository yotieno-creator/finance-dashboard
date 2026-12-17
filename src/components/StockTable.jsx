import { useState } from 'react';
import { Star } from 'lucide-react';
import { useApp } from '../context.jsx';
import useSort from '../hooks/useSort.js';
import { Card, Change, Empty, Pager, Skeleton, SortTh, go } from './ui.jsx';
import { money } from '../utils/format.js';

export default function StockTable({ symbols, quotes, loading, pageSize = 8, onRemove }) {
  const { watchlist, toggleWatch } = useApp();
  const [page, setPage] = useState(1);
  const rows = symbols.map((s) => ({ symbol: s, ...(quotes[s] || {}) }));
  const { sorted, sort, toggle } = useSort(rows, 'dp');
  const pages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const view = sorted.slice((page - 1) * pageSize, page * pageSize);
  if (!symbols.length) return <Card><Empty text="Nothing here yet." /></Card>;
  return (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px]">
          <thead><tr className="border-b border-slate-200 dark:border-slate-800">
            <th />
            <SortTh k="symbol" sort={sort} toggle={toggle}>Symbol</SortTh>
            <SortTh k="c" sort={sort} toggle={toggle}>Price</SortTh>
            <SortTh k="d" sort={sort} toggle={toggle}>Change</SortTh>
            <SortTh k="dp" sort={sort} toggle={toggle}>% Change</SortTh>
            <SortTh k="h" sort={sort} toggle={toggle}>High</SortTh>
            <SortTh k="l" sort={sort} toggle={toggle}>Low</SortTh>
            {onRemove && <th />}
          </tr></thead>
          <tbody>
            {view.map((r) => (
              <tr key={r.symbol} className="border-b border-slate-100 hover:bg-slate-50 dark:border-slate-800/60 dark:hover:bg-slate-800/40">
                <td className="w-8"><button onClick={() => toggleWatch(r.symbol)} aria-label="Toggle favourite">
                  <Star size={16} className={watchlist.includes(r.symbol) ? 'fill-amber-400 text-amber-400' : 'text-slate-400'} /></button></td>
                <td><button className="font-semibold hover:underline" onClick={() => go(`/stock/${r.symbol}`)}>{r.symbol}</button></td>
                {r.error ? <td colSpan={5} className="text-xs text-slate-500">{loading ? <Skeleton className="h-4 w-24" /> : r.error}</td> : <>
                  <td>{money(r.c)}</td>
                  <td><Change d={r.d} dp={r.dp} /></td>
                  <td className={r.dp > 0 ? 'text-emerald-500' : r.dp < 0 ? 'text-red-500' : ''}>{r.dp?.toFixed(2)}%</td>
                  <td>{money(r.h)}</td><td>{money(r.l)}</td></>}
                {onRemove && <td><button className="text-xs text-red-500 hover:underline" onClick={() => onRemove(r.symbol)}>Remove</button></td>}
              </tr>
            ))}
            {loading && !view.some((r) => r.c) && [1, 2, 3].map((i) => <tr key={i}><td colSpan={8}><Skeleton className="h-5 w-full" /></td></tr>)}
          </tbody>
        </table>
      </div>
      <Pager page={page} pages={pages} onChange={setPage} />
    </Card>
  );
}
