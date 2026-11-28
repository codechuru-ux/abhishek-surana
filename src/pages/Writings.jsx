import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { FileText, Megaphone, PenLine, RotateCcw, Search } from "lucide-react";
import Seo from "../components/ui/Seo";
import Button from "../components/ui/Button";
import { EmptyState, ErrorState, Skeleton } from "../components/ui/States";
import PageNav from "../components/layout/PageNav";
import FeedItem from "../components/feed/FeedItem";
import { TYPES, typeOf } from "../components/feed/FeedFilters";
import usePaged from "../lib/usePaged";
import useFetch from "../lib/useFetch";
import useViewTracking from "../lib/useViewTracking";
import useDebounced from "../lib/useDebounced";
import { getPostStats, getPosts } from "../services/public";

/* One total: an icon, the label, the number from GET /posts/stats. */
function StatCard({ icon: Icon, label, value, note, highlight, loading }) {
  return (
    <div
      className={`relative overflow-hidden rounded-[1.5rem] border bg-surface p-4 shadow-card transition-[border-color,box-shadow] duration-500 ease-calm sm:p-5 ${highlight ? "border-brass/50 ring-1 ring-inset ring-brass/25" : "border-line"}`}
    >
      <span
        aria-hidden="true"
        className="absolute -right-6 -top-6 size-24 rounded-full bg-brass-soft opacity-60"
      />
      <div className="relative flex items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-navy text-on-navy shadow-[inset_0_1px_0_rgb(255_255_255/0.14)]">
          <Icon size={17} strokeWidth={1.9} aria-hidden="true" />
        </span>
        <p className="text-[0.6875rem] font-bold uppercase tracking-[0.14em] text-mute">{label}</p>
      </div>
      {loading ? (
        <Skeleton className="relative mt-4 h-10 w-20" />
      ) : (
        <p className="relative mt-3 font-serif text-4xl font-bold tabular-nums leading-none text-ink sm:text-5xl">
          {value}
        </p>
      )}
      <p className="relative mt-2 text-sm text-slate">{loading ? " " : note}</p>
    </div>
  );
}

/*
 * Total articles and total updates (GET /posts/stats, counted by the server from
 * the posts that exist). On wide screens they stick beside the listing: the sticky
 * offset (6.25rem) is the page bar's height (0.75rem + 3.5rem) plus the 2rem gap
 * above the content, which is exactly where the cards rest, so they start moving
 * on the same frame the bar sticks. They live inside the page's content wrapper,
 * so they stop with it, before the footer. On phones they sit side by side above
 * the search and do not stick.
 */
function BlogStats({ stats, active }) {
  const count = (n, one, many) => (n ? `${n === 1 ? one : many} published` : "None published yet");
  return (
    <aside
      aria-label="Blog statistics"
      className="lg:col-start-2 lg:row-start-1 lg:self-start lg:sticky lg:top-[6.25rem]"
    >
      {stats.error ? (
        <div role="alert" className="rounded-[1.5rem] border border-line bg-surface p-4 text-sm text-slate">
          The totals could not be loaded.{" "}
          <button
            type="button"
            onClick={stats.reload}
            className="inline-flex items-center gap-1 font-semibold text-navy underline"
          >
            <RotateCcw size={13} aria-hidden="true" /> Try again
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-1 lg:gap-4">
          <StatCard
            icon={FileText}
            label="Total Articles"
            value={stats.data?.articles ?? 0}
            note={count(stats.data?.articles, "Article", "Articles")}
            highlight={active === "article"}
            loading={stats.loading}
          />
          <StatCard
            icon={Megaphone}
            label="Total Updates"
            value={stats.data?.updates ?? 0}
            note={count(stats.data?.updates, "Update", "Updates")}
            highlight={active === "update"}
            loading={stats.loading}
          />
        </div>
      )}
    </aside>
  );
}

/*
 * Blogs: updates (the default) or articles (?type=article), with a search that
 * looks only within the selected type (?search=). GET /posts, 10 at a time.
 */
export default function Writings() {
  const [params, setParams] = useSearchParams();
  const type = typeOf(params.get("type"));
  const [text, setText] = useState(params.get("search") || "");
  const search = useDebounced(text.trim());
  const label = type === "article" ? "articles" : "updates";

  // Keep the settled search in the address, without adding history entries.
  useEffect(() => {
    const next = new URLSearchParams(params);
    if (search) next.set("search", search);
    else next.delete("search");
    if (next.toString() !== params.toString()) setParams(next, { replace: true, preventScrollReset: true });
  }, [search, params, setParams]);

  const choose = (id) => {
    const next = new URLSearchParams(params);
    if (id === "article") next.set("type", "article");
    else next.delete("type");
    setParams(next, { replace: true, preventScrollReset: true });
  };

  const posts = usePaged((page) => getPosts({ type, search, page, limit: 10 }), [type, search]);
  // One view for each card loaded and shown (POST /posts/views); the totals come back from the server.
  const viewsOf = useViewTracking(posts.items);
  const stats = useFetch(getPostStats, []);

  return (
    <>
      <Seo title="Blogs" description="Updates and articles." path="/writings" />
      <div className="mx-auto max-w-page px-4 pb-8 pt-10 sm:px-6 lg:pt-14">
        <p className="eyebrow">Blogs</p>
        <h1 className="mt-2 text-3xl sm:text-4xl">Updates and articles</h1>
      </div>
      <PageNav
        title="Blogs"
        icon={PenLine}
        label="Show"
        items={TYPES.map(([id, name]) => ({ id, label: name }))}
        value={type}
        onSelect={choose}
      />
      <div className="mx-auto min-h-[calc(100svh-3.75rem)] max-w-page px-4 pb-10 pt-8 sm:px-6 lg:pb-14">
        {/* The listing keeps its column; the totals fill the space on its right. */}
        <div className="grid gap-6 lg:grid-cols-[minmax(0,48rem)_minmax(15rem,18rem)] lg:justify-between lg:gap-10">
          <BlogStats stats={stats} active={type} />
          <div className="min-w-0 max-w-3xl lg:col-start-1 lg:row-start-1">
            <label className="relative block">
              <span className="sr-only">Search {label}</span>
              <Search
                size={17}
                aria-hidden="true"
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-mute"
              />
              <input
                type="search"
                value={text}
                onChange={(e) => setText(e.target.value)}
                maxLength={100}
                placeholder={`Search ${label}`}
                className="w-full rounded-full border border-line-strong bg-surface py-3 pl-11 pr-4 text-base text-ink placeholder:text-mute focus:border-navy"
              />
            </label>

            <div className="mt-6">
              {posts.loading ? (
                <div className="space-y-4" role="status" aria-label="Loading">
                  {[0, 1, 2].map((i) => (
                    <Skeleton key={i} className="h-28" />
                  ))}
                </div>
              ) : posts.error ? (
                <ErrorState error={posts.error} onRetry={posts.reload} />
              ) : posts.items.length ? (
                <>
                  <div className="overflow-clip rounded-[1.5rem] border border-line bg-surface shadow-card">
                    {posts.items.map((post) => (
                      <FeedItem key={post.id} post={post} views={viewsOf(post)} />
                    ))}
                  </div>
                  {posts.hasMore && (
                    <div className="mt-8 text-center">
                      <Button variant="secondary" onClick={posts.loadMore} disabled={posts.more}>
                        {posts.more ? "Loading…" : "Load more"}
                      </Button>
                    </div>
                  )}
                </>
              ) : (
                <EmptyState title={search ? `No ${label} match "${search}".` : `No ${label} yet.`} />
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
