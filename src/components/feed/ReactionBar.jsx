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

const countsOf = (reactions) => ({ heart: reactions?.heart || 0, thumbsUp: reactions?.thumbsUp || 0 });

/* Counts after this visitor moves from `from` to `to` (either may be null). */
function shift(counts, from, to) {
  const next = { ...counts };
  if (from) next[from] = Math.max(0, next[from] - 1);
  if (to) next[to] += 1;
  return next;
}

/*
 * Heart and lightbulb (one reaction per visitor per post), the view count and
 * copy-link. Clicking the selected reaction removes it; the other one switches.
 *
 * Optimistic: a click changes the icon and the count at once, then the choice is
 * sent (PUT /posts/:id/reaction) in the background. Only one request runs at a
 * time; clicks made meanwhile are merged and only the latest choice is sent once
 * the running request is done, so quick clicks never race or duplicate. When the
 * server has the latest choice, its counts replace the local ones. If a request
 * fails, the bar goes back to the last state the server confirmed and offers to
 * try again. Used for updates and articles alike (lists, Home, the post page).
 */
export default function ReactionBar({ post, views }) {
  const initial = { reactions: countsOf(post.reactions), mine: post.myReaction || null };
  const [shown, setShown] = useState(initial);
  const [failed, setFailed] = useState(null);
  const [anim, setAnim] = useState({ type: null, n: 0 });
  const [copied, setCopied] = useState(false);
  const [touched, setTouched] = useState(false); // counts roll only after the visitor reacts
  const latest = useRef(initial); // what is on screen now
  const confirmed = useRef(initial); // what the server last confirmed
  const wanted = useRef(initial.mine); // the visitor's latest choice
  const sending = useRef(false);

  const show = (next) => {
    latest.current = next;
    setShown(next);
  };

  /* Sends the latest choice until the server has it; one request at a time. */
  const sync = async () => {
    if (sending.current) return;
    sending.current = true;
    let target = wanted.current;
    try {
      while (wanted.current !== confirmed.current.mine) {
        target = wanted.current;
        const saved = await setReaction(post.id, target);
        confirmed.current = { reactions: countsOf(saved?.reactions), mine: saved?.myReaction ?? null };
        if (confirmed.current.mine !== target) break; // the server decided otherwise: trust it
      }
      // Nothing newer to send: show the server's numbers (other visitors' reactions included).
      wanted.current = confirmed.current.mine;
      show(confirmed.current);
    } catch (error) {
      wanted.current = confirmed.current.mine;
      show(confirmed.current);
      setFailed({
        target,
        message:
          error.status === 429
            ? "Too many reactions. Please wait a moment."
            : "Your reaction could not be saved.",
      });
    } finally {
      sending.current = false;
    }
  };

  /* Shows `next` (a reaction or null) at once, then syncs it. */
  const apply = (next) => {
    const now = latest.current;
    setFailed(null);
    setTouched(true);
    if (next && next !== now.mine) setAnim((a) => ({ type: next, n: a.n + 1 }));
    show({ reactions: shift(now.reactions, now.mine, next), mine: next });
    wanted.current = next;
    sync();
  };

  const choose = (type) => apply(latest.current.mine === type ? null : type);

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
        const active = shown.mine === type;
        const count = shown.reactions[type];
        const animating = anim.type === type;
        return (
          <button
            key={type}
            type="button"
            onClick={() => choose(type)}
            aria-pressed={active}
            aria-label={`${label} (${count})`}
            title={active ? `Remove your ${label.toLowerCase()} reaction` : label}
            data-anim={animating ? anim.n : undefined}
            className={`reaction ${className} inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-full px-2.5 transition-[color,background-color,transform] duration-300 ease-calm active:scale-95 ${active ? on : "hover:bg-sunk hover:text-ink"}`}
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
                className="transition-[fill,stroke-width] duration-300"
              />
            </span>
            {/* A new number rolls in; the fixed minimum width keeps the row from jumping. */}
            <span
              key={`count-${count}`}
              data-changed={touched ? "" : undefined}
              className="reaction-count min-w-[1ch] text-left tabular-nums"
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
              onClick={() => apply(failed.target)}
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
