import { useState, useEffect, useCallback, useRef } from 'react';
import { get, errorMessage } from '../services/api';

// Loads data from the API with loading/error state and a retry function.
export default function useFetch(url, params, { enabled = true } = {}) {
  const [state, setState] = useState({ data: null, meta: null, loading: enabled, error: null });
  const key = url + JSON.stringify(params || {});
  const seq = useRef(0);

  const load = useCallback(async () => {
    if (!enabled || !url) return;
    const id = ++seq.current;
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const { data, meta } = await get(url, params);
      if (id === seq.current) setState({ data, meta, loading: false, error: null });
    } catch (e) {
      if (id === seq.current) setState({ data: null, meta: null, loading: false, error: errorMessage(e) });
    }
  }, [key, enabled]);

  useEffect(() => { load(); }, [load]);
  return { ...state, reload: load };
}