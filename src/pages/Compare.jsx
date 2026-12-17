import { useState } from 'react';
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Plus, X } from 'lucide-react';
import useAsync from '../hooks/useAsync.js';
import useQuotes from '../hooks/useQuotes.js';
import { candles } from '../services/api.js';
import { Card, Change, ErrorBox, Skeleton } from '../components/ui.jsx';
import { money } from '../utils/format.js';

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ec4899'];
const RANGES = { '1M': ['D', 30], '3M': ['D', 90], '1Y': ['W', 365] };

export default function Compare({ arg }) {
  const [list, setList] = useState(arg ? [arg.toUpperCase(), 'MSFT'] : ['AAPL', 'MSFT']);
  const [input, setInput] = useState(''); const [range, setRange] = useState('3M');
  const { data: quotes } = useQuotes(list, 60000);
  const hist = useAsync(async () => {
    const res = await Promise.all(list.map((s) => candles(s, ...RANGES[range])));
    const map = {};
    res.forEach((d, i) => { if (d.s === 'ok') d.t.forEach((t, j) => { const k = new Date(t * 1000).toLocaleDateString(); (map[k] ||= { date: k, ts: t })[list[i]] = +(((d.c[j] / d.c[0]) - 1) * 100).toFixed(2); }); });
    return Object.values(map).sort((a, b) => a.ts - b.ts);
  }, [list.join(), range]);

  const add = () => { const s = input.trim().toUpperCase(); if (s && !list.includes(s) && list.length < 4) setList([...list, s]); setInput(''); };
  return (
    <div className="space-y-6 fade-in">
      <h1 className="text-2xl font-bold">Compare Stocks</h1>
      <Card className="flex flex-wrap items-center gap-2 p-4">
        {list.map((s, i) => <span key={s} className="flex items-center gap-1 rounded-full px-3 py-1 text-sm text-white" style={{ background: COLORS[i] }}>{s}
          <button onClick={() => setList(list.filter((x) => x !== s))} aria-label={`Remove ${s}`}><X size={14} /></button></span>)}
        {list.length < 4 && <><input className="input w-32" placeholder="Add symbol" value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && add()} />
          <button className="btn" onClick={add}><Plus size={14} /></button></>}
        <div className="ml-auto flex gap-1">{Object.keys(RANGES).map((r) => <button key={r} onClick={() => setRange(r)} className={`rounded-md px-2.5 py-1 text-xs ${range === r ? 'bg-emerald-600 text-white' : 'border border-slate-300 dark:border-slate-700'}`}>{r}</button>)}</div>
      </Card>
      <Card className="p-4"><h3 className="mb-2 font-semibold">Percentage change over period</h3>
        {hist.loading ? <Skeleton className="h-72 w-full" /> : hist.error ? <ErrorBox message={`Historical comparison unavailable: ${hist.error} The table below still uses live quotes.`} />
          : !hist.data?.length ? <ErrorBox message="No historical data returned." /> :
          <div className="h-72"><ResponsiveContainer><LineChart data={hist.data}><CartesianGrid strokeOpacity={0.15} /><XAxis dataKey="date" fontSize={11} minTickGap={40} /><YAxis unit="%" fontSize={11} />
            <Tooltip formatter={(v) => `${v}%`} /><Legend />{list.map((s, i) => <Line key={s} dataKey={s} stroke={COLORS[i]} dot={false} strokeWidth={2} connectNulls />)}</LineChart></ResponsiveContainer></div>}
      </Card>
      <Card className="overflow-x-auto"><table className="w-full min-w-[480px]"><thead><tr><th>Symbol</th><th>Price</th><th>Today</th><th>Day range</th></tr></thead>
        <tbody>{list.map((s) => { const q = quotes[s]; return <tr key={s} className="border-t border-slate-100 dark:border-slate-800">
          <td className="font-semibold">{s}</td>{q?.error ? <td colSpan={3} className="text-slate-500">{q.error}</td> : q ? <><td>{money(q.c)}</td><td><Change d={q.d} dp={q.dp} /></td><td>{money(q.l)} - {money(q.h)}</td></> : <td colSpan={3}><Skeleton className="h-4 w-40" /></td>}</tr>; })}</tbody></table></Card>
    </div>
  );
}
