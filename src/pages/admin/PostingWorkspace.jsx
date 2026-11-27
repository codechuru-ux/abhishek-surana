import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, ExternalLink } from "lucide-react";
import Button from "../../components/ui/Button";
import { Badge, PageHeader, useFeedback } from "../../components/admin/ui";
import { ErrorState, PageSkeleton } from "../../components/ui/States";
import useUnsavedChanges from "../../components/admin/useUnsavedChanges";
import {
  BasicsTab,
  HighlightsTab,
  WorkTab,
  VideosTab,
  LinksTab,
  DocumentsTab,
  CustomTab,
  LayoutTab,
  SeoTab,
} from "../../components/admin/posting/DocumentTabs";
import { InitiativesTab, PhotosTab, TestimonialsTab } from "../../components/admin/posting/CollectionTabs";
import { postings as api } from "../../services/admin";

const TABS = [
  ["basics", "Basics", BasicsTab],
  ["highlights", "Highlights", HighlightsTab],
  ["work", "Work", WorkTab],
  ["initiatives", "Initiatives", InitiativesTab, true],
  ["photos", "Photos", PhotosTab, true],
  ["videos", "Videos", VideosTab],
  ["links", "Links", LinksTab],
  ["documents", "Documents", DocumentsTab],
  ["testimonials", "Testimonials", TestimonialsTab, true],
  ["custom", "Custom sections", CustomTab],
  ["layout", "Layout and order", LayoutTab],
  ["seo", "SEO", SeoTab],
];

const BLANK = {
  place: "",
  slug: "",
  designation: "",
  department: "",
  startDate: "",
  endDate: "",
  isCurrent: false,
  summary: "",
  overview: "",
  coverImage: null,
  coverCredit: "",
  highlights: [],
  workEntries: [],
  videos: [],
  links: [],
  documents: [],
  customSections: [],
  sectionOrder: [],
  hiddenSections: [],
  status: "draft",
  order: 0,
  seo: { metaTitle: "", metaDescription: "", ogImage: "" },
};

const day = (value) => (value ? String(value).slice(0, 10) : "");

const fromApi = (p) => ({
  ...BLANK,
  ...Object.fromEntries(Object.keys(BLANK).map((k) => [k, p[k] ?? BLANK[k]])),
  startDate: day(p.startDate),
  endDate: day(p.endDate),
  links: (p.links || []).map((l) => ({ ...l, date: day(l.date) })),
  documents: (p.documents || []).map((d) => ({ ...d, date: day(d.date) })),
  seo: { ...BLANK.seo, ...p.seo },
});

const toApi = (form) => {
  const body = { ...form };
  if (!body.slug) delete body.slug;
  body.videos = form.videos.map((v) => ({ ...v, youtubeId: v.youtubeId || "", vimeoId: v.vimeoId || "" }));
  return body;
};

export default function PostingWorkspace() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const { toast } = useFeedback();
  const [form, setForm] = useState(null);
  const [saved, setSaved] = useState("");
  const [errors, setErrors] = useState([]);
  const [busy, setBusy] = useState(false);
  const [loadError, setLoadError] = useState(null);
  const tab = params.get("tab") || "basics";

  useEffect(() => {
    (id ? api.get(id).then(fromApi) : Promise.resolve(BLANK))
      .then((value) => {
        setForm(value);
        setSaved(JSON.stringify(value));
      })
      .catch(setLoadError);
  }, [id]);

  const dirty = useMemo(() => form && JSON.stringify(form) !== saved, [form, saved]);
  useUnsavedChanges(Boolean(dirty) && !busy);

  if (loadError) return <ErrorState error={loadError} />;
  if (!form) return <PageSkeleton />;

  const save = async (status = form.status) => {
    setBusy(true);
    setErrors([]);
    try {
      const result = id
        ? await api.update(id, toApi({ ...form, status }))
        : await api.create(toApi({ ...form, status }));
      const next = fromApi(result);
      setForm(next);
      setSaved(JSON.stringify(next));
      toast(status === "published" ? "Saved. The posting page is public." : "Saved as a draft.");
      if (result.switchedOffCurrent?.length) {
        toast(
          `${result.switchedOffCurrent.join(", ")} is no longer marked as current. Add its end date.`,
          "success"
        );
      }
      if (!id) navigate(`/admin/postings/${result._id}?tab=${tab}`, { replace: true });
    } catch (error) {
      setErrors(error.fields);
      toast(
        error.fields?.[0] ? `${error.fields[0].field}: ${error.fields[0].message}` : error.message,
        "error"
      );
    } finally {
      setBusy(false);
    }
  };

  const Active = (TABS.find(([key]) => key === tab) || TABS[0])[2];
  const isCollection = (TABS.find(([key]) => key === tab) || TABS[0])[3];
  const published = form.status === "published";

  return (
    <>
      <PageHeader
        back={
          <Link
            to="/admin/postings"
            className="mb-2 inline-flex min-h-11 items-center gap-1 text-sm text-slate no-underline hover:text-ink"
          >
            <ArrowLeft size={15} aria-hidden="true" /> All postings
          </Link>
        }
        title={form.place || "New posting"}
        description={form.designation}
        actions={
          <>
            <Badge tone={form.status}>{published ? "Published" : "Draft"}</Badge>
            {id && (
              <Button
                variant="ghost"
                href={`/postings/${form.slug}?preview=1`}
                target="_blank"
                rel="noopener"
              >
                <ExternalLink size={15} aria-hidden="true" /> Preview
              </Button>
            )}
          </>
        }
      />

      <div className="sticky top-14 z-20 -mx-4 mb-6 border-b border-line bg-paper px-4 sm:-mx-6 sm:px-6 lg:top-0 lg:-mx-10 lg:px-10">
        <div
          role="tablist"
          aria-label="Posting sections"
          className="flex gap-1 overflow-x-auto [scrollbar-width:thin]"
        >
          {TABS.map(([key, label, , collection]) => (
            <button
              key={key}
              role="tab"
              type="button"
              aria-selected={tab === key}
              disabled={collection && !id}
              title={collection && !id ? "Save the posting first" : undefined}
              onClick={() => setParams({ tab: key }, { replace: true })}
              className={`min-h-12 shrink-0 border-b-2 px-3 text-sm font-semibold disabled:opacity-40 ${tab === key ? "border-navy text-navy" : "border-transparent text-slate hover:text-ink"}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div role="tabpanel" aria-label={tab} className="pb-28">
        <Active
          form={form}
          set={(patch) => setForm((f) => ({ ...f, ...patch }))}
          errors={errors}
          postingId={id}
        />
      </div>

      {!isCollection && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 px-4 py-3 backdrop-blur-sm lg:left-60">
          <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-end gap-2">
            {dirty && <span className="mr-auto text-sm text-brass-ink">Unsaved changes</span>}
            <Button variant="secondary" onClick={() => save("draft")} disabled={busy}>
              {published ? "Unpublish" : "Save draft"}
            </Button>
            <Button onClick={() => save("published")} disabled={busy}>
              {busy ? "Saving…" : published ? "Save changes" : "Save and publish"}
            </Button>
          </div>
        </div>
      )}
    </>
  );
}
