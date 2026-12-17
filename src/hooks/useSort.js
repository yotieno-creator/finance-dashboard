import { useMemo, useState } from 'react';
export default function useSort(rows, key, dir = 'desc') {
  const [s, setS] = useState({ key, dir });
  const sorted = useMemo(() => [...rows].sort((a, b) => {
    const x = a[s.key], y = b[s.key];
    if (x == null) return 1; if (y == null) return -1;
    const r = typeof x === 'string' ? x.localeCompare(y) : x - y;
    return s.dir === 'asc' ? r : -r;
  }), [rows, s]);
  const toggle = (k) => setS((p) => ({ key: k, dir: p.key === k && p.dir === 'desc' ? 'asc' : 'desc' }));
  return { sorted, sort: s, toggle };
}
