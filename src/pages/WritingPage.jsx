import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import Seo, { SITE_URL } from "../components/ui/Seo";
import Img from "../components/ui/Img";
import { ErrorState, PageSkeleton } from "../components/ui/States";
import PostText from "../components/feed/PostText";
import ReactionBar from "../components/feed/ReactionBar";
import { Avatar, ExternalLink } from "../components/feed/FeedItem";
import NotFound from "./NotFound";
import useFetch from "../lib/useFetch";
import { countView, getPost } from "../services/public";
import { formatDate, hasDevanagari } from "../lib/format";
import { imageUrl } from "../lib/media";
import { PROFILE } from "../lib/siteProfile";

/*
 * One update or article (GET /posts/:slug). Once it is on screen the visit is
 * counted (POST /posts/:id/view, fire and forget; the server counts a visitor
 * once per post per 6 hours) and the shown views follow the server's answer.
 */
function Post({ post }) {
  const [views, setViews] = useState(post.views);

  useEffect(() => {
    let active = true;
    countView(post.id)
      .then((result) => active && typeof result?.views === "number" && setViews(result.views))
      .catch(() => {
        /* a missed view never affects the page */
      });
    return () => {
      active = false;
    };
  }, [post.id]);

  const isArticle = post.type === "article";
  const hindi = hasDevanagari(post.title);

  return (
    <>
      <Seo
        title={post.title}
        description={post.description}
        image={post.image}
        path={`/writings/${post.slug}`}
        type="article"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": isArticle ? "Article" : "SocialMediaPosting",
          headline: post.title,
          datePublished: post.createdAt,
          dateModified: post.updatedAt,
          image: post.image ? imageUrl(post.image, 1200) : undefined,
          author: { "@type": "Person", name: PROFILE.officerName, url: `${SITE_URL}/about` },
          mainEntityOfPage: `${SITE_URL}/writings/${post.slug}`,
        }}
      />
      <article className="mx-auto max-w-read px-4 py-6 sm:px-0 lg:py-10" lang={hindi && !/[a-z]{4}/i.test(post.title) ? "hi" : undefined}>
        <Link to={isArticle ? "/writings?type=article" : "/writings"} className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-slate no-underline hover:text-ink">
          <ArrowLeft size={15} aria-hidden="true" /> {isArticle ? "Articles" : "Updates"}
        </Link>
        <header className="mt-3">
          <p className="eyebrow">{isArticle ? "Article" : "Update"}</p>
          <h1 className={`mt-2 text-3xl sm:text-4xl ${hindi ? "is-hindi" : ""}`}>{post.title}</h1>
          <div className="mt-6 flex flex-wrap items-center gap-3 border-y border-line py-4 text-sm text-slate">
            <Avatar size={36} />
            <span className="font-semibold text-ink">{PROFILE.displayName}</span>
            <span aria-hidden="true">·</span>
            <time dateTime={post.createdAt}>{formatDate(post.createdAt)}</time>
          </div>
        </header>
        {post.image && (
          <Img
            image={post.image}
            alt=""
            ratio="16 / 9"
            className="mt-8 rounded-lg sm:-mx-8"
            eager
            sizes="(min-width: 768px) 46rem, 100vw"
            width={1400}
          />
        )}
        <PostText text={post.description} className="mt-8 text-lg leading-relaxed text-ink" />
        {post.link && (
          <div className="mt-8">
            <ExternalLink href={post.link} />
          </div>
        )}
        <div className="mt-8 border-y border-line py-1">
          <ReactionBar post={post} views={views} />
        </div>
      </article>
    </>
  );
}

export default function WritingPage() {
  const { slug } = useParams();
  const { data: post, loading, error, reload } = useFetch(() => getPost(slug), [slug]);

  if (loading) return <PageSkeleton />;
  if (error?.status === 404) return <NotFound />;
  if (error)
    return (
      <div className="mx-auto max-w-page px-4 py-16">
        <ErrorState error={error} onRetry={reload} />
      </div>
    );
  return <Post key={post.id} post={post} />;
}
