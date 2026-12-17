import { useEffect, useState } from 'react';
import { Pencil, Plus, Save, Trash2 } from 'lucide-react';
import { useApp } from '../context.jsx';
import useQuotes from '../hooks/useQuotes.js';
import { Card, Empty, Stat, go } from '../components/ui.jsx';
import { money, pct, tone } from '../utils/format.js';

export default function Portfolio() {
  const { portfolio, addHolding, updateHolding, removeHolding, toast } = useApp();
  const [f, setF] = useState({ symbol: '', qty: '', price: '' });
  const [edit, setEdit] = useState(null);
  const symbols = [...new Set(portfolio.map((h) => h.symbol))];
  const { data } = useQuotes(symbols, 60000);

  useEffect(() => { const m = window.location.hash.match(/add=([A-Z.]+)/i); if (m) setF((x) => ({ ...x, symbol: m[1].toUpperCase() })); }, []);

  const rows = portfolio.map((h) => {
    const cur = data[h.symbol]?.c; const invested = h.qty * h.price; const value = cur ? h.qty * cur : null;
    return { ...h, cur, invested, value, gain: value != null ? value - invested : null, ret: value != null ? ((value - invested) / invested) * 100 : null };
  });
  const invested = rows.reduce((t, r) => t + r.invested, 0);
  const value = rows.reduce((t, r) => t + (r.value ?? r.invested), 0);
  const gain = value - invested;

  const submit = () => {
    const qty = parseFloat(f.qty), price = parseFloat(f.price), symbol = f.symbol.trim().toUpperCase();
    if (!symbol || !(qty > 0) || !(price > 0)) return toast('Enter a symbol, a positive quantity and a positive price');
    addHolding({ symbol, qty, price }); setF({ symbol: '', qty: '', price: '' }); toast(`${symbol} added to simulated portfolio`);
  };
  const saveEdit = () => {
    const qty = parseFloat(edit.qty), price = parseFloat(edit.price);
    if (!(qty > 0) || !(price > 0)) return toast('Quantity and price must be positive');
    updateHolding(edit.id, { qty, price }); setEdit(null);
  };

  return (
    <div className="space-y-6 fade-in">
      <div><h1 className="text-2xl font-bold">Simulated Portfolio</h1><p className="text-sm text-slate-500">Educational only. No real trades or brokerage connections.</p></div>
      <div className="grid gap-4 sm:grid-cols-4">
        <Stat label="Invested">{money(invested)}</Stat><Stat label="Current value">{money(value)}</Stat>
        <Stat label="Gain / Loss"><span className={tone(gain)}>{money(gain)}</span></Stat>
        <Stat label="Return"><span className={tone(gain)}>{invested ? pct((gain / invested) * 100) : 'N/A'}</span></Stat>
      </div>
      <Card className="p-4"><h3 className="mb-3 font-semibold">Add holding</h3>
        <div className="grid gap-2 sm:grid-cols-4">
          <input className="input" placeholder="Symbol (AAPL)" value={f.symbol} onChange={(e) => setF({ ...f, symbol: e.target.value })} />
          <input className="input" type="number" min="0" step="any" placeholder="Quantity" value={f.qty} onChange={(e) => setF({ ...f, qty: e.target.value })} />
          <input className="input" type="number" min="0" step="any" placeholder="Purchase price (USD)" value={f.price} onChange={(e) => setF({ ...f, price: e.target.value })} />
          <button className="btn" onClick={submit}><Plus size={14} />Add</button></div></Card>
      <Card className="overflow-x-auto">
        {rows.length === 0 ? <Empty text="No holdings yet." /> : (
          <table className="w-full min-w-[720px]"><thead><tr className="border-b border-slate-200 dark:border-slate-800">
            <th>Symbol</th><th>Qty</th><th>Buy price</th><th>Current</th><th>Value</th><th>Gain / Loss</th><th>Return</th><th /></tr></thead>
            <tbody>{rows.map((r) => (
              <tr key={r.id} className="border-b border-slate-100 dark:border-slate-800/60">
                <td><button className="font-semibold hover:underline" onClick={() => go(`/stock/${r.symbol}`)}>{r.symbol}</button></td>
                {edit?.id === r.id ? <>
                  <td><input className="input w-24" type="number" value={edit.qty} onChange={(e) => setEdit({ ...edit, qty: e.target.value })} /></td>
                  <td><input className="input w-28" type="number" value={edit.price} onChange={(e) => setEdit({ ...edit, price: e.target.value })} /></td></> :
                  <><td>{r.qty}</td><td>{money(r.price)}</td></>}
                <td>{r.cur ? money(r.cur) : 'N/A'}</td><td>{money(r.value)}</td>
                <td className={tone(r.gain)}>{r.gain != null ? money(r.gain) : 'N/A'}</td><td className={tone(r.ret)}>{pct(r.ret)}</td>
                <td className="whitespace-nowrap">
                  {edit?.id === r.id ? <button onClick={saveEdit} aria-label="Save"><Save size={16} /></button>
                    : <button onClick={() => setEdit({ id: r.id, qty: r.qty, price: r.price })} aria-label="Edit"><Pencil size={16} /></button>}
                  <button className="ml-3 text-red-500" onClick={() => removeHolding(r.id)} aria-label="Remove"><Trash2 size={16} /></button></td>
              </tr>))}</tbody></table>)}
      </Card>
    </div>
  );
}
