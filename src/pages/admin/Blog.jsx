import { useSearchParams } from "react-router-dom";
import { Eye, Link2, Pencil, Trash2 } from "lucide-react";
import Button from "../../components/ui/Button";
import { EmptyState, ErrorState } from "../../components/ui/States";
import { Badge, PageHeader, useFeedback } from "../../components/admin/ui";
import { CreateButton, ListSkeleton, Pagination, SearchBox, Thumb } from "../../components/admin/kit";
import useAdminList from "../../components/admin/useAdminList";
import { posts } from "../../services/admin";
import { formatDate } from "../../lib/format";

export const POST_TYPES = { update: "Update", article: "Article" };
export const postType = (value) => (value === "article" ? "article" : "update");

/* Sets or clears search params without adding history entries. */
export function useParam() {
  const [params, setParams] = useSearchParams();
  const set = (changes) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)));
    setParams(next, { replace: true });
  };
  return [params, set];
}

function PostRow({ post, onDelete }) {
  const name = POST_TYPES[post.type];
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-3 p-4 sm:flex-nowrap">
      <Thumb image={post.image} className="size-14 sm:size-16" />
      <div className="min-w-0 flex-1 basis-48">
        <p className="line-clamp-2 font-semibold text-ink">{post.title}</p>
        <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate">
          <Badge tone={post.type === "article" ? "current" : "info"}>{name}</Badge>
          <span>{formatDate(post.createdAt)}</span>
          <span className="inline-flex items-center gap-1" title="Views">
            <Eye size={14} aria-hidden="true" />
            <span className="sr-only">Views:</span> {post.views}
          </span>
          <span title="Hearts">
            <span aria-hidden="true">❤️</span>
            <span className="sr-only">Hearts:</span> {post.reactions?.heart ?? 0}
          </span>
          <span title="Insightful">
            <span aria-hidden="true">💡</span>
            <span className="sr-only">Insightful:</span> {post.reactions?.thumbsUp ?? 0}
          </span>
          {post.link && (
            <a
              href={post.link}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open the external link"
              title={post.link}
              className="inline-flex size-8 items-center justify-center rounded-md text-navy hover:bg-sunk"
            >
              <Link2 size={16} aria-hidden="true" />
            </a>
          )}
        </p>
      </div>
      <div className="flex shrink-0 gap-2">
        <Button
          variant="secondary"
          size="sm"
          to={`/admin/blog/${post.id}/edit`}
          aria-label={`Edit "${post.title}"`}
        >
          <Pencil size={15} aria-hidden="true" /> Edit
        </Button>
        <Button
          variant="danger"
          size="sm"
          onClick={() => onDelete(post)}
          aria-label={`Delete "${post.title}"`}
        >
          <Trash2 size={15} aria-hidden="true" /> Delete
        </Button>
      </div>
    </li>
  );
}

/* My Blog: updates or articles (?type=), searched by title (?search=). */
export default function Blog() {
  const { toast, confirm } = useFeedback();
  const [params, setParam] = useParam();
  const type = postType(params.get("type"));
  const search = params.get("search") || "";
  const noun = type === "article" ? "article" : "update";
  const list = useAdminList(
    (page) => posts.list({ type, search: search || undefined, page, limit: 20 }),
    [type, search]
  );

  const remove = async (post) => {
    const ok = await confirm({
      title: `Delete this ${noun}?`,
      body: `"${post.title}" will be deleted. Its image, reactions and views are deleted too.`,
      confirmLabel: "Delete",
      danger: true,
    });
    if (!ok) return;
    try {
      await posts.remove(post.id);
      toast(`${POST_TYPES[type]} deleted.`);
      list.afterRemove();
    } catch (error) {
      toast(error.message, "error");
    }
  };

  return (
    <>
      <PageHeader
        title="My Blog"
        description="Updates and articles shown on the Blogs page."
        actions={<CreateButton to={`/admin/blog/new?type=${type}`} label={`Create ${POST_TYPES[type]}`} />}
      />
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="group"
          aria-label="Type"
          className="inline-flex self-start rounded-full border border-line-strong bg-surface p-1"
        >
          {Object.entries(POST_TYPES).map(([id, name]) => (
            <button
              key={id}
              type="button"
              aria-pressed={type === id}
              onClick={() => setParam({ type: id === "update" ? null : id })}
              className={`min-h-9 rounded-full px-4 text-sm font-semibold transition-colors ${type === id ? "bg-navy text-on-navy" : "text-slate hover:text-ink"}`}
            >
              {name}s
            </button>
          ))}
        </div>
        <SearchBox
          value={search}
          onChange={(value) => setParam({ search: value })}
          label={`Search ${noun}s by title`}
        />
      </div>

      {list.loading ? (
        <ListSkeleton />
      ) : list.error ? (
        <ErrorState error={list.error} onRetry={list.reload} />
      ) : list.items.length ? (
        <>
          <ul className="divide-y divide-line rounded-lg border border-line bg-surface">
            {list.items.map((post) => (
              <PostRow key={post.id} post={post} onDelete={remove} />
            ))}
          </ul>
          <Pagination meta={list.meta} onPage={list.setPage} />
        </>
      ) : (
        <EmptyState title={search ? `No ${noun}s match "${search}".` : `No ${noun}s yet.`} />
      )}
    </>
  );
}
