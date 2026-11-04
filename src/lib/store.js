// Minimal query cache: useData(key, loader) + invalidate('prefix').
// Keys are strings like 'workouts:2026-11' so a write can refresh every view that cares.
import { useEffect, useState, useCallback } from 'react';

const cache = new Map();          // key -> data
const subs = new Map();           // key -> Set(fn)
const version = { n: 0 };

export function invalidate(...prefixes) {
  version.n++;
  for (const key of [...subs.keys(), ...cache.keys()]) {
    if (prefixes.some((p) => key.startsWith(p))) {
      cache.delete(key);
      subs.get(key)?.forEach((fn) => fn());
    }
  }
}

export function clearCache() {
  cache.clear();
}

export function useData(key, loader) {
  const [state, setState] = useState(() => ({
    data: cache.get(key), loading: !cache.has(key), error: null,
  }));
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const fn = () => setTick((t) => t + 1);
    if (!subs.has(key)) subs.set(key, new Set());
    subs.get(key).add(fn);
    return () => subs.get(key)?.delete(fn);
  }, [key]);

  useEffect(() => {
    let alive = true;
    if (cache.has(key)) {
      setState({ data: cache.get(key), loading: false, error: null });
      return;
    }
    setState((s) => ({ ...s, loading: true }));
    loader()
      .then((data) => {
        cache.set(key, data);
        if (alive) setState({ data, loading: false, error: null });
      })
      .catch((error) => {
        console.error(key, error);
        if (alive) setState({ data: undefined, loading: false, error });
      });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, tick]);

  const reload = useCallback(() => invalidate(key), [key]);
  return { ...state, reload };
}
