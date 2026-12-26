import { useState, useEffect, useCallback } from 'react';
import { getSettings, saveDraft, publish } from '../../../lib/adminApi.js';

// Save = keeps a draft (customers don't see it). Publish = makes it live.
export default function useDraft(kind, defaults) {
  const [state, setState] = useState({ loading: true, error: null, value: null, published: null });
  const load = useCallback(async () => {
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const s = await getSettings();
      const published = { ...defaults, ...(s[kind] || {}) };
      const value = { ...published, ...(s[`${kind}_draft`] || {}) };
      setState({ loading: false, error: null, value, published });
    } catch (e) { setState((s) => ({ ...s, loading: false, error: e })); }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind]);
  useEffect(() => { load(); }, [load]);
  const set = (k, v) => setState((s) => ({ ...s, value: { ...s.value, [k]: v } }));
  const changed = state.value && state.published && JSON.stringify(state.value) !== JSON.stringify(state.published);
  return {
    ...state, load, set, changed,
    save: () => saveDraft(kind, state.value),
    publish: async () => { await publish(kind, state.value); setState((s) => ({ ...s, published: s.value })); }
  };
}
