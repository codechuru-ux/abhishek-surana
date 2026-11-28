import { useRef, useState } from "react";
import { Check, Eye, Heart, Lightbulb, Link2, RotateCcw } from "lucide-react";
import { setReaction } from "../../services/public";

/*
 * The two reactions. The second is shown as a lightbulb ("insightful"); the API
 * still calls it "thumbsUp", so that value is what is sent and read.
 */
export const REACTIONS = [
  {
    type: "heart",
    label: "Heart",
    Icon: Heart,
    className: "reaction-heart",
    on: "bg-danger-soft text-danger",
  },
  {
    type: "thumbsUp",
    label: "Insightful",
    Icon: Lightbulb,
    className: "reaction-idea",
    on: "bg-brass-soft text-brass-ink",
  },
];

/*
 * Heart and lightbulb (one reaction per visitor per post), the view count and
 * copy-link. Clicking the selected reaction removes it; the other one switches.
 *
 * The click answers at once with an animation and a "waiting" pulse, but the
 * counts and the selected state change only when the server confirms them
 * (PUT /posts/:id/reaction returns the saved counts and myReaction). Nothing is
 * counted in the browser alone. While a request is running, both buttons ignore
 * clicks; a failure keeps the previous state and offers to try again.
 */
export default function ReactionBar({ post, views }) {
  const [state, setState] = useState({ reactions: post.reactions || {}, mine: post.myReaction || null });
  const [pending, setPending] = useState(null);
  const [failed, setFailed] = useState(null);
  const [anim, setAnim] = useState({ type: null, n: 0 });
  const [changed, setChanged] = useState(0);
  const [copied, setCopied] = useState(false);
  const busy = useRef(false);

  const choose = async (type) => {
    if (busy.current) return;
    busy.current = true;
    const next = state.mine === type ? null : type;
    setFailed(null);
    setPending(type);
    // Immediate feedback: the clicked icon animates (only when choosing, not when taking back).
    if (next) setAnim((a) => ({ type, n: a.n + 1 }));
    try {
      const saved = await setReaction(post.id, next);
      setState({ reactions: saved.reactions, mine: saved.myReaction });
      setChanged((n) => n + 1);
    } catch (error) {
      setFailed({
        type,
        message:
          error.status === 429
            ? "Too many reactions. Please wait a moment."
            : "Your reaction could not be saved.",
      });
    } finally {
      busy.current = false;
      setPending(null);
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

  const viewCount = views ?? post.views ?? 0;

  return (
    <div className="flex flex-wrap items-center gap-1 text-sm text-slate">
      {REACTIONS.map(({ type, label, Icon, className, on }) => {
        const active = state.mine === type;
        const count = state.reactions?.[type] || 0;
        const animating = anim.type === type;
        return (
          <button
            key={type}
            type="button"
            onClick={() => choose(type)}
            aria-disabled={pending ? true : undefined}
            aria-busy={pending === type ? true : undefined}
            aria-pressed={active}
            aria-label={`${label} (${count})`}
            title={active ? `Remove your ${label.toLowerCase()} reaction` : label}
            data-anim={animating ? anim.n : undefined}
            data-pending={pending === type ? "" : undefined}
            className={`reaction ${className} inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-full px-2.5 transition-colors duration-300 ${pending ? "cursor-progress" : ""} ${active ? on : "hover:bg-sunk hover:text-ink"}`}
          >
            <span
              key={`icon-${animating ? anim.n : 0}`}
              className="reaction-icon inline-flex"
              onAnimationEnd={() => animating && setAnim((a) => ({ ...a, type: null }))}
            >
              <Icon
                size={17}
                aria-hidden="true"
                strokeWidth={active ? 2.4 : 1.8}
                fill={active ? "currentColor" : "none"}
                fillOpacity={type === "thumbsUp" ? 0.35 : 1}
              />
            </span>
            <span
              key={`count-${changed}`}
              data-changed={changed ? "" : undefined}
              className="reaction-count tabular-nums"
            >
              {count}
            </span>
          </button>
        );
      })}
      <span className="inline-flex min-h-11 items-center gap-1.5 px-2" title="Views">
        <Eye size={17} aria-hidden="true" strokeWidth={1.8} />
        <span className="tabular-nums">{viewCount}</span>
        <span className="sr-only">views</span>
      </span>
      <span role="status" className="contents">
        {failed && (
          <span className="inline-flex items-center gap-1 px-1 text-xs text-danger">
            {failed.message}
            <button
              type="button"
              onClick={() => choose(failed.type)}
              className="inline-flex min-h-9 items-center gap-1 rounded-md px-1.5 font-semibold underline hover:bg-sunk"
            >
              <RotateCcw size={13} aria-hidden="true" /> Try again
            </button>
          </span>
        )}
      </span>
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
