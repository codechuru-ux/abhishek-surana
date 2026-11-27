import { Link } from "react-router-dom";
import { MapPin, Pin, Clock } from "lucide-react";
import Img from "../ui/Img";
import VideoPlayer from "../ui/VideoPlayer";
import PhotoGrid from "./PhotoGrid";
import LinkCard from "./LinkCard";
import PostText from "./PostText";
import ReactionBar from "./ReactionBar";
import { useSite } from "../layout/SiteContext";
import { formatDate, relativeDate, hasDevanagari } from "../../lib/format";
import { imageUrl } from "../../lib/media";
import { facePhoto } from "../../lib/profile";

export function Avatar({ size = 44 }) {
  const site = useSite();
  const portrait = facePhoto(site?.settings);
  return (
    <img
      src={imageUrl(portrait, size * 2)}
      alt=""
      width={size}
      height={size}
      className="shrink-0 rounded-full border border-line object-cover"
      style={{ width: size, height: size }}
    />
  );
}

export function PostingTag({ posting }) {
  if (!posting?.slug) return null;
  return (
    <Link
      to={`/postings/${posting.slug}`}
      className="inline-flex min-h-8 items-center gap-1 rounded-sm border border-line px-2 text-xs font-semibold text-slate no-underline hover:border-line-strong hover:text-ink"
    >
      <MapPin size={12} aria-hidden="true" />
      {posting.place}
    </Link>
  );
}

/* One item of the home feed: a short update or an article preview. */
export default function FeedItem({ post }) {
  const site = useSite();
  const name = site?.settings?.displayName || "Abhishek Surana, IAS";
  const href = `/writings/${post.slug}`;
  const isArticle = post.type === "article";

  return (
    <article
      className="reveal border-b border-line px-4 py-4 transition-colors last:border-b-0 hover:bg-sunk/40 sm:px-6"
      aria-label={isArticle ? post.title : `Update from ${formatDate(post.publishedAt)}`}
    >
      <div className="flex gap-3">
        <Avatar />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
            <span className="font-semibold text-ink">{name}</span>
            <span aria-hidden="true" className="text-line-strong">
              ·
            </span>
            <Link to={href} className="text-mute no-underline hover:underline">
              <time dateTime={post.publishedAt} title={formatDate(post.publishedAt)}>
                {relativeDate(post.publishedAt)}
              </time>
            </Link>
            {post.isPinned && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-brass-ink">
                <Pin size={12} aria-hidden="true" /> Pinned
              </span>
            )}
          </div>

          <div className="mt-2 space-y-3">
            {isArticle ? (
              <Link
                to={href}
                className="group block overflow-hidden rounded-md border border-line bg-surface no-underline transition-colors hover:border-line-strong"
              >
                {post.featuredImage && (
                  <Img
                    image={post.featuredImage}
                    alt=""
                    ratio="16 / 8"
                    sizes="(min-width: 1024px) 600px, 100vw"
                    width={1000}
                  />
                )}
                <span className="block px-4 py-4">
                  <span className="eyebrow">Article</span>
                  <span
                    className={`mt-1 block font-serif text-xl font-semibold leading-snug text-ink group-hover:text-navy ${hasDevanagari(post.title) ? "is-hindi" : ""}`}
                  >
                    {post.title}
                  </span>
                  {post.excerpt && (
                    <span className="mt-2 line-clamp-3 block text-sm text-slate">{post.excerpt}</span>
                  )}
                  <span className="mt-3 inline-flex items-center gap-1 text-xs text-mute">
                    <Clock size={12} aria-hidden="true" /> {post.readingTimeMinutes || 1} min read
                  </span>
                </span>
              </Link>
            ) : (
              <>
                <PostText text={post.content} className="text-base text-ink" />
                <PhotoGrid images={post.media?.images || []} />
                {post.media?.video && <VideoPlayer video={post.media.video} title={post.media.video.title} />}
                <LinkCard link={post.media?.link} />
              </>
            )}
            {post.posting && <PostingTag posting={post.posting} />}
          </div>

          <div className="-ml-2 mt-2">
            <ReactionBar post={post} commentsHref={`${href}#comments`} />
          </div>
        </div>
      </div>
    </article>
  );
}
