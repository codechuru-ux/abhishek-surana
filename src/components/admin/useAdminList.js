import { useState } from "react";
import useFetch from "../../lib/useFetch";

/*
 * One page of an admin list. `load(page)` returns { items, meta }. The page goes
 * back to 1 whenever `deps` change (another type, district or search).
 */
export default function useAdminList(load, deps) {
  const key = JSON.stringify(deps);
  const [state, setState] = useState({ key, page: 1 });
  const page = state.key === key ? state.page : 1;
  const result = useFetch(() => load(page), [...deps, page]);

  const setPage = (next) => setState({ key, page: Math.max(1, next) });

  /* After a delete: reload, or step back when the last item of a later page went. */
  const afterRemove = () => {
    if (page > 1 && result.data?.items.length === 1) setPage(page - 1);
    else result.reload();
  };

  return {
    items: result.data?.items ?? [],
    meta: result.data?.meta ?? null,
    loading: result.loading,
    error: result.error,
    reload: result.reload,
    page,
    setPage,
    afterRemove,
  };
}
