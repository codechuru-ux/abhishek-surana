import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Pin, PenLine, FileText } from "lucide-react";
import Button from "../../components/ui/Button";
import { Badge, PageHeader, Select, inputClass, useFeedback } from "../../components/admin/ui";
import { EmptyState, ErrorState, Skeleton } from "../../components/ui/States";
import useFetch from "../../lib/useFetch";
import { posts as api } from "../../services/admin";
import { formatDate } from "../../lib/format";

export default function Posts() {
  const [params, setParams] = useSearchParams();
  const filters = {
    type: params.get("type") || "",
    status: params.get("status") || "",
    search: params.get("q") || "",
    page: Number(params.get("page") || 1),
  };
  const [search, setSearch] = useState(filters.search);
  const { toast, confirm } = useFeedback();
  const { data, loading, error, reload } = useFetch(
    () => api.list({ ...filters, limit: 20 }),
    [params.toString()]
  );

  const set = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== "page") next.delete("page");
    setParams(next);
  };

  const run = async (fn, message) => {
    try {
      await fn();
      toast(message);
      reload();
    } catch (err) {
      toast(err.message, "error");
    }
  };

  const remove = async (post) => {
    if (
      await confirm({
        title: "Delete this post?",
        body: "It will be removed from the site with its comments and reactions. This cannot be undone.",
        confirmLabel: "Delete",
        danger: true,
      })
    ) {
      run(() => api.remove(post._id), "Post deleted");
    }
  };

  const rows = data?.data || [];
  const totalPages = data?.meta?.totalPages || 1;

  return (
    <>
      <PageHeader
        title="Posts"
        description="Short updates appear in the home feed. Articles are longer pieces with their own page."
        actions={
          <>
            <Button to="/admin/posts/new?type=update">
              <PenLine size={16} aria-hidden="true" /> New update
            </Button>
            <Button to="/admin/posts/new?type=article" variant="secondary">
              <FileText size={16} aria-hidden="true" /> New article
            </Button>
          </>
        }
      />
      <form
        onSubmit={(e) => {
          e.preventDefault();
          set("q", search.trim());
        }}
        className="mb-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_10rem_10rem]"
      >
        <input
          type="search"
          aria-label="Search posts"
          placeholder="Search posts"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={inputClass}
        />
        <Select
          label="Type"
          value={filters.type}
          onChange={(v) => set("type", v)}
          options={[
            ["", "All types"],
            ["update", "Updates"],
            ["article", "Articles"],
          ]}
        />
        <Select
          label="Status"
          value={filters.status}
          onChange={(v) => set("status", v)}
          options={[
            ["", "Any status"],
            ["published", "Published"],
            ["draft", "Drafts"],
          ]}
        />
      </form>

      {loading ? (
        <Skeleton className="h-64" />
      ) : error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : !rows.length ? (
        <EmptyState
          title="No posts found"
          action={<Button to="/admin/posts/new?type=update">Write the first update</Button>}
        >
          Try another filter, or write something new.
        </EmptyState>
      ) : (
        <ul className="divide-y divide-line rounded-lg border border-line bg-surface">
          {rows.map((post) => (
            <li key={post._id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
              <Link to={`/admin/posts/${post._id}`} className="min-w-0 flex-1 no-underline">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={post.status}>{post.status === "published" ? "Published" : "Draft"}</Badge>
                  <span className="text-xs font-semibold uppercase tracking-wide text-mute">
                    {post.type === "update" ? "Update" : "Article"}
                  </span>
                  {post.isPinned && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-brass-ink">
                      <Pin size={12} aria-hidden="true" />
                      Pinned
                    </span>
                  )}
                  {post.posting && <span className="text-xs text-mute">{post.posting.place}</span>}
                </div>
                <p className="mt-1 truncate font-semibold text-ink hover:text-navy">
                  {post.title || post.excerpt || "Photo update"}
                </p>
                <p className="text-xs text-mute">
                  {post.publishedAt
                    ? `Published ${formatDate(post.publishedAt)}`
                    : `Edited ${formatDate(post.updatedAt)}`}
                </p>
              </Link>
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() =>
                    run(
                      () => api.publish(post._id, post.status !== "published"),
                      post.status === "published" ? "Moved to drafts" : "Published"
                    )
                  }
                >
                  {post.status === "published" ? "Unpublish" : "Publish"}
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() =>
                    run(
                      () => api.pin(post._id, !post.isPinned),
                      post.isPinned ? "Unpinned" : "Pinned to the top of the feed"
                    )
                  }
                >
                  {post.isPinned ? "Unpin" : "Pin"}
                </Button>
                <Button size="sm" variant="danger" onClick={() => remove(post)}>
                  Delete
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {totalPages > 1 && (
        <div className="mt-4 flex items-center justify-center gap-2">
          <Button
            size="sm"
            variant="secondary"
            disabled={filters.page <= 1}
            onClick={() => set("page", String(filters.page - 1))}
          >
            Previous
          </Button>
          <span className="text-sm text-slate">
            Page {filters.page} of {totalPages}
          </span>
          <Button
            size="sm"
            variant="secondary"
            disabled={filters.page >= totalPages}
            onClick={() => set("page", String(filters.page + 1))}
          >
            Next
          </Button>
        </div>
      )}
    </>
  );
}
