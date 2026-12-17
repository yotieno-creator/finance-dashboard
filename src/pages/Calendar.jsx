import { useState } from 'react';
import useAsync from '../hooks/useAsync.js';
import { earnings, fxRates, ipos } from '../services/api.js';
import { Card, Empty, ErrorBox, Pager, Skeleton, go } from '../components/ui.jsx';
import { dateStr } from '../utils/format.js';

const FX = ['EUR', 'GBP', 'JPY', 'KES', 'CAD', 'AUD', 'CHF', 'ZAR'];
export default function Calendar() {
  const from = dateStr(new Date()), to = dateStr(new Date(Date.now() + 14 * 864e5));
  const e = useAsync(() => earnings(from, to), []);
  const i = useAsync(() => ipos(from, to), []);
  const fx = useAsync(() => fxRates('USD'), []);
  const [page, setPage] = useState(1);
  const rows = e.data?.earningsCalendar || [];
  return (
    <div className="space-y-6 fade-in">
      <h1 className="text-2xl font-bold">Market Calendar & Currency Rates</h1>
      <section><h2 className="mb-2 text-lg font-semibold">Upcoming Earnings (next 14 days)</h2>
        {e.loading ? <Skeleton className="h-40 w-full" /> : e.error ? <ErrorBox message={e.error} /> : rows.length === 0 ? <Card><Empty text="No earnings events returned." /></Card> :
          <Card className="overflow-x-auto"><table className="w-full min-w-[520px]"><thead><tr><th>Date</th><th>Symbol</th><th>EPS est.</th><th>Quarter</th></tr></thead>
            <tbody>{rows.slice((page - 1) * 10, page * 10).map((r, k) => <tr key={k} className="border-t border-slate-100 dark:border-slate-800">
              <td>{r.date}</td><td><button className="font-semibold hover:underline" onClick={() => go(`/stock/${r.symbol}`)}>{r.symbol}</button></td><td>{r.epsEstimate ?? 'N/A'}</td><td>Q{r.quarter} {r.year}</td></tr>)}</tbody></table>
            <Pager page={page} pages={Math.ceil(rows.length / 10)} onChange={setPage} /></Card>}</section>
      <section><h2 className="mb-2 text-lg font-semibold">Upcoming IPOs</h2>
        {i.loading ? <Skeleton className="h-24 w-full" /> : i.error ? <ErrorBox message={i.error} /> : !i.data?.ipoCalendar?.length ? <Card><Empty text="No IPOs returned." /></Card> :
          <Card className="overflow-x-auto"><table className="w-full min-w-[520px]"><thead><tr><th>Date</th><th>Company</th><th>Exchange</th><th>Price</th></tr></thead>
            <tbody>{i.data.ipoCalendar.slice(0, 10).map((r, k) => <tr key={k} className="border-t border-slate-100 dark:border-slate-800"><td>{r.date}</td><td>{r.name}</td><td>{r.exchange}</td><td>{r.price || 'N/A'}</td></tr>)}</tbody></table></Card>}</section>
      <section><h2 className="mb-2 text-lg font-semibold">Currency Rates (1 USD)</h2>
        {fx.loading ? <Skeleton className="h-24 w-full" /> : fx.error ? <ErrorBox message={`Currency rates unavailable: ${fx.error}`} /> : !fx.data?.quote ? <Card><Empty text="No rates returned." /></Card> :
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{FX.filter((c) => fx.data.quote[c]).map((c) => <Card key={c} className="p-3"><div className="text-xs text-slate-500">USD / {c}</div><div className="text-lg font-semibold">{fx.data.quote[c].toFixed(4)}</div></Card>)}</div>}</section>
    </div>
  );
}
