import { useEffect, useState } from "react";
import { countViews } from "../services/public";

/*
 * The Blogs page counts one view for each card it has loaded and shown
 * (POST /posts/views, at most 50 ids per call). The server counts a visitor at
 * most once per post per 6 hours, so a refresh does not add views.
 *
 * The browser sends each post's id once per page load: the ids already sent are
 * remembered here (module state, so re-renders, remounts, React's development
 * double effects and moving between Updates and Articles never send them
 * again). The totals the server returns are kept too and shown instead of the
 * list's older numbers. Nothing is counted in the browser.
 */
const sent = new Set();
const totals = new Map();
const BATCH = 50;

export default function useViewTracking(posts) {
  const [, setVersion] = useState(0);
  const ids = posts.map((post) => post.id).join(",");

  useEffect(() => {
    const fresh = ids ? ids.split(",").filter((id) => !sent.has(id)) : [];
    if (!fresh.length) return;
    fresh.forEach((id) => sent.add(id));
    for (let i = 0; i < fresh.length; i += BATCH) {
      const batch = fresh.slice(i, i + BATCH);
      countViews(batch)
        .then((result) => {
          result?.views?.forEach(({ postId, views }) => totals.set(postId, views));
          setVersion((v) => v + 1);
        })
        // A failed count must not disturb the page; these ids may be sent again later.
        .catch(() => batch.forEach((id) => sent.delete(id)));
    }
  }, [ids]);

  /* The newest known total for a post: the server's answer, or the list's own number. */
  return (post) => Math.max(totals.get(post.id) ?? 0, post.views ?? 0);
}
