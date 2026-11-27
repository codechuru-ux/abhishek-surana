import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ExternalLink } from "lucide-react";
import Button from "../../components/ui/Button";
import {
  Card,
  PageHeader,
  Select,
  TextArea,
  TextInput,
  Toggle,
  fieldError,
  useFeedback,
  MoveButtons,
  move,
} from "../../components/admin/ui";
import { ImageField, MultiUpload } from "../../components/admin/Uploads";
import ListEditor from "../../components/admin/ListEditor";
import { ErrorState, PageSkeleton, Skeleton } from "../../components/ui/States";
import useUnsavedChanges from "../../components/admin/useUnsavedChanges";
import { initiatives as api, postings } from "../../services/admin";
import { imageUrl } from "../../lib/media";

const RichEditor = lazy(() => import("../../components/admin/RichEditor"));

const FIELDS = [
  "title",
  "summary",
  "content",
  "category",
  "status",
  "year",
  "location",
  "coverImage",
  "gallery",
  "metrics",
  "published",
  "problem",
  "solution",
  "implementation",
  "impact",
];
const BLANK = {
  title: "",
  summary: "",
  content: "",
  category: "",
  status: "ongoing",
  year: "",
  location: "",
  coverImage: null,
  gallery: [],
  metrics: [],
  published: false,
};

export default function InitiativeEditor() {
  const { postingId, id } = useParams();
  const isNew = id === "new";
  const navigate = useNavigate();
  const { toast } = useFeedback();
  const [form, setForm] = useState(null);
  const [saved, setSaved] = useState("");
  const [posting, setPosting] = useState(null);
  const [errors, setErrors] = useState([]);
  const [busy, setBusy] = useState(false);
  const [loadError, setLoadError] = useState(null);

  useEffect(() => {
    postings.get(postingId).then(setPosting).catch(setLoadError);
    (isNew
      ? Promise.resolve(BLANK)
      : api.get(id).then((doc) => ({
          ...BLANK,
          ...Object.fromEntries(FIELDS.map((f) => [f, doc[f] ?? BLANK[f]])),
          slug: doc.slug,
        }))
    )
      .then((value) => {
        setForm(value);
        setSaved(JSON.stringify(value));
      })
      .catch(setLoadError);
  }, [id, isNew, postingId]);

  const dirty = useMemo(() => form && JSON.stringify(form) !== saved, [form, saved]);
  useUnsavedChanges(Boolean(dirty) && !busy);

  if (loadError) return <ErrorState error={loadError} />;
  if (!form || !posting) return <PageSkeleton />;

  const set = (patch) => setForm((f) => ({ ...f, ...patch }));
  const legacy = ["problem", "solution", "implementation", "impact"].filter((k) => form[k]);

  const save = async () => {
    setBusy(true);
    setErrors([]);
    try {
      const { slug, ...body } = form;
      const result = isNew
        ? await api.create({ ...body, posting: postingId })
        : await api.update(id, { ...body, posting: postingId });
      const next = { ...form, slug: result.slug || slug };
      setForm(next);
      setSaved(JSON.stringify(next));
      toast(form.published ? "Saved. The initiative page is public." : "Saved as a draft.");
      if (isNew) navigate(`/admin/postings/${postingId}/initiatives/${result._id}`, { replace: true });
    } catch (error) {
      setErrors(error.fields);
      toast(error.fields?.[0]?.message || error.message, "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader
        back={
          <Link
            to={`/admin/postings/${postingId}?tab=initiatives`}
            className="mb-2 inline-flex min-h-11 items-center gap-1 text-sm text-slate no-underline hover:text-ink"
          >
            <ArrowLeft size={15} aria-hidden="true" /> {posting.place}: initiatives
          </Link>
        }
        title={isNew ? "New initiative" : form.title || "Initiative"}
        actions={
          !isNew &&
          form.slug && (
            <Button
              variant="ghost"
              href={`/postings/${posting.slug}/initiatives/${form.slug}?preview=1`}
              target="_blank"
              rel="noopener"
            >
              <ExternalLink size={15} aria-hidden="true" /> Preview
            </Button>
          )
        }
      />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-6">
          <Card>
            <TextInput
              label="Title"
              required
              value={form.title}
              onChange={(title) => set({ title })}
              error={fieldError(errors, "title")}
            />
            <TextArea
              className="mt-4"
              label="Short summary"
              hint="Shown on the initiative card."
              rows={3}
              maxLength={600}
              value={form.summary}
              onChange={(summary) => set({ summary })}
            />
            <div className="mt-4">
              <p className="mb-1.5 text-sm font-semibold">Full story</p>
              <Suspense fallback={<Skeleton className="h-48" />}>
                <RichEditor
                  label="Full story"
                  value={form.content}
                  onChange={(content) => set({ content })}
                />
              </Suspense>
            </div>
            {legacy.map((key) => (
              <TextArea
                key={key}
                className="mt-4"
                label={`${key[0].toUpperCase()}${key.slice(1)} (from the old site)`}
                rows={4}
                value={form[key]}
                onChange={(v) => set({ [key]: v })}
              />
            ))}
          </Card>
          <Card title="Key figures" description="Optional numbers shown on the initiative page.">
            <ListEditor
              items={form.metrics}
              onChange={(metrics) => set({ metrics })}
              max={8}
              itemLabel="Figure"
              addLabel="Add figure"
              blank={{ label: "", value: "" }}
              emptyTitle="No figures"
              emptyHint="Add only figures you can verify."
              render={(item, update) => (
                <div className="grid gap-3 sm:grid-cols-[10rem_minmax(0,1fr)]">
                  <TextInput label="Value" value={item.value} onChange={(value) => update({ value })} />
                  <TextInput label="Label" value={item.label} onChange={(label) => update({ label })} />
                </div>
              )}
            />
          </Card>
          <Card title="Photos">
            {form.gallery.length > 0 && (
              <ul className="mb-4 grid gap-3 sm:grid-cols-2">
                {form.gallery.map((image, i) => (
                  <li
                    key={image.public_id}
                    className="flex items-center gap-3 rounded-md border border-line p-2"
                  >
                    <img
                      src={imageUrl(image, 200)}
                      alt=""
                      className="aspect-[4/3] w-24 rounded-sm object-cover"
                    />
                    <MoveButtons
                      index={i}
                      count={form.gallery.length}
                      label="photo"
                      onMove={(a, b) => set({ gallery: move(form.gallery, a, b) })}
                      onRemove={(x) => set({ gallery: form.gallery.filter((_, j) => j !== x) })}
                    />
                  </li>
                ))}
              </ul>
            )}
            <MultiUpload
              folder="initiatives"
              max={30}
              onDone={(items) => set({ gallery: [...form.gallery, ...items.map((i) => i.asset)] })}
            />
          </Card>
        </div>
        <div className="space-y-6">
          <Card title="Publish">
            <Toggle
              label="Published"
              hint="Visible on the posting page when the posting itself is published."
              checked={form.published}
              onChange={(published) => set({ published })}
            />
            <Button className="mt-4 w-full" onClick={save} disabled={busy}>
              {busy ? "Saving…" : "Save"}
            </Button>
            {dirty && <p className="mt-3 text-sm text-brass-ink">You have unsaved changes.</p>}
          </Card>
          <Card title="Details">
            <div className="space-y-4">
              <ImageField
                label="Cover image"
                value={form.coverImage}
                onChange={(coverImage) => set({ coverImage })}
                folder="initiatives"
                ratio="3 / 2"
              />
              <Select
                label="Status"
                value={form.status}
                onChange={(status) => set({ status })}
                options={[
                  ["ongoing", "Ongoing"],
                  ["completed", "Completed"],
                  ["upcoming", "Upcoming"],
                ]}
              />
              <TextInput
                label="Year"
                inputMode="numeric"
                maxLength={4}
                value={form.year}
                onChange={(year) => set({ year })}
                error={fieldError(errors, "year")}
              />
              <TextInput label="Category" value={form.category} onChange={(category) => set({ category })} />
              <TextInput label="Location" value={form.location} onChange={(location) => set({ location })} />
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
