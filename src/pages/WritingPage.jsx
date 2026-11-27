import { useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import { Clock } from "lucide-react";
import Seo, { SITE_URL } from "../components/ui/Seo";
import Img from "../components/ui/Img";
import RichText from "../components/ui/RichText";
import Lightbox from "../components/ui/Lightbox";
import VideoPlayer from "../components/ui/VideoPlayer";
import PreviewBanner from "../components/ui/PreviewBanner";
import { ErrorState, PageSkeleton } from "../components/ui/States";
import PhotoGrid from "../components/feed/PhotoGrid";
import LinkCard from "../components/feed/LinkCard";
import PostText from "../components/feed/PostText";
import ReactionBar from "../components/feed/ReactionBar";
import Comments from "../components/feed/Comments";
import { Avatar, PostingTag } from "../components/feed/FeedItem";
import Breadcrumb from "../components/posting/Breadcrumb";
import { useSite } from "../components/layout/SiteContext";
import NotFound from "./NotFound";
import useFetch from "../lib/useFetch";
import { getPost, isPreview } from "../services/public";
import { formatDate, hasDevanagari } from "../lib/format";
import { imageUrl } from "../lib/media";

function ArticleGallery({ images }) {
  const [index, setIndex] = useState(-1);
  const items = images.map((image) => ({ image }));
  return (
    <>
      <ul className="grid grid-cols-2 gap-3">
        {items.map((item, i) => (
          <li key={item.image.public_id}>
            <button
              type="button"
              className="block w-full overflow-hidden rounded-md"
              onClick={() => setIndex(i)}
              aria-label={`Open photo ${i + 1}`}
            >
              <Img image={item.image} alt="" ratio="4 / 3" width={800} sizes="50vw" />
            </button>
          </li>
        ))}
      </ul>
      <Lightbox items={items} index={index} onClose={() => setIndex(-1)} onIndex={setIndex} />
    </>
  );
}

export default function WritingPage() {
  const { slug } = useParams();
  const { search } = useLocation();
  const preview = isPreview(search);
  const site = useSite();
  const { data: post, loading, error, reload } = useFetch(() => getPost(slug, preview), [slug, preview]);

  if (loading) return <PageSkeleton />;
  if (error?.status === 404) return <NotFound />;
  if (error)
    return (
      <div className="mx-auto max-w-page px-4 py-16">
        <ErrorState error={error} onRetry={reload} />
      </div>
    );

  const isArticle = post.type !== "update";
  const name = site?.settings?.displayName || post.author;
  const title = isArticle ? post.title : `Update, ${formatDate(post.publishedAt)}`;
  const description = post.seo?.metaDescription || post.excerpt;

  return (
    <>
      {preview && <PreviewBanner status={post.status} />}
      <Seo
        title={post.seo?.metaTitle || title}
        description={description}
        image={post.seo?.ogImage || post.featuredImage || post.media?.images?.[0]?.image}
        path={`/writings/${post.slug}`}
        type="article"
        noindex={preview}
        jsonLd={
          isArticle && {
            "@context": "https://schema.org",
            "@type": "Article",
            headline: post.title,
            description,
            datePublished: post.publishedAt,
            dateModified: post.updatedAt,
            image: post.featuredImage ? imageUrl(post.featuredImage, 1200) : undefined,
            author: {
              "@type": "Person",
              name: site?.settings?.officerName || "Abhishek Surana",
              url: `${SITE_URL}/about`,
            },
            mainEntityOfPage: `${SITE_URL}/writings/${post.slug}`,
          }
        }
      />
      <article
        className="mx-auto max-w-read px-4 py-6 sm:px-0 lg:py-10"
        lang={
          hasDevanagari(post.title || post.content) && !/[a-z]{4}/i.test(post.title || "") ? "hi" : undefined
        }
      >
        <Breadcrumb
          items={[{ label: "Blogs", to: "/writings" }, { label: isArticle ? "Article" : "Update" }]}
        />

        {isArticle ? (
          <>
            <header className="mt-4">
              <h1 className={`text-3xl sm:text-4xl ${hasDevanagari(post.title) ? "is-hindi" : ""}`}>
                {post.title}
              </h1>
              {post.excerpt && <p className="mt-4 text-lg text-slate">{post.excerpt}</p>}
              <div className="mt-6 flex flex-wrap items-center gap-3 border-y border-line py-4 text-sm text-slate">
                <Avatar size={36} />
                <span className="font-semibold text-ink">{name}</span>
                <span aria-hidden="true">·</span>
                <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
                <span className="inline-flex items-center gap-1">
                  <Clock size={14} aria-hidden="true" />
                  {post.readingTimeMinutes || 1} min read
                </span>
                {post.posting && <PostingTag posting={post.posting} />}
              </div>
            </header>
            {post.featuredImage && (
              <Img
                image={post.featuredImage}
                alt=""
                ratio="16 / 9"
                className="mt-8 rounded-lg sm:-mx-8"
                eager
                sizes="(min-width: 768px) 46rem, 100vw"
                width={1400}
              />
            )}
            <RichText html={post.content} className="mt-8" />
            {post.gallery?.length > 0 && (
              <div className="mt-10">
                <ArticleGallery images={post.gallery} />
              </div>
            )}
          </>
        ) : (
          <div className="mt-4 rounded-lg border border-line bg-surface p-5">
            <div className="flex items-center gap-3 text-sm">
              <Avatar />
              <div>
                <p className="font-semibold">{name}</p>
                <time dateTime={post.publishedAt} className="text-mute">
                  {formatDate(post.publishedAt)}
                </time>
              </div>
            </div>
            <h1 className="sr-only">{title}</h1>
            <div className="mt-4 space-y-4">
              <PostText text={post.content} className="text-lg" />
              <PhotoGrid images={post.media?.images || []} />
              {post.media?.video && <VideoPlayer video={post.media.video} />}
              <LinkCard link={post.media?.link} />
              {post.posting && <PostingTag posting={post.posting} />}
            </div>
          </div>
        )}

        <div className="mt-6 border-y border-line py-1">
          <ReactionBar post={post} />
        </div>
        {!preview && (
          <div className="mt-12">
            <Comments post={post} />
          </div>
        )}
      </article>
    </>
  );
}
