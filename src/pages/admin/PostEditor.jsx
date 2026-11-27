import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, ExternalLink } from "lucide-react";
import Button from "../../components/ui/Button";
import {
  Card,
  PageHeader,
  Select,
  TextArea,
  TextInput,
  Toggle,
  Badge,
  fieldError,
  useFeedback,
  MoveButtons,
  move,
} from "../../components/admin/ui";
import { ImageField, MultiUpload } from "../../components/admin/Uploads";
import { ErrorState, PageSkeleton, Skeleton } from "../../components/ui/States";
import useUnsavedChanges from "../../components/admin/useUnsavedChanges";
import { posts as api, postings as postingsApi } from "../../services/admin";
import { imageUrl } from "../../lib/media";

const RichEditor = lazy(() => import("../../components/admin/RichEditor"));

const blank = (type) => ({
  type,
  title: "",
  excerpt: "",
  content: "",
  featuredImage: null,
  media: { images: [], video: null, link: null },
  posting: "",
  status: "draft",
  featured: false,
  isPinned: false,
  allowComments: true,
  allowReactions: true,
  seo: { metaTitle: "", metaDescription: "", ogImage: "" },
});

const fromApi = (post) => ({
  ...blank(post.type || "article"),
  ...post,
  posting: post.posting?._id || post.posting || "",
  media: {
    images: post.media?.images || [],
    video: post.media?.video || null,
    link: post.media?.link || null,
  },
  seo: { metaTitle: "", metaDescription: "", ogImage: "", ...post.seo },
});

const toApi = (form, status) => ({
  type: form.type,
  title: form.title,
  excerpt: form.excerpt,
  content: form.content,
  featuredImage: form.featuredImage,
  media: {
    images: form.media.images,
    video: form.media.video?.url ? { url: form.media.video.url, title: form.media.video.title || "" } : null,
    link: form.media.link?.url ? form.media.link : null,
  },
  posting: form.posting || null,
  status,
  featured: form.featured,
  isPinned: form.isPinned,
  allowComments: form.allowComments,
  allowReactions: form.allowReactions,
  seo: form.seo,
});

export default function PostEditor() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useFeedback();
  const [form, setForm] = useState(null);
  const [saved, setSaved] = useState("");
  const [errors, setErrors] = useState([]);
  const [busy, setBusy] = useState(false);
  const [loadError, setLoadError] = useState(null);
  const [postingOptions, setPostingOptions] = useState([]);

  useEffect(() => {
    postingsApi
      .list()
      .then(setPostingOptions)
      .catch(() => setPostingOptions([]));
    const initial = id
      ? api.get(id).then(fromApi)
      : Promise.resolve(blank(params.get("type") === "article" ? "article" : "update"));
    initial
      .then((value) => {
        setForm(value);
        setSaved(JSON.stringify(value));
      })
      .catch(setLoadError);
  }, [id, params]);

  const dirty = useMemo(() => form && JSON.stringify(form) !== saved, [form, saved]);
  useUnsavedChanges(Boolean(dirty) && !busy);

  if (loadError) return <ErrorState error={loadError} />;
  if (!form) return <PageSkeleton />;

  const isUpdate = form.type === "update";
  const set = (patch) => setForm((f) => ({ ...f, ...patch }));
  const setMedia = (patch) => setForm((f) => ({ ...f, media: { ...f.media, ...patch } }));
  const err = (field) => fieldError(errors, field);

  const save = async (status) => {
    setBusy(true);
    setErrors([]);
    try {
      const body = toApi(form, status);
      const result = id ? await api.update(id, body) : await api.create(body);
      const next = fromApi(result);
      setForm(next);
      setSaved(JSON.stringify(next));
      toast(status === "published" ? "Published. It is now on the site." : "Saved as a draft.");
      if (!id) navigate(`/admin/posts/${result._id}`, { replace: true });
    } catch (error) {
      setErrors(error.fields);
      toast(error.fields?.[0]?.message || error.message, "error");
    } finally {
      setBusy(false);
    }
  };

  const published = form.status === "published";
  const textLength = form.content.length;

  return (
    <>
      <PageHeader
        back={
          <Link
            to="/admin/posts"
            className="mb-2 inline-flex min-h-11 items-center gap-1 text-sm text-slate no-underline hover:text-ink"
          >
            <ArrowLeft size={15} aria-hidden="true" /> All posts
          </Link>
        }
        title={id ? (isUpdate ? "Edit update" : "Edit article") : isUpdate ? "New update" : "New article"}
        description={
          isUpdate
            ? "A short post for the home feed: a few lines, photos, a video or a link."
            : "A long-form piece with its own page."
        }
        actions={
          <>
            {id && form.slug && (
              <Button
                variant="ghost"
                href={`/writings/${form.slug}${published ? "" : "?preview=1"}`}
                target="_blank"
                rel="noopener"
              >
                <ExternalLink size={15} aria-hidden="true" /> {published ? "View" : "Preview"}
              </Button>
            )}
            <Badge tone={form.status}>{published ? "Published" : "Draft"}</Badge>
          </>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-6">
          {isUpdate ? (
            <Card>
              <TextArea
                label="What would you like to share?"
                rows={6}
                value={form.content}
                onChange={(content) => set({ content })}
                error={err("content")}
                hint={`${textLength} / 3000 characters. Web addresses become links automatically.`}
                maxLength={3000}
              />
              <div className="mt-6">
                <p className="text-sm font-semibold">
                  Photos <span className="font-normal text-mute">(up to 4)</span>
                </p>
                {form.media.images.length > 0 && (
                  <ul className="mt-3 space-y-3">
                    {form.media.images.map((item, i) => (
                      <li
                        key={item.image.public_id}
                        className="grid gap-3 rounded-md border border-line p-3 sm:grid-cols-[6rem_minmax(0,1fr)_auto]"
                      >
                        <img
                          src={imageUrl(item.image, 200)}
                          alt=""
                          className="aspect-[4/3] w-24 rounded-sm object-cover"
                        />
                        <div className="grid gap-2">
                          <TextInput
                            label="Alt text"
                            hint="Describe the photo for people who cannot see it."
                            value={item.alt}
                            onChange={(alt) =>
                              setMedia({
                                images: form.media.images.map((x, j) => (j === i ? { ...x, alt } : x)),
                              })
                            }
                          />
                          <TextInput
                            label="Caption"
                            value={item.caption}
                            onChange={(caption) =>
                              setMedia({
                                images: form.media.images.map((x, j) => (j === i ? { ...x, caption } : x)),
                              })
                            }
                          />
                        </div>
                        <MoveButtons
                          index={i}
                          count={form.media.images.length}
                          label="photo"
                          onMove={(a, b) => setMedia({ images: move(form.media.images, a, b) })}
                          onRemove={(x) => setMedia({ images: form.media.images.filter((_, j) => j !== x) })}
                        />
                      </li>
                    ))}
                  </ul>
                )}
                {form.media.images.length < 4 && (
                  <div className="mt-3">
                    <MultiUpload
                      folder="posts"
                      max={4 - form.media.images.length}
                      onDone={(items) =>
                        setMedia({
                          images: [
                            ...form.media.images,
                            ...items.map(({ asset, alt, caption }) => ({ image: asset, alt, caption })),
                          ].slice(0, 4),
                        })
                      }
                    />
                  </div>
                )}
              </div>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <TextInput
                  label="Video link"
                  placeholder="https://www.youtube.com/watch?v=…"
                  hint="YouTube or Vimeo only."
                  value={form.media.video?.url}
                  onChange={(url) => setMedia({ video: url ? { ...form.media.video, url } : null })}
                  error={err("media.video.url")}
                />
                <TextInput
                  label="Video title (optional)"
                  value={form.media.video?.title}
                  onChange={(title) => setMedia({ video: { ...form.media.video, title } })}
                />
              </div>
            </Card>
          ) : (
            <Card>
              <TextInput
                label="Title"
                required
                value={form.title}
                onChange={(title) => set({ title })}
                error={err("title")}
              />
              <div className="mt-5">
                <p className="mb-1.5 text-sm font-semibold">Article text</p>
                <Suspense fallback={<Skeleton className="h-64" />}>
                  <RichEditor
                    label="Article text"
                    value={form.content}
                    onChange={(content) => set({ content })}
                  />
                </Suspense>
                {err("content") && <p className="mt-1.5 text-sm text-danger">{err("content")}</p>}
              </div>
              <TextArea
                className="mt-5"
                label="Short summary"
                hint="Shown in the feed and in search results. Leave empty to use the first lines of the article."
                rows={3}
                value={form.excerpt}
                onChange={(excerpt) => set({ excerpt })}
                maxLength={500}
              />
              <div className="mt-5">
                <ImageField
                  label="Cover image"
                  hint="Optional. Shown at the top of the article and in the feed."
                  value={form.featuredImage}
                  onChange={(featuredImage) => set({ featuredImage })}
                  folder="posts"
                />
              </div>
            </Card>
          )}

          {isUpdate && (
            <Card title="Link card" description="Optional. Shows a preview box for a web page.">
              <div className="grid gap-4 sm:grid-cols-2">
                <TextInput
                  label="Web address"
                  placeholder="https://…"
                  value={form.media.link?.url}
                  onChange={(url) =>
                    setMedia({
                      link: url
                        ? { title: "", description: "", siteName: "", image: null, ...form.media.link, url }
                        : null,
                    })
                  }
                  error={err("media.link.url")}
                />
                <TextInput
                  label="Title"
                  value={form.media.link?.title}
                  onChange={(title) => setMedia({ link: { ...form.media.link, title } })}
                  error={err("media.link.title")}
                />
                <TextInput
                  label="Site name"
                  placeholder="e.g. The Hindu"
                  value={form.media.link?.siteName}
                  onChange={(siteName) => setMedia({ link: { ...form.media.link, siteName } })}
                />
                <TextInput
                  label="Short description"
                  value={form.media.link?.description}
                  onChange={(description) => setMedia({ link: { ...form.media.link, description } })}
                />
              </div>
              {form.media.link?.url && (
                <div className="mt-4">
                  <ImageField
                    label="Preview image (optional)"
                    ratio="1 / 1"
                    value={form.media.link?.image}
                    onChange={(image) => setMedia({ link: { ...form.media.link, image } })}
                    folder="posts"
                  />
                </div>
              )}
            </Card>
          )}
        </div>

        <div className="space-y-6">
          <Card title="Publish">
            <div className="flex flex-col gap-2">
              <Button onClick={() => save("published")} disabled={busy}>
                {busy ? "Saving…" : published ? "Save changes" : "Publish"}
              </Button>
              <Button variant="secondary" onClick={() => save("draft")} disabled={busy}>
                {published ? "Unpublish and save as draft" : "Save draft"}
              </Button>
            </div>
            {dirty && <p className="mt-3 text-sm text-brass-ink">You have unsaved changes.</p>}
          </Card>
          <Card title="Options">
            <div className="space-y-5">
              <Select
                label="Posting"
                hint="Tag this post to a posting. It will also appear on that posting's page."
                value={form.posting}
                onChange={(posting) => set({ posting })}
                options={[
                  ["", "No posting"],
                  ...postingOptions.map((p) => [p._id, `${p.place} · ${p.designation}`]),
                ]}
              />
              <Toggle
                label="Pin to the top of the feed"
                hint="Only one post can be pinned."
                checked={form.isPinned}
                onChange={(isPinned) => set({ isPinned })}
              />
              {!isUpdate && (
                <Toggle
                  label="Show in the home sidebar"
                  checked={form.featured}
                  onChange={(featured) => set({ featured })}
                />
              )}
              <Toggle
                label="Allow comments"
                checked={form.allowComments}
                onChange={(allowComments) => set({ allowComments })}
              />
              <Toggle
                label="Allow reactions"
                checked={form.allowReactions}
                onChange={(allowReactions) => set({ allowReactions })}
              />
            </div>
          </Card>
          {!isUpdate && (
            <Card
              title="Search and sharing"
              description="Optional. Leave empty to use the title and summary."
            >
              <div className="space-y-4">
                <TextInput
                  label="Search title"
                  value={form.seo.metaTitle}
                  onChange={(metaTitle) => set({ seo: { ...form.seo, metaTitle } })}
                  maxLength={120}
                />
                <TextArea
                  label="Search description"
                  rows={3}
                  value={form.seo.metaDescription}
                  onChange={(metaDescription) => set({ seo: { ...form.seo, metaDescription } })}
                  maxLength={300}
                />
              </div>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
