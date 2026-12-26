import { useState, useEffect, useCallback } from 'react';

// Loads data once and gives { data, loading, error, reload, setData }.
export default function useAsync(fn, deps = []) {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const run = useCallback(fn, deps);
  const reload = useCallback(async () => {
    setState((s) => ({ ...s, loading: true, error: null }));
    try { setState({ data: await run(), loading: false, error: null }); }
    catch (e) { setState({ data: null, loading: false, error: e }); }
  }, [run]);
  useEffect(() => { reload(); }, [reload]);
  const setData = (updater) => setState((s) => ({ ...s, data: typeof updater === 'function' ? updater(s.data) : updater }));
  return { ...state, reload, setData };
}
