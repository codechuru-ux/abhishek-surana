import { PenLine } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import Seo from "../components/ui/Seo";
import Img from "../components/ui/Img";
import Button from "../components/ui/Button";
import { EmptyState, ErrorState, Skeleton } from "../components/ui/States";
import PageNav from "../components/layout/PageNav";
import { FILTERS } from "../components/feed/FeedFilters";
import useFeed from "../lib/useFeed";
import { formatDate, hasDevanagari } from "../lib/format";

function Row({ post }) {
  const isArticle = post.type === "article";
  const text = isArticle ? post.title : post.content;
  return (
    <li>
      <Link
        to={`/writings/${post.slug}`}
        className="group grid gap-4 py-6 no-underline sm:grid-cols-[minmax(0,1fr)_10rem]"
      >
        <div className="min-w-0">
          <p className="text-sm text-mute">
            <span className="eyebrow mr-2">{isArticle ? "Article" : "Update"}</span>
            {formatDate(post.publishedAt)}
            {isArticle && ` · ${post.readingTimeMinutes || 1} min read`}
          </p>
          <p
            className={`mt-1 ${isArticle ? "font-serif text-xl font-semibold" : "line-clamp-3 text-base"} text-ink group-hover:text-navy ${hasDevanagari(text) ? "is-hindi" : ""}`}
          >
            {text || "Photo update"}
          </p>
          {isArticle && post.excerpt && <p className="mt-2 line-clamp-2 text-slate">{post.excerpt}</p>}
          {post.posting && <p className="mt-2 text-sm text-mute">{post.posting.place}</p>}
        </div>
        {(post.featuredImage || post.media?.images?.[0]) && (
          <Img
            image={post.featuredImage || post.media.images[0].image}
            alt=""
            ratio="4 / 3"
            className="hidden rounded-md sm:block"
            sizes="10rem"
            width={400}
          />
        )}
      </Link>
    </li>
  );
}

export default function Writings() {
  const [type, setType] = useState("all");
  const { pinned, items, cursor, loading, error, more, loadMore } = useFeed(type);
  const posts = pinned ? [pinned, ...items] : items;

  return (
    <>
      <Seo title="Blogs" description="All articles and updates." path="/writings" />
      <div className="mx-auto max-w-page px-4 pb-8 pt-10 sm:px-6 lg:pt-14">
        <p className="eyebrow">Blogs</p>
        <h1 className="mt-2 text-3xl sm:text-4xl">Articles and updates</h1>
      </div>
      <PageNav
        title="Blogs"
        icon={PenLine}
        label="Show"
        items={FILTERS.map(([id, label]) => ({ id, label }))}
        value={type}
        onSelect={setType}
      />
      <div className="mx-auto min-h-[calc(100svh-3.75rem)] max-w-page px-4 pb-10 pt-2 sm:px-6 lg:pb-14">
        <div className="max-w-3xl">
          {loading ? (
            <div className="mt-8 space-y-6" role="status" aria-label="Loading">
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} className="h-20" />
              ))}
            </div>
          ) : error && !posts.length ? (
            <div className="mt-8">
              <ErrorState error={error} />
            </div>
          ) : posts.length ? (
            <>
              <ul className="mt-6 divide-y divide-line border-y border-line">
                {posts.map((post) => (
                  <Row key={post._id} post={post} />
                ))}
              </ul>
              {cursor && (
                <div className="mt-8 text-center">
                  <Button variant="secondary" onClick={loadMore} disabled={more}>
                    {more ? "Loading…" : "Load more"}
                  </Button>
                </div>
              )}
            </>
          ) : (
            <div className="mt-8">
              <EmptyState title="Nothing published yet." />
            </div>
          )}
        </div>
      </div>
    </>
  );
}
