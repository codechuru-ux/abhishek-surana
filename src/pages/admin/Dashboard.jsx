import { Link } from "react-router-dom";
import { PenLine, FileText, MapPinned } from "lucide-react";
import Button from "../../components/ui/Button";
import { Card, PageHeader } from "../../components/admin/ui";
import { ErrorState, PageSkeleton } from "../../components/ui/States";
import useFetch from "../../lib/useFetch";
import { dashboard } from "../../services/admin";
import { relativeDate } from "../../lib/format";

const label = (post) => post.title || (post.content || "").slice(0, 80) || "Photo update";

export default function Dashboard() {
  const { data, loading, error, reload } = useFetch(dashboard, []);
  if (loading) return <PageSkeleton />;
  if (error) return <ErrorState error={error} onRetry={reload} />;
  const { counts, recentComments, recentDrafts } = data;

  const stats = [
    ["Comments waiting", counts.pendingComments, "/admin/comments"],
    ["Drafts", counts.drafts, "/admin/posts?status=draft"],
    ["Published posts", counts.published, "/admin/posts?status=published"],
    ["Postings", counts.postings, "/admin/postings"],
  ];

  return (
    <>
      <PageHeader title="Dashboard" description="What needs attention, and quick ways to add content." />
      <div className="flex flex-wrap gap-2">
        <Button to="/admin/posts/new?type=update">
          <PenLine size={16} aria-hidden="true" /> New update
        </Button>
        <Button to="/admin/posts/new?type=article" variant="secondary">
          <FileText size={16} aria-hidden="true" /> New article
        </Button>
        <Button to="/admin/postings" variant="secondary">
          <MapPinned size={16} aria-hidden="true" /> Add to a posting
        </Button>
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        {stats.map(([name, value, to]) => (
          <Link
            key={name}
            to={to}
            className="rounded-lg border border-line bg-surface p-4 no-underline hover:border-line-strong"
          >
            <dd className="font-serif text-3xl font-semibold tabular-nums text-navy">{value}</dd>
            <dt className="mt-1 text-sm text-slate">{name}</dt>
          </Link>
        ))}
      </dl>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card
          title="Comments waiting for approval"
          actions={
            <Link to="/admin/comments" className="text-sm font-semibold text-navy">
              Open
            </Link>
          }
        >
          {recentComments.length ? (
            <ul className="divide-y divide-line">
              {recentComments.map((c) => (
                <li key={c._id} className="py-3 text-sm">
                  <p>
                    <span className="font-semibold">{c.name}</span>{" "}
                    <span className="text-mute">
                      on {c.blog ? label(c.blog) : "a deleted post"} · {relativeDate(c.createdAt)}
                    </span>
                  </p>
                  <p className="mt-1 line-clamp-2 text-slate">{c.content}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate">Nothing waiting. New comments appear here first.</p>
          )}
        </Card>
        <Card title="Recent drafts">
          {recentDrafts.length ? (
            <ul className="divide-y divide-line">
              {recentDrafts.map((d) => (
                <li key={d._id}>
                  <Link
                    to={`/admin/posts/${d._id}`}
                    className="flex min-h-11 items-center justify-between gap-3 py-2 text-sm no-underline hover:text-navy"
                  >
                    <span className="truncate">{label(d)}</span>
                    <span className="shrink-0 text-mute">{relativeDate(d.updatedAt)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate">No drafts. Save a post as a draft to finish it later.</p>
          )}
        </Card>
      </div>
    </>
  );
}
