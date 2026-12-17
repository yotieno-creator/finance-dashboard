import { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { Card, Empty, Pager } from './ui.jsx';

export default function NewsList({ items, pageSize = 8 }) {
  const [page, setPage] = useState(1);
  if (!items || items.length === 0) return <Card><Empty text="No news available." /></Card>;
  const pages = Math.ceil(items.length / pageSize);
  return (
    <div className="space-y-3">
      {items.slice((page - 1) * pageSize, page * pageSize).map((n) => (
        <Card key={n.id || n.url} className="p-4 fade-in">
          <a href={n.url} target="_blank" rel="noopener noreferrer" className="flex items-start gap-1 font-semibold hover:underline">
            {n.headline}<ExternalLink size={14} className="mt-1 shrink-0" /></a>
          {n.summary && <p className="mt-1 line-clamp-3 text-sm text-slate-600 dark:text-slate-400">{n.summary}</p>}
          <p className="mt-2 text-xs text-slate-500">{n.source} · {new Date(n.datetime * 1000).toLocaleString()}</p>
        </Card>))}
      <Pager page={page} pages={pages} onChange={setPage} />
    </div>
  );
}
