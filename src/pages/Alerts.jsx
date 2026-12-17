import { useState } from 'react';
import { Bell, Trash2 } from 'lucide-react';
import { useApp } from '../context.jsx';
import { Card, Empty } from '../components/ui.jsx';
import { money } from '../utils/format.js';

export default function Alerts() {
  const { alerts, addAlert, removeAlert, toast } = useApp();
  const [f, setF] = useState({ symbol: '', dir: 'above', target: '' });
  const submit = () => {
    const t = parseFloat(f.target), s = f.symbol.trim().toUpperCase();
    if (!s || !(t > 0)) return toast('Enter a symbol and a positive target price');
    addAlert({ symbol: s, dir: f.dir, target: t }); setF({ symbol: '', dir: 'above', target: '' });
  };
  return (
    <div className="space-y-4 fade-in">
      <div><h1 className="text-2xl font-bold">Price Alerts</h1><p className="text-sm text-slate-500">Hypothetical alerts checked every 60 seconds while the app is open.</p></div>
      <Card className="grid gap-2 p-4 sm:grid-cols-4">
        <input className="input" placeholder="Symbol" value={f.symbol} onChange={(e) => setF({ ...f, symbol: e.target.value })} />
        <select className="input" value={f.dir} onChange={(e) => setF({ ...f, dir: e.target.value })}><option value="above">Price goes above</option><option value="below">Price goes below</option></select>
        <input className="input" type="number" min="0" step="any" placeholder="Target price" value={f.target} onChange={(e) => setF({ ...f, target: e.target.value })} />
        <button className="btn" onClick={submit}><Bell size={14} />Create alert</button></Card>
      <Card>{alerts.length === 0 ? <Empty text="No alerts configured." /> : alerts.map((a) => (
        <div key={a.id} className="flex items-center justify-between border-b border-slate-100 px-4 py-3 text-sm last:border-0 dark:border-slate-800">
          <span><b>{a.symbol}</b> {a.dir} {money(a.target)}</span>
          <span className="flex items-center gap-3"><span className={a.triggered ? 'text-amber-500' : 'text-slate-500'}>{a.triggered ? 'Triggered' : 'Active'}</span>
            <button className="text-red-500" onClick={() => removeAlert(a.id)} aria-label="Delete alert"><Trash2 size={16} /></button></span></div>))}</Card>
    </div>
  );
}
