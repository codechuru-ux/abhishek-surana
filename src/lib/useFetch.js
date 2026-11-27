import { useCallback, useEffect, useState } from "react";

/*
 * Loads data with `load()` and re-runs when `deps` change. Loading is
 * derived from whether the stored result belongs to the current deps.
 */
export default function useFetch(load, deps) {
  const [version, setVersion] = useState(0);
  const key = JSON.stringify([...deps, version]);
  const [result, setResult] = useState({ key: null, data: null, error: null });

  useEffect(() => {
    let active = true;
    load()
      .then((data) => active && setResult({ key, data, error: null }))
      .catch((error) => active && setResult({ key, data: null, error }));
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  const loading = result.key !== key;
  return { data: loading ? null : result.data, error: loading ? null : result.error, loading, reload };
}
