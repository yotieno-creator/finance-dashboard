import { useEffect, useState } from 'react';
import { quote } from '../services/api.js';
import { validQuote } from '../utils/format.js';
export default function useQuotes(symbols, interval = 60000) {
  const [data, setData] = useState({});
  const [loading, setLoading] = useState(true);
  const key = symbols.join(',');
  useEffect(() => {
    let off = false;
    const load = async () => {
      const res = await Promise.all(symbols.map((s) =>
        quote(s).then((d) => [s, validQuote(d) ? d : { error: 'No data for this symbol' }]).catch((e) => [s, { error: e.message }])));
      if (!off) { setData(Object.fromEntries(res)); setLoading(false); }
    };
    setLoading(true);
    if (!symbols.length) { setData({}); setLoading(false); return; }
    load();
    const id = interval ? setInterval(load, interval) : null;
    return () => { off = true; if (id) clearInterval(id); };
    // eslint-disable-next-line
  }, [key, interval]);
  return { data, loading };
}
