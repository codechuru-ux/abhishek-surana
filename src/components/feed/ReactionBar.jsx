import { useState } from "react";
import { Link } from "react-router-dom";
import { ThumbsUp, Heart, Lightbulb, HandHeart, MessageCircle, Link2, Check } from "lucide-react";
import { react } from "../../services/public";

export const REACTIONS = [
  ["like", "Like", ThumbsUp],
  ["love", "Love", Heart],
  ["insightful", "Insightful", Lightbulb],
  ["support", "Support", HandHeart],
];

/* Reactions (one per visitor), comment count and copy-link for a post. */
export default function ReactionBar({ post, commentsHref }) {
  const [state, setState] = useState(post.reactions || { counts: {}, total: 0, mine: null });
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  const choose = async (type) => {
    if (busy) return;
    const next = state.mine === type ? null : type;
    const previous = state;
    const counts = { ...state.counts };
    if (state.mine) counts[state.mine] = Math.max(0, (counts[state.mine] || 0) - 1);
    if (next) counts[next] = (counts[next] || 0) + 1;
    setState({ counts, mine: next, total: Object.values(counts).reduce((a, b) => a + b, 0) });
    setBusy(true);
    try {
      const saved = await react(post._id, next);
      setState({ counts: saved.counts, total: saved.total, mine: saved.userReactions?.[0] || null });
    } catch {
      setState(previous);
    } finally {
      setBusy(false);
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/writings/${post.slug}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-1 text-sm text-slate">
      {post.reactionsOpen &&
        REACTIONS.map(([type, label, Icon]) => {
          const active = state.mine === type;
          const count = state.counts?.[type] || 0;
          return (
            <button
              key={type}
              type="button"
              onClick={() => choose(type)}
              aria-pressed={active}
              aria-label={`${label}${count ? ` (${count})` : ""}`}
              title={label}
              className={`inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-md px-2 transition-colors ${active ? "bg-navy-soft text-navy" : "hover:bg-sunk hover:text-ink"}`}
            >
              <Icon size={17} aria-hidden="true" strokeWidth={active ? 2.4 : 1.8} />
              {count > 0 && <span className="tabular-nums">{count}</span>}
            </button>
          );
        })}
      {(post.commentsOpen || post.commentCount > 0) && commentsHref && (
        <Link
          to={commentsHref}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-md px-2 no-underline hover:bg-sunk hover:text-ink"
          aria-label={`Comments (${post.commentCount || 0})`}
        >
          <MessageCircle size={17} aria-hidden="true" strokeWidth={1.8} />
          {post.commentCount > 0 && <span className="tabular-nums">{post.commentCount}</span>}
        </Link>
      )}
      <button
        type="button"
        onClick={copy}
        className="ml-auto inline-flex min-h-11 items-center gap-1.5 rounded-md px-2 hover:bg-sunk hover:text-ink"
        aria-label="Copy link to this post"
      >
        {copied ? (
          <Check size={17} aria-hidden="true" />
        ) : (
          <Link2 size={17} aria-hidden="true" strokeWidth={1.8} />
        )}
        <span className="hidden text-xs sm:inline" aria-live="polite">
          {copied ? "Copied" : "Copy link"}
        </span>
      </button>
    </div>
  );
}
