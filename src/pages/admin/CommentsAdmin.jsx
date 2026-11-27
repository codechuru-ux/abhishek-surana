import { useState } from "react";
import Button from "../../components/ui/Button";
import { PageHeader, useFeedback } from "../../components/admin/ui";
import { EmptyState, ErrorState, Skeleton } from "../../components/ui/States";
import useFetch from "../../lib/useFetch";
import { comments } from "../../services/admin";
import { formatDate } from "../../lib/format";

const TABS = [
  ["pending", "Waiting"],
  ["approved", "Approved"],
  ["rejected", "Rejected"],
];

export default function CommentsAdmin() {
  const [status, setStatus] = useState("pending");
  const { toast, confirm } = useFeedback();
  const { data, loading, error, reload } = useFetch(() => comments.list({ status, limit: 50 }), [status]);

  const act = async (fn, message) => {
    try {
      await fn();
      toast(message);
      reload();
    } catch (err) {
      toast(err.message, "error");
    }
  };

  const list = data?.data || [];

  return (
    <>
      <PageHeader title="Comments" description="New comments stay hidden until you approve them." />
      <div role="tablist" aria-label="Comment status" className="mb-4 flex gap-1">
        {TABS.map(([key, label]) => (
          <button
            key={key}
            role="tab"
            type="button"
            aria-selected={status === key}
            onClick={() => setStatus(key)}
            className={`min-h-11 rounded-md px-4 text-sm font-semibold ${status === key ? "bg-navy text-on-navy" : "text-slate hover:bg-sunk"}`}
          >
            {label}
          </button>
        ))}
      </div>
      {loading ? (
        <Skeleton className="h-48" />
      ) : error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : !list.length ? (
        <EmptyState title={status === "pending" ? "Nothing waiting for approval" : "No comments here"} />
      ) : (
        <ul className="divide-y divide-line rounded-lg border border-line bg-surface">
          {list.map((c) => (
            <li key={c._id} className="p-4">
              <p className="text-sm">
                <span className="font-semibold">{c.name}</span>{" "}
                <span className="text-mute">· {formatDate(c.createdAt)} · on </span>
                {c.blog ? (
                  <a href={`/writings/${c.blog.slug}`} target="_blank" rel="noopener" className="text-navy">
                    {c.blog.title || c.blog.excerpt?.slice(0, 60) || "an update"}
                  </a>
                ) : (
                  <span className="text-mute">a deleted post</span>
                )}
              </p>
              <p className="mt-2 whitespace-pre-line break-words">{c.content}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {status !== "approved" && (
                  <Button
                    size="sm"
                    onClick={() =>
                      act(
                        () => comments.setStatus(c._id, "approved"),
                        "Approved. The comment is now visible."
                      )
                    }
                  >
                    Approve
                  </Button>
                )}
                {status !== "rejected" && (
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() =>
                      act(() => comments.setStatus(c._id, "rejected"), "Rejected. The comment stays hidden.")
                    }
                  >
                    Reject
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="danger"
                  onClick={async () =>
                    (await confirm({
                      title: "Delete this comment?",
                      confirmLabel: "Delete",
                      danger: true,
                    })) && act(() => comments.remove(c._id), "Comment deleted.")
                  }
                >
                  Delete
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
