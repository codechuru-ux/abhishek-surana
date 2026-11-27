import { useState } from "react";
import useFetch from "../../lib/useFetch";
import { getComments, addComment } from "../../services/public";
import { formatDate } from "../../lib/format";
import Button from "../ui/Button";
import { Skeleton } from "../ui/States";

const inputClass =
  "mt-1 w-full rounded-md border border-line-strong bg-surface px-3 py-2.5 text-base text-ink placeholder:text-mute focus:border-navy";

/* Approved comments and a form. New comments wait for the admin's approval. */
export default function Comments({ post }) {
  const { data: comments, loading } = useFetch(() => getComments(post._id), [post._id]);
  const [form, setForm] = useState({ name: "", content: "" });
  const [status, setStatus] = useState({ state: "idle", message: "" });

  const submit = async (event) => {
    event.preventDefault();
    setStatus({ state: "sending", message: "" });
    try {
      await addComment(post._id, form);
      setForm({ name: "", content: "" });
      setStatus({
        state: "sent",
        message: "Your comment has been received. It will appear here once it is approved.",
      });
    } catch (error) {
      setStatus({ state: "error", message: error.fields?.[0]?.message || error.message });
    }
  };

  const list = comments || [];

  return (
    <section id="comments" aria-labelledby="comments-title" className="scroll-mt-24">
      <h2 id="comments-title" className="text-xl">
        Comments{list.length ? ` (${list.length})` : ""}
      </h2>

      {loading ? (
        <Skeleton className="mt-6 h-16" />
      ) : list.length ? (
        <ol className="mt-6 divide-y divide-line border-y border-line">
          {list.map((comment) => (
            <li key={comment._id} className="py-4">
              <p className="text-sm">
                <span className="font-semibold">{comment.name}</span>{" "}
                <span className="text-mute">· {formatDate(comment.createdAt)}</span>
              </p>
              <p className="mt-1 whitespace-pre-line break-words text-base text-ink">{comment.content}</p>
            </li>
          ))}
        </ol>
      ) : (
        <p className="mt-3 text-sm text-slate">No comments yet.</p>
      )}

      {post.commentsOpen ? (
        <form onSubmit={submit} className="mt-8 grid gap-4 rounded-lg border border-line bg-surface p-5">
          <p className="text-sm text-slate">Comments are reviewed before they appear.</p>
          <label className="block text-sm font-semibold">
            Name
            <input
              required
              minLength={2}
              maxLength={100}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className={inputClass}
              autoComplete="name"
            />
          </label>
          <label className="block text-sm font-semibold">
            Comment
            <textarea
              required
              minLength={3}
              maxLength={1000}
              rows={4}
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              className={inputClass}
            />
          </label>
          {status.message && (
            <p
              role="status"
              className={`text-sm ${status.state === "error" ? "text-danger" : "text-success"}`}
            >
              {status.message}
            </p>
          )}
          <div>
            <Button type="submit" disabled={status.state === "sending"}>
              {status.state === "sending" ? "Sending…" : "Post comment"}
            </Button>
          </div>
        </form>
      ) : (
        <p className="mt-6 text-sm text-slate">Comments are closed for this post.</p>
      )}
    </section>
  );
}
