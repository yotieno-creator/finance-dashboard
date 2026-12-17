import { useApp } from '../context.jsx';
import useQuotes from '../hooks/useQuotes.js';
import StockTable from '../components/StockTable.jsx';
import { Empty, Card } from '../components/ui.jsx';

export default function Watchlist() {
  const { watchlist, toggleWatch } = useApp();
  const { data, loading } = useQuotes(watchlist, 60000);
  return (
    <div className="space-y-4 fade-in">
      <h1 className="text-2xl font-bold">Watchlist</h1>
      {watchlist.length === 0 ? <Card><Empty text="Your watchlist is empty. Search for a stock and tap Add to watchlist." /></Card>
        : <StockTable symbols={watchlist} quotes={data} loading={loading} onRemove={toggleWatch} />}
    </div>
  );
}
