import { useCallback, useEffect, useState } from "react";
import { getFeed } from "../services/public";

/* Cursor-paginated feed with "Load more". */
export default function useFeed(type) {
  const [state, setState] = useState({
    type: null,
    pinned: null,
    items: [],
    cursor: null,
    error: null,
    more: false,
  });

  useEffect(() => {
    let active = true;
    getFeed({ type })
      .then(
        (data) =>
          active &&
          setState({
            type,
            pinned: data.pinned,
            items: data.items,
            cursor: data.nextCursor,
            error: null,
            more: false,
          })
      )
      .catch(
        (error) => active && setState({ type, pinned: null, items: [], cursor: null, error, more: false })
      );
    return () => {
      active = false;
    };
  }, [type]);

  const loadMore = useCallback(async () => {
    if (!state.cursor) return;
    setState((s) => ({ ...s, more: true }));
    try {
      const data = await getFeed({ type, cursor: state.cursor });
      // The tab may have changed meanwhile: only append to the list this request belongs to.
      setState((s) =>
        s.type === type && s.cursor === state.cursor
          ? { ...s, items: [...s.items, ...data.items], cursor: data.nextCursor, more: false }
          : s
      );
    } catch (error) {
      setState((s) => (s.type === type ? { ...s, more: false, error } : s));
    }
  }, [state.cursor, type]);

  const loading = state.type !== type;
  return loading
    ? { pinned: null, items: [], cursor: null, error: null, more: false, loading, loadMore }
    : { ...state, loading, loadMore };
}
