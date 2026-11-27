import { Link } from "react-router-dom";
import { Plus } from "lucide-react";
import Button from "../../components/ui/Button";
import { Badge, PageHeader } from "../../components/admin/ui";
import { EmptyState, ErrorState, Skeleton } from "../../components/ui/States";
import useFetch from "../../lib/useFetch";
import { postings as api } from "../../services/admin";
import { tenure } from "../../lib/format";

export default function PostingsAdmin() {
  const { data, loading, error, reload } = useFetch(api.list, []);

  return (
    <>
      <PageHeader
        title="Postings"
        description="Each posting has its own page. Open one to add its story, initiatives, photos, videos and more."
        actions={
          <Button to="/admin/postings/new">
            <Plus size={16} aria-hidden="true" /> New posting
          </Button>
        }
      />
      {loading ? (
        <Skeleton className="h-64" />
      ) : error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : !data.length ? (
        <EmptyState
          title="No postings yet"
          action={<Button to="/admin/postings/new">Add the first posting</Button>}
        >
          Start with the current posting.
        </EmptyState>
      ) : (
        <ul className="divide-y divide-line rounded-lg border border-line bg-surface">
          {data.map((p) => (
            <li key={p._id}>
              <Link
                to={`/admin/postings/${p._id}`}
                className="flex flex-col gap-2 p-4 no-underline hover:bg-paper sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={p.status}>{p.status === "published" ? "Published" : "Draft"}</Badge>
                    {p.isCurrent && <Badge tone="pending">Current</Badge>}
                    {p.isSample && <Badge tone="rejected">Sample: needs review</Badge>}
                  </div>
                  <p className="mt-1 font-serif text-lg font-semibold">{p.place}</p>
                  <p className="text-sm text-slate">
                    {p.designation}
                    {tenure(p) && ` · ${tenure(p)}`}
                  </p>
                </div>
                <p className="text-sm text-mute">
                  {p.counts.initiatives} initiatives · {p.counts.photos} photos · {p.counts.testimonials}{" "}
                  testimonials · {p.counts.posts} posts
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
