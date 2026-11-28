import { useCallback, useEffect, useRef, useState } from "react";

/*
 * A paginated API list with "Show more". `load(page)` returns { items, meta }
 * (meta: { page, limit, total, totalPages }). The list starts again whenever
 * `deps` change; a page that arrives for an earlier set of deps is ignored.
 */
export default function usePaged(load, deps) {
  const key = JSON.stringify(deps);
  const [version, setVersion] = useState(0);
  const [state, setState] = useState({ key: null, items: [], meta: null, error: null, more: false });
  const current = useRef(key);
  current.current = `${key}:${version}`;

  useEffect(() => {
    const mine = `${key}:${version}`;
    load(1)
      .then(
        ({ items, meta }) =>
          current.current === mine && setState({ key: mine, items, meta, error: null, more: false })
      )
      .catch((error) => current.current === mine && setState({ key: mine, items: [], meta: null, error, more: false }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, version]);

  const loading = state.key !== `${key}:${version}`;
  const page = state.meta?.page || 1;
  const hasMore = !loading && !!state.meta && page < state.meta.totalPages;

  const loadMore = useCallback(async () => {
    const mine = current.current;
    setState((s) => ({ ...s, more: true }));
    try {
      const { items, meta } = await load(page + 1);
      setState((s) => (s.key === mine ? { ...s, items: [...s.items, ...items], meta, more: false } : s));
    } catch (error) {
      setState((s) => (s.key === mine ? { ...s, more: false, moreError: error } : s));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, key, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);

  return {
    items: loading ? [] : state.items,
    meta: loading ? null : state.meta,
    error: loading ? null : state.error,
    loading,
    more: state.more,
    hasMore,
    loadMore,
    reload,
  };
}
