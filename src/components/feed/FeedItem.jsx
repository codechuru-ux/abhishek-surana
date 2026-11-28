import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import Img from "../ui/Img";
import PostText from "./PostText";
import ReactionBar from "./ReactionBar";
import { formatDate, hasDevanagari, relativeDate } from "../../lib/format";
import { PHOTO, PROFILE } from "../../lib/siteProfile";

export function Avatar({ size = 44 }) {
  return (
    <img
      src={PHOTO}
      alt=""
      width={size}
      height={size}
      className="shrink-0 rounded-full border border-line object-cover object-[50%_28%]"
      style={{ width: size, height: size }}
    />
  );
}

const hostOf = (url) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
};

/* A post's external link (opens in a new tab). */
export function ExternalLink({ href }) {
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="group inline-flex max-w-full items-center gap-2 rounded-full border border-line-strong px-4 py-2 text-sm font-semibold text-ink no-underline transition-colors hover:border-navy hover:bg-navy hover:text-on-navy"
    >
      <span className="truncate">{hostOf(href)}</span>
      <ArrowUpRight size={15} aria-hidden="true" className="shrink-0" />
    </a>
  );
}

/*
 * One update or article in a list: title, the start of the description, image,
 * link, views, reactions. `views` overrides post.views with a newer total.
 */
export default function FeedItem({ post, views }) {
  const href = `/writings/${post.slug}`;
  return (
    <article
      className="reveal border-b border-line px-4 py-4 transition-colors last:border-b-0 hover:bg-sunk/40 sm:px-6"
      aria-label={post.title}
    >
      <div className="flex gap-3">
        <Avatar />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
            <span className="font-semibold text-ink">{PROFILE.displayName}</span>
            <span aria-hidden="true" className="text-line-strong">
              ·
            </span>
            <Link to={href} className="text-mute no-underline hover:underline">
              <time dateTime={post.createdAt} title={formatDate(post.createdAt)}>
                {relativeDate(post.createdAt)}
              </time>
            </Link>
            {post.type === "article" && <span className="eyebrow ml-1">Article</span>}
          </div>

          <div className="mt-2 space-y-3">
            <Link to={href} className="group block no-underline">
              <h3
                className={`font-serif text-lg font-semibold leading-snug text-ink group-hover:text-navy ${hasDevanagari(post.title) ? "is-hindi" : ""}`}
              >
                {post.title}
              </h3>
            </Link>
            <PostText text={post.description} className="line-clamp-4 text-base text-ink" />
            {post.image && (
              <Link to={href} className="block overflow-hidden rounded-md border border-line">
                <Img
                  image={post.image}
                  alt=""
                  ratio="16 / 9"
                  sizes="(min-width: 1024px) 600px, 100vw"
                  width={1000}
                />
              </Link>
            )}
            <ExternalLink href={post.link} />
          </div>

          <div className="-ml-2 mt-2">
            <ReactionBar post={post} views={views} />
          </div>
        </div>
      </div>
    </article>
  );
}
