import { useEffect, useState } from 'react';
import { Header, Sidebar, Toasts } from './components/Layout.jsx';
import { useApp } from './context.jsx';
import useQuotes from './hooks/useQuotes.js';
import Dashboard from './pages/Dashboard.jsx';
import Stock from './pages/Stock.jsx';
import Watchlist from './pages/Watchlist.jsx';
import Portfolio from './pages/Portfolio.jsx';
import Compare from './pages/Compare.jsx';
import News from './pages/News.jsx';
import Alerts from './pages/Alerts.jsx';
import Calendar from './pages/Calendar.jsx';
import { money } from './utils/format.js';

const PAGES = { dashboard: Dashboard, stock: Stock, watchlist: Watchlist, portfolio: Portfolio, compare: Compare, news: News, alerts: Alerts, calendar: Calendar };
const parse = () => { const [, page = 'dashboard', arg] = window.location.hash.slice(1).split('?')[0].split('/'); return { page: PAGES[page] ? page : 'dashboard', arg }; };

export default function App() {
  const [route, setRoute] = useState(parse());
  const [menu, setMenu] = useState(false);
  const { alerts, setAlerts, toast } = useApp();

  useEffect(() => { const f = () => { setRoute(parse()); window.scrollTo(0, 0); }; window.addEventListener('hashchange', f); return () => window.removeEventListener('hashchange', f); }, []);

  // Price alerts: checked whenever fresh quotes arrive (controlled 60s refresh).
  const symbols = [...new Set(alerts.filter((a) => !a.triggered).map((a) => a.symbol))];
  const { data } = useQuotes(symbols, 60000);
  useEffect(() => {
    let changed = false;
    const next = alerts.map((a) => {
      const q = data[a.symbol];
      if (a.triggered || !q || q.error) return a;
      if ((a.dir === 'above' && q.c >= a.target) || (a.dir === 'below' && q.c <= a.target)) {
        changed = true;
        toast(`${a.symbol} is ${money(q.c)} (${a.dir} your ${money(a.target)} target)`, 'alert');
        return { ...a, triggered: true };
      }
      return a;
    });
    if (changed) setAlerts(next);
    // eslint-disable-next-line
  }, [data]);

  const Page = PAGES[route.page];
  return (
    <div className="min-h-screen">
      <Sidebar page={route.page} open={menu} onClose={() => setMenu(false)} />
      <div className="lg:pl-60">
        <Header onMenu={() => setMenu(true)} />
        <main className="mx-auto max-w-7xl p-4 sm:p-6"><Page arg={route.arg} /></main>
      </div>
      <Toasts />
    </div>
  );
}
