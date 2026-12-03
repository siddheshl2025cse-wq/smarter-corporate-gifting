import { useCallback, useEffect, useState } from 'react';
import api, { errorText } from '../services/api';
export default function useFetch(url) {
  const [state, set] = useState({ data: null, error: '', loading: true });
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let live = true;
    set((s) => ({ ...s, loading: true, error: '' }));
    api.get(url).then((r) => live && set({ data: r.data, error: '', loading: false })).catch((e) => live && set({ data: null, error: errorText(e), loading: false }));
    return () => { live = false; };
  }, [url, tick]);
  return { ...state, reload: useCallback(() => setTick((t) => t + 1), []) };
}
