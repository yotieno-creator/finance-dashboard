import { useEffect, useState } from 'react';
export default function useAsync(fn, deps) {
  const [s, setS] = useState({ data: null, error: null, loading: true });
  useEffect(() => {
    let off = false;
    setS((x) => ({ ...x, loading: true, error: null }));
    fn().then((data) => !off && setS({ data, error: null, loading: false }))
        .catch((e) => !off && setS({ data: null, error: e.message, loading: false }));
    return () => { off = true; };
    // eslint-disable-next-line
  }, deps);
  return s;
}
