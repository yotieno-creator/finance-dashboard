import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import useQuotes from '../hooks/useQuotes.js';
import { useApp } from '../context.jsx';
import StockTable from '../components/StockTable.jsx';
import { Card, Change, ErrorBox, Skeleton, Stat, go } from '../components/ui.jsx';
import { heat, money, pct, tone } from '../utils/format.js';

const POPULAR = ['AAPL', 'MSFT', 'GOOGL', 'AMZN', 'NVDA', 'META', 'TSLA', 'JPM', 'V', 'WMT', 'XOM', 'UNH'];
const INDICES = [['SPY', 'S&P 500 (SPY ETF)'], ['QQQ', 'Nasdaq 100 (QQQ ETF)'], ['DIA', 'Dow Jones (DIA ETF)']];
const SECTORS = [['XLK', 'Tech'], ['XLF', 'Financials'], ['XLE', 'Energy'], ['XLV', 'Health'], ['XLY', 'Cons. Disc.'], ['XLP', 'Staples'], ['XLI', 'Industrials'], ['XLU', 'Utilities']];
const ALL = [...INDICES.map((i) => i[0]), ...POPULAR, ...SECTORS.map((s) => s[0])];

export default function Dashboard() {
  const { data, loading } = useQuotes(ALL, 60000);
  const { recent } = useApp();
  const ok = POPULAR.filter((s) => data[s] && !data[s].error);
  const sortedDp = [...ok].sort((a, b) => data[b].dp - data[a].dp);
  const gainers = sortedDp.slice(0, 3), losers = sortedDp.slice(-3).reverse();
  const up = ok.filter((s) => data[s].dp > 0).length;
  const avg = ok.length ? ok.reduce((t, s) => t + data[s].dp, 0) / ok.length : null;
  const allFailed = !loading && Object.values(data).length > 0 && Object.values(data).every((q) => q.error);
  const sectorData = SECTORS.filter(([s]) => data[s] && !data[s].error).map(([s, name]) => ({ name, dp: +data[s].dp.toFixed(2) }));

  return (
    <div className="space-y-6 fade-in">
      <div><h1 className="text-2xl font-bold">Market Overview</h1>
        <p className="text-sm text-slate-500">Live quotes from Finnhub, refreshed every 60 seconds. Indices and sectors are tracked through ETFs because the free plan has no index feed. Volume is shown on each stock's chart page where available.</p></div>
      {allFailed && <ErrorBox message={Object.values(data)[0].error} />}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {INDICES.map(([s, label]) => (
          <Stat key={s} label={label} loading={loading}>{data[s]?.error ? <span className="text-sm text-slate-500">Unavailable</span> : <>
            {money(data[s]?.c)}<div className="text-sm"><Change d={data[s]?.d} dp={data[s]?.dp} /></div></>}</Stat>))}
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Advancers / Decliners (popular)" loading={loading}>{up} / {ok.length - up}</Stat>
        <Stat label="Average move (popular)" loading={loading}><span className={tone(avg)}>{pct(avg)}</span></Stat>
        <Stat label="Top gainer" loading={loading}>{gainers[0] ? <span className="text-emerald-500">{gainers[0]} {pct(data[gainers[0]].dp)}</span> : 'N/A'}</Stat>
      </div>

      <section><h2 className="mb-2 text-lg font-semibold">Popular Stocks</h2>
        <StockTable symbols={POPULAR} quotes={data} loading={loading} /></section>

      <div className="grid gap-4 lg:grid-cols-2">
        {[['Top Gainers', gainers], ['Top Losers', losers]].map(([title, list]) => (
          <Card key={title} className="p-4"><h3 className="mb-2 font-semibold">{title}</h3>
            {loading ? <Skeleton className="h-16 w-full" /> : list.length === 0 ? <p className="text-sm text-slate-500">Unavailable</p> :
              list.map((s) => (<button key={s} onClick={() => go(`/stock/${s}`)} className="flex w-full justify-between py-1.5 text-sm hover:underline">
                <span className="font-semibold">{s}</span><Change d={data[s].d} dp={data[s].dp} /></button>))}
          </Card>))}
      </div>

      <section><h2 className="mb-2 text-lg font-semibold">Performance Heatmap</h2>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
          {POPULAR.map((s) => { const q = data[s]; return (
            <button key={s} onClick={() => go(`/stock/${s}`)} className="rounded-lg p-3 text-left text-white transition hover:scale-105"
              style={{ background: q && !q.error ? heat(q.dp) : '#64748b55' }}>
              <div className="font-bold">{s}</div><div className="text-xs">{q && !q.error ? pct(q.dp) : loading ? '...' : 'N/A'}</div></button>); })}
        </div></section>

      <Card className="p-4"><h3 className="mb-2 font-semibold">Sector Performance (sector ETFs, daily % change)</h3>
        {loading ? <Skeleton className="h-56 w-full" /> : sectorData.length === 0 ? <p className="text-sm text-slate-500">Unavailable</p> :
          <div className="h-56"><ResponsiveContainer><BarChart data={sectorData}><XAxis dataKey="name" fontSize={11} /><YAxis fontSize={11} unit="%" /><Tooltip formatter={(v) => `${v}%`} />
            <Bar dataKey="dp" radius={4}>{sectorData.map((d) => <Cell key={d.name} fill={d.dp >= 0 ? '#10b981' : '#ef4444'} />)}</Bar></BarChart></ResponsiveContainer></div>}
      </Card>

      {recent.length > 0 && <section><h2 className="mb-2 text-lg font-semibold">Recently Viewed</h2>
        <div className="flex flex-wrap gap-2">{recent.map((s) => <button key={s} className="btn-ghost" onClick={() => go(`/stock/${s}`)}>{s}</button>)}</div></section>}
    </div>
  );
}
