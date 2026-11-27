import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import Button from "../../components/ui/Button";
import {
  Card,
  PageHeader,
  TextArea,
  TextInput,
  Toggle,
  fieldError,
  useFeedback,
} from "../../components/admin/ui";
import { ImageField } from "../../components/admin/Uploads";
import ListEditor from "../../components/admin/ListEditor";
import { ErrorState, PageSkeleton, Skeleton } from "../../components/ui/States";
import useUnsavedChanges from "../../components/admin/useUnsavedChanges";
import { site } from "../../services/admin";

const RichEditor = lazy(() => import("../../components/admin/RichEditor"));

const FIELDS = [
  "officerName",
  "displayName",
  "designation",
  "location",
  "cadre",
  "batch",
  "portrait",
  "aboutPortrait",
  "shortBio",
  "aboutContent",
  "education",
  "awards",
  "socialLinks",
  "footerNote",
  "officialServicesLink",
  "defaultSeoImage",
  "commentsEnabled",
  "reactionsEnabled",
];
const SOCIAL = [
  ["twitter", "X (Twitter)"],
  ["linkedin", "LinkedIn"],
  ["instagram", "Instagram"],
  ["facebook", "Facebook"],
  ["youtube", "YouTube"],
  ["website", "Other website"],
];

const clean = (s) => ({
  ...Object.fromEntries(FIELDS.map((f) => [f, s[f] ?? ""])),
  education: (s.education || []).map(({ degree = "", institution = "", year = "" }) => ({
    degree,
    institution,
    year,
  })),
  awards: (s.awards || []).map(({ title = "", year = "", givenBy = "", note = "" }) => ({
    title,
    year,
    givenBy,
    note,
  })),
  socialLinks: Object.fromEntries(SOCIAL.map(([k]) => [k, s.socialLinks?.[k] || ""])),
  officialServicesLink: {
    label: s.officialServicesLink?.label || "",
    url: s.officialServicesLink?.url || "",
  },
  portrait: s.portrait || null,
  aboutPortrait: s.aboutPortrait || null,
  defaultSeoImage: s.defaultSeoImage || null,
  commentsEnabled: s.commentsEnabled !== false,
  reactionsEnabled: s.reactionsEnabled !== false,
});

export default function SettingsAdmin() {
  const { toast } = useFeedback();
  const [form, setForm] = useState(null);
  const [saved, setSaved] = useState("");
  const [errors, setErrors] = useState([]);
  const [busy, setBusy] = useState(false);
  const [loadError, setLoadError] = useState(null);

  useEffect(() => {
    site
      .get()
      .then((s) => {
        const value = clean(s);
        setForm(value);
        setSaved(JSON.stringify(value));
      })
      .catch(setLoadError);
  }, []);

  const dirty = useMemo(() => form && JSON.stringify(form) !== saved, [form, saved]);
  useUnsavedChanges(Boolean(dirty) && !busy);
  if (loadError) return <ErrorState error={loadError} />;
  if (!form) return <PageSkeleton />;

  const set = (patch) => setForm((f) => ({ ...f, ...patch }));
  const err = (f) => fieldError(errors, f);

  const save = async () => {
    setBusy(true);
    setErrors([]);
    try {
      const value = clean(await site.update(form));
      setForm(value);
      setSaved(JSON.stringify(value));
      toast("Settings saved.");
    } catch (error) {
      setErrors(error.fields);
      toast(error.fields?.[0]?.message || error.message, "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader title="Site settings" description="Your name, photo, About page, links and footer." />
      <div className="space-y-6 pb-24">
        <Card title="Identity" description="Shown in the header, the profile card and search results.">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextInput
              label="Full name"
              required
              value={form.officerName}
              onChange={(officerName) => set({ officerName })}
            />
            <TextInput
              label="Name as shown on the site"
              required
              hint="e.g. Abhishek Surana, IAS"
              value={form.displayName}
              onChange={(displayName) => set({ displayName })}
            />
            <TextInput
              label="Current designation"
              hint="Leave empty to use the current posting's designation."
              value={form.designation}
              onChange={(designation) => set({ designation })}
            />
            <TextInput
              label="Place (if no current posting is set)"
              value={form.location}
              onChange={(location) => set({ location })}
            />
            <TextInput
              label="Service and cadre"
              placeholder="e.g. IAS, Rajasthan cadre"
              value={form.cadre}
              onChange={(cadre) => set({ cadre })}
            />
            <TextInput label="Batch" value={form.batch} onChange={(batch) => set({ batch })} />
          </div>
          <TextArea
            className="mt-4"
            label="Short bio"
            hint="One or two sentences for the home page profile card."
            rows={3}
            maxLength={400}
            value={form.shortBio}
            onChange={(shortBio) => set({ shortBio })}
          />
          <div className="mt-5 grid gap-6 sm:grid-cols-2">
            <ImageField
              label="Profile photo"
              hint="Square, face centred."
              ratio="1 / 1"
              value={form.portrait}
              onChange={(portrait) => set({ portrait })}
              folder="site"
            />
            <ImageField
              label="About page photo (optional)"
              hint="Portrait orientation."
              ratio="4 / 5"
              value={form.aboutPortrait}
              onChange={(aboutPortrait) => set({ aboutPortrait })}
              folder="site"
            />
          </div>
        </Card>

        <Card title="About page">
          <Suspense fallback={<Skeleton className="h-48" />}>
            <RichEditor
              label="About text"
              value={form.aboutContent}
              onChange={(aboutContent) => set({ aboutContent })}
            />
          </Suspense>
          <div className="mt-6">
            <p className="mb-2 text-sm font-semibold">Education</p>
            <ListEditor
              items={form.education}
              onChange={(education) => set({ education })}
              max={12}
              itemLabel="Entry"
              addLabel="Add education"
              blank={{ degree: "", institution: "", year: "" }}
              emptyTitle="No education listed"
              emptyHint="This part of the About page stays hidden until you add one."
              render={(item, update) => (
                <div className="grid gap-3 sm:grid-cols-3">
                  <TextInput
                    label="Degree or level"
                    value={item.degree}
                    onChange={(degree) => update({ degree })}
                  />
                  <TextInput
                    label="Institution"
                    value={item.institution}
                    onChange={(institution) => update({ institution })}
                  />
                  <TextInput label="Years" value={item.year} onChange={(year) => update({ year })} />
                </div>
              )}
            />
          </div>
          <div className="mt-6">
            <p className="mb-2 text-sm font-semibold">Awards and honours</p>
            <ListEditor
              items={form.awards}
              onChange={(awards) => set({ awards })}
              max={20}
              itemLabel="Award"
              addLabel="Add award"
              blank={{ title: "", year: "", givenBy: "", note: "" }}
              emptyTitle="No awards listed"
              emptyHint="Until you add one, the About page shows the two published awards (National Voters' Day 2022, Statistics Day)."
              render={(item, update) => (
                <div className="grid gap-3 sm:grid-cols-2">
                  <TextInput label="Award name" value={item.title} onChange={(title) => update({ title })} />
                  <TextInput label="Year" value={item.year} onChange={(year) => update({ year })} />
                  <TextInput
                    label="Given by"
                    value={item.givenBy}
                    onChange={(givenBy) => update({ givenBy })}
                  />
                  <TextInput
                    label="For (short note)"
                    value={item.note}
                    onChange={(note) => update({ note })}
                  />
                </div>
              )}
            />
          </div>
        </Card>

        <Card
          title="Social links"
          description="Full addresses starting with https://. Empty ones are hidden."
        >
          <div className="grid gap-4 sm:grid-cols-2">
            {SOCIAL.map(([key, label]) => (
              <TextInput
                key={key}
                label={label}
                type="url"
                placeholder="https://"
                value={form.socialLinks[key]}
                onChange={(v) => set({ socialLinks: { ...form.socialLinks, [key]: v } })}
                error={err(`socialLinks.${key}`)}
              />
            ))}
          </div>
        </Card>

        <Card
          title="Footer"
          description="The footer must say that this is a personal website and not an official government portal."
        >
          <TextArea
            label="Footer note"
            required
            rows={2}
            value={form.footerNote}
            onChange={(footerNote) => set({ footerNote })}
            error={err("footerNote")}
          />
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <TextInput
              label="Official services link text"
              value={form.officialServicesLink.label}
              onChange={(label) => set({ officialServicesLink: { ...form.officialServicesLink, label } })}
            />
            <TextInput
              label="Official services link address"
              type="url"
              placeholder="https://"
              hint="The official district website, for citizens looking for government services."
              value={form.officialServicesLink.url}
              onChange={(url) => set({ officialServicesLink: { ...form.officialServicesLink, url } })}
              error={err("officialServicesLink.url")}
            />
          </div>
        </Card>

        <Card
          title="Comments and reactions"
          description="Turn them off everywhere at once. Each post also has its own switches."
        >
          <div className="space-y-4">
            <Toggle
              label="Allow comments"
              checked={form.commentsEnabled}
              onChange={(commentsEnabled) => set({ commentsEnabled })}
            />
            <Toggle
              label="Allow reactions"
              checked={form.reactionsEnabled}
              onChange={(reactionsEnabled) => set({ reactionsEnabled })}
            />
          </div>
        </Card>

        <Card
          title="Sharing image"
          description="Used when a page has no image of its own, e.g. when a link is shared on WhatsApp."
        >
          <ImageField
            label="Default sharing image"
            hint="1200 × 630 pixels works best."
            ratio="1200 / 630"
            value={form.defaultSeoImage}
            onChange={(defaultSeoImage) => set({ defaultSeoImage })}
            folder="site"
          />
        </Card>
      </div>
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 px-4 py-3 backdrop-blur-sm lg:left-60">
        <div className="mx-auto flex max-w-5xl items-center justify-end gap-3">
          {dirty && <span className="mr-auto text-sm text-brass-ink">Unsaved changes</span>}
          <Button onClick={save} disabled={busy}>
            {busy ? "Saving…" : "Save settings"}
          </Button>
        </div>
      </div>
    </>
  );
}
