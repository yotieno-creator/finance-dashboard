import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import useLocalStorage from './hooks/useLocalStorage.js';

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

export function AppProvider({ children }) {
  const [theme, setTheme] = useLocalStorage('fd.theme', 'dark');
  const [watchlist, setWatchlist] = useLocalStorage('fd.watchlist', ['AAPL', 'MSFT', 'NVDA']);
  const [portfolio, setPortfolio] = useLocalStorage('fd.portfolio', []);
  const [alerts, setAlerts] = useLocalStorage('fd.alerts', []);
  const [recent, setRecent] = useLocalStorage('fd.recent', []);
  const [toasts, setToasts] = useState([]);

  useEffect(() => { document.documentElement.classList.toggle('dark', theme === 'dark'); }, [theme]);

  const toast = useCallback((msg, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, msg, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 6000);
  }, []);

  const toggleWatch = (s) => {
    const has = watchlist.includes(s);
    setWatchlist(has ? watchlist.filter((x) => x !== s) : [...watchlist, s]);
    toast(has ? `${s} removed from watchlist` : `${s} added to watchlist`);
  };
  const addRecent = (s) => setRecent((r) => [s, ...r.filter((x) => x !== s)].slice(0, 8));
  const addHolding = (h) => setPortfolio((p) => [...p, { ...h, id: crypto.randomUUID() }]);
  const updateHolding = (id, patch) => setPortfolio((p) => p.map((h) => (h.id === id ? { ...h, ...patch } : h)));
  const removeHolding = (id) => setPortfolio((p) => p.filter((h) => h.id !== id));
  const addAlert = (a) => setAlerts((x) => [...x, { ...a, id: crypto.randomUUID(), triggered: false }]);
  const removeAlert = (id) => setAlerts((x) => x.filter((a) => a.id !== id));

  return (
    <Ctx.Provider value={{ theme, setTheme, watchlist, toggleWatch, portfolio, addHolding, updateHolding, removeHolding,
      alerts, setAlerts, addAlert, removeAlert, recent, addRecent, toast, toasts }}>
      {children}
    </Ctx.Provider>
  );
}
