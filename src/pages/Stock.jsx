import { useEffect, useState } from 'react';
import { Area, Bar, CartesianGrid, ComposedChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Bell, GitCompare, Star, Wallet } from 'lucide-react';
import { useApp } from '../context.jsx';
import useAsync from '../hooks/useAsync.js';
import useQuotes from '../hooks/useQuotes.js';
import { candles, companyNews, profile } from '../services/api.js';
import NewsList from '../components/NewsList.jsx';
import { Card, Change, ErrorBox, Skeleton, go } from '../components/ui.jsx';
import { compact, money } from '../utils/format.js';

const RANGES = { '1M': ['D', 30], '3M': ['D', 90], '6M': ['D', 180], '1Y': ['W', 365], '5Y': ['M', 1825] };

function PriceChart({ symbol, q }) {
  const [range, setRange] = useState('3M');
  const { data, loading, error } = useAsync(() => candles(symbol, ...RANGES[range]), [symbol, range]);
  const rows = data && data.s === 'ok' ? data.t.map((t, i) => ({ date: new Date(t * 1000).toLocaleDateString(), o: data.o[i], h: data.h[i], l: data.l[i], c: data.c[i], v: data.v[i] })) : [];
  return (
    <Card className="p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold">Price History</h3>
        <div className="flex gap-1">{Object.keys(RANGES).map((r) => (
          <button key={r} onClick={() => setRange(r)} className={`rounded-md px-2.5 py-1 text-xs ${range === r ? 'bg-emerald-600 text-white' : 'border border-slate-300 dark:border-slate-700'}`}>{r}</button>))}</div>
      </div>
      {loading ? <Skeleton className="h-72 w-full" /> : error || rows.length === 0 ? (
        <div className="space-y-3">
          <ErrorBox message={error ? `Historical chart unavailable: ${error}` : 'No historical data returned for this range.'} />
          {q && !q.error && <div className="text-sm"><div className="mb-1 text-slate-500">Today's range (low to high) from live quote</div>
            <div className="h-2 rounded bg-slate-200 dark:bg-slate-800"><div className="h-2 rounded bg-emerald-500" style={{ marginLeft: `${((q.c - q.l) / ((q.h - q.l) || 1)) * 100}%`, width: 6 }} /></div>
            <div className="mt-1 flex justify-between"><span>{money(q.l)}</span><span>Current {money(q.c)}</span><span>{money(q.h)}</span></div></div>}
        </div>
      ) : (
        <div className="h-72"><ResponsiveContainer>
          <ComposedChart data={rows}>
            <CartesianGrid strokeOpacity={0.15} /><XAxis dataKey="date" fontSize={11} minTickGap={40} />
            <YAxis yAxisId="p" domain={['auto', 'auto']} fontSize={11} /><YAxis yAxisId="v" orientation="right" hide domain={[0, (m) => m * 4]} />
            <Tooltip content={({ active, payload }) => active && payload?.length ? (
              <div className="rounded-lg border border-slate-200 bg-white p-2 text-xs shadow dark:border-slate-700 dark:bg-slate-900">
                <div className="font-semibold">{payload[0].payload.date}</div>
                <div>Open {money(payload[0].payload.o)} · High {money(payload[0].payload.h)}</div>
                <div>Low {money(payload[0].payload.l)} · Close {money(payload[0].payload.c)}</div>
                <div>Volume {compact(payload[0].payload.v)}</div></div>) : null} />
            <Bar yAxisId="v" dataKey="v" fill="#64748b" opacity={0.4} />
            <Area yAxisId="p" dataKey="c" stroke="#10b981" fill="#10b98122" strokeWidth={2} dot={false} />
          </ComposedChart></ResponsiveContainer></div>)}
    </Card>
  );
}

function AlertForm({ symbol, price }) {
  const { addAlert, toast } = useApp();
  const [dir, setDir] = useState('above'); const [target, setTarget] = useState('');
  const submit = () => { const t = parseFloat(target); if (!(t > 0)) return toast('Enter a valid target price'); addAlert({ symbol, dir, target: t }); setTarget(''); toast(`Alert set for ${symbol}`); };
  return (<div className="flex flex-wrap items-center gap-2"><select className="input w-24" value={dir} onChange={(e) => setDir(e.target.value)}><option>above</option><option>below</option></select>
    <input className="input w-28" type="number" min="0" step="0.01" placeholder={price ? price.toFixed(2) : 'Target'} value={target} onChange={(e) => setTarget(e.target.value)} />
    <button className="btn" onClick={submit}><Bell size={14} />Set alert</button></div>);
}

export default function Stock({ arg }) {
  const symbol = (arg || '').toUpperCase();
  const { watchlist, toggleWatch, addRecent } = useApp();
  const { data: quotes, loading: ql } = useQuotes([symbol], 60000);
  const q = quotes[symbol];
  const prof = useAsync(() => profile(symbol), [symbol]);
  const news = useAsync(() => companyNews(symbol), [symbol]);
  useEffect(() => { if (q && !q.error) addRecent(symbol); /* eslint-disable-next-line */ }, [symbol, q && !q.error]);
  if (!symbol) return <ErrorBox message="No symbol selected." />;
  const p = prof.data && prof.data.name ? prof.data : null;

  return (
    <div className="space-y-6 fade-in">
      {q?.error && <ErrorBox message={`${symbol}: ${q.error}. Check the ticker symbol (US stocks only on the free plan).`} />}
      <Card className="p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            {p?.logo && <img src={p.logo} alt="" className="h-12 w-12 rounded-lg bg-white object-contain p-1" />}
            <div><h1 className="text-2xl font-bold">{p?.name || symbol}</h1>
              <p className="text-sm text-slate-500">{symbol}{p?.exchange ? ` · ${p.exchange}` : ''}{p?.finnhubIndustry ? ` · ${p.finnhubIndustry}` : ''}</p></div>
          </div>
          <div className="text-right">{ql && !q ? <Skeleton className="h-8 w-28" /> : q && !q.error && <>
            <div className="text-3xl font-bold">{money(q.c)}</div><Change d={q.d} dp={q.dp} /></>}</div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button className="btn-ghost" onClick={() => toggleWatch(symbol)}><Star size={14} className={watchlist.includes(symbol) ? 'fill-amber-400 text-amber-400' : ''} />{watchlist.includes(symbol) ? 'In watchlist' : 'Add to watchlist'}</button>
          <button className="btn-ghost" onClick={() => go(`/portfolio?add=${symbol}`)}><Wallet size={14} />Add to portfolio</button>
          <button className="btn-ghost" onClick={() => go(`/compare/${symbol}`)}><GitCompare size={14} />Compare</button>
        </div>
        <div className="mt-4"><AlertForm symbol={symbol} price={q?.c} /></div>
      </Card>

      {q && !q.error && <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {[['Open', q.o], ['Prev. close', q.pc], ['Day high', q.h], ['Day low', q.l], ['Change', q.d]].map(([l, v]) => (
          <Card key={l} className="p-3"><div className="text-xs uppercase text-slate-500">{l}</div><div className="font-semibold">{money(v)}</div></Card>))}</div>}

      <PriceChart symbol={symbol} q={q} />

      <Card className="p-4"><h3 className="mb-2 font-semibold">Company Profile</h3>
        {prof.loading ? <Skeleton className="h-20 w-full" /> : prof.error ? <ErrorBox message={prof.error} /> : !p ? <p className="text-sm text-slate-500">Profile unavailable.</p> :
          <dl className="grid gap-2 text-sm sm:grid-cols-2">
            {[['Industry', p.finnhubIndustry], ['Exchange', p.exchange], ['Country', p.country], ['Currency', p.currency],
              ['Market cap', p.marketCapitalization ? `$${compact(p.marketCapitalization * 1e6)}` : null], ['IPO date', p.ipo], ['Website', p.weburl]].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 border-b border-slate-100 py-1 dark:border-slate-800"><dt className="text-slate-500">{k}</dt><dd className="truncate">{v || 'N/A'}</dd></div>))}
            <p className="text-xs text-slate-500 sm:col-span-2">Company description text is not provided by Finnhub's free profile endpoint.</p></dl>}</Card>

      <section><h2 className="mb-2 text-lg font-semibold">{symbol} News (last 7 days)</h2>
        {news.loading ? <Skeleton className="h-32 w-full" /> : news.error ? <ErrorBox message={news.error} /> : <NewsList items={news.data} />}</section>
    </div>
  );
}
