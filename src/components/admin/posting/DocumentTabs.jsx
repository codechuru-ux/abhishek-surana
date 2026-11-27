import { lazy, Suspense, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Card, Select, TextArea, TextInput, Toggle, fieldError, MoveButtons, move } from "../ui";
import { ImageField, MultiUpload } from "../Uploads";
import ListEditor from "../ListEditor";
import Button from "../../ui/Button";
import { Skeleton } from "../../ui/States";
import { SECTIONS, orderedKeys } from "../../../lib/sections";
import { formatBytes } from "../../../lib/format";

const RichEditor = lazy(() => import("../RichEditor"));

const Rich = ({ label, value, onChange, hint }) => (
  <div>
    <p className="mb-1.5 text-sm font-semibold">{label}</p>
    {hint && <p className="mb-2 text-sm text-mute">{hint}</p>}
    <Suspense fallback={<Skeleton className="h-48" />}>
      <RichEditor label={label} value={value} onChange={onChange} minHeight="12rem" />
    </Suspense>
  </div>
);

export function BasicsTab({ form, set, errors }) {
  const err = (f) => fieldError(errors, f);
  return (
    <div className="space-y-6">
      <Card title="About this posting">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput
            label="Place"
            required
            hint="e.g. Churu, Jaipur"
            value={form.place}
            onChange={(place) => set({ place })}
            error={err("place")}
          />
          <TextInput
            label="Designation"
            required
            hint="e.g. District Collector & District Magistrate"
            value={form.designation}
            onChange={(designation) => set({ designation })}
            error={err("designation")}
          />
          <TextInput
            label="Department (optional)"
            value={form.department}
            onChange={(department) => set({ department })}
          />
          <div />
          <TextInput
            label="Start date"
            type="date"
            value={form.startDate}
            onChange={(startDate) => set({ startDate })}
            error={err("startDate")}
          />
          <TextInput
            label="End date"
            type="date"
            disabled={form.isCurrent}
            hint={form.isCurrent ? "Not needed for the current posting." : "Leave empty if not known."}
            value={form.endDate}
            onChange={(endDate) => set({ endDate })}
            error={err("endDate")}
          />
        </div>
        <div className="mt-5">
          <Toggle
            label="This is the current posting"
            hint="Only one posting can be current. Marking this one switches the others off."
            checked={form.isCurrent}
            onChange={(isCurrent) => set({ isCurrent, endDate: isCurrent ? "" : form.endDate })}
          />
        </div>
      </Card>
      <Card title="Summary and cover">
        <TextArea
          label="Short summary"
          hint="Two or three sentences shown on the postings page and at the top of this page."
          rows={3}
          maxLength={600}
          value={form.summary}
          onChange={(summary) => set({ summary })}
          error={err("summary")}
        />
        <div className="mt-5">
          <ImageField
            label="Cover image"
            hint="A wide photo that represents this posting."
            ratio="4 / 3"
            value={form.coverImage}
            onChange={(coverImage) => set({ coverImage })}
            folder="postings"
          />
        </div>
        <TextInput
          className="mt-4"
          label="Photo credit (optional)"
          value={form.coverCredit}
          onChange={(coverCredit) => set({ coverCredit })}
        />
      </Card>
      <Card title="Overview" description="The main story of this posting. Shown as the first section.">
        <Rich label="Overview" value={form.overview} onChange={(overview) => set({ overview })} />
      </Card>
    </div>
  );
}

export function HighlightsTab({ form, set }) {
  return (
    <Card
      title="Highlights"
      description="Key facts shown as large numbers near the top, e.g. “Villages covered: 250”. Use only figures you can verify."
    >
      <ListEditor
        items={form.highlights}
        onChange={(highlights) => set({ highlights })}
        max={12}
        itemLabel="Highlight"
        addLabel="Add highlight"
        blank={{ label: "", value: "" }}
        emptyTitle="No highlights yet"
        emptyHint="This row is hidden on the site until you add one."
        render={(item, update) => (
          <div className="grid gap-3 sm:grid-cols-[10rem_minmax(0,1fr)]">
            <TextInput
              label="Value"
              value={item.value}
              onChange={(value) => update({ value })}
              maxLength={40}
            />
            <TextInput
              label="Label"
              value={item.label}
              onChange={(label) => update({ label })}
              maxLength={60}
            />
          </div>
        )}
      />
    </Card>
  );
}

const KINDS = [
  ["role", "Role"],
  ["responsibility", "Responsibility"],
  ["timeline", "Timeline entry"],
  ["reflection", "Reflection"],
];

export function WorkTab({ form, set }) {
  return (
    <Card
      title="Work and experience"
      description="The role, responsibilities, a timeline of key moments and personal reflections."
    >
      <ListEditor
        items={form.workEntries}
        onChange={(workEntries) => set({ workEntries })}
        max={60}
        itemLabel="Entry"
        addLabel="Add entry"
        blank={{ kind: "timeline", title: "", period: "", body: "" }}
        emptyTitle="No entries yet"
        emptyHint="The Work section stays hidden until you add something."
        render={(item, update) => (
          <div className="grid gap-3 sm:grid-cols-2">
            <Select label="Type" value={item.kind} onChange={(kind) => update({ kind })} options={KINDS} />
            <TextInput
              label="Period (optional)"
              placeholder="e.g. 2024 or Mar 2024"
              value={item.period}
              onChange={(period) => update({ period })}
            />
            <TextInput
              className="sm:col-span-2"
              label="Title"
              value={item.title}
              onChange={(title) => update({ title })}
            />
            <TextArea
              className="sm:col-span-2"
              label="Details"
              rows={3}
              value={item.body}
              onChange={(body) => update({ body })}
            />
          </div>
        )}
      />
    </Card>
  );
}

export function VideosTab({ form, set, errors }) {
  const update = (videos) => set({ videos });
  return (
    <div className="space-y-6">
      <Card
        title="Videos"
        description="YouTube or Vimeo links, or uploaded files. Videos load only when a visitor presses play."
      >
        <ListEditor
          items={form.videos}
          onChange={update}
          max={40}
          itemLabel="Video"
          addLabel="Add a YouTube or Vimeo video"
          blank={{ source: "youtube", title: "", description: "", youtubeId: "", vimeoId: "" }}
          emptyTitle="No videos yet"
          emptyHint="Paste a link, or upload a file below."
          render={(item, change, i) => (
            <div className="grid gap-3 sm:grid-cols-2">
              {item.source === "upload" ? (
                <p className="text-sm text-slate sm:col-span-2">
                  Uploaded video file{item.video?.bytes ? ` · ${formatBytes(item.video.bytes)}` : ""}
                </p>
              ) : (
                <>
                  <Select
                    label="Where is it?"
                    value={item.source}
                    onChange={(source) => change({ source })}
                    options={[
                      ["youtube", "YouTube"],
                      ["vimeo", "Vimeo"],
                    ]}
                  />
                  <TextInput
                    label="Video link"
                    placeholder="https://…"
                    value={item.source === "vimeo" ? item.vimeoId : item.youtubeId}
                    onChange={(v) => change(item.source === "vimeo" ? { vimeoId: v } : { youtubeId: v })}
                    error={fieldError(
                      errors,
                      `videos.${i}.${item.source === "vimeo" ? "vimeoId" : "youtubeId"}`
                    )}
                  />
                </>
              )}
              <TextInput
                label="Title"
                value={item.title}
                onChange={(title) => change({ title })}
                error={fieldError(errors, `videos.${i}.title`)}
              />
              <TextInput
                label="Description (optional)"
                value={item.description}
                onChange={(description) => change({ description })}
              />
            </div>
          )}
        />
      </Card>
      <Card
        title="Upload a video file"
        description="For short clips. Large files take time; keep the page open until the upload finishes."
      >
        <MultiUpload
          folder="postings"
          resourceType="video"
          max={5}
          buttonLabel="Choose video files"
          onDone={(items) =>
            update([
              ...form.videos,
              ...items.map(({ asset, duration, name }) => ({
                source: "upload",
                title: name.replace(/\.[^.]+$/, ""),
                description: "",
                video: asset,
                duration,
              })),
            ])
          }
        />
      </Card>
    </div>
  );
}

export function LinksTab({ form, set, errors }) {
  return (
    <Card title="Media and links" description="News coverage and other external pages about this posting.">
      <ListEditor
        items={form.links}
        onChange={(links) => set({ links })}
        itemLabel="Link"
        addLabel="Add link"
        blank={{ kind: "news", title: "", url: "", source: "", date: "", description: "" }}
        emptyTitle="No links yet"
        emptyHint="This section stays hidden until you add one."
        render={(item, update, i) => (
          <div className="grid gap-3 sm:grid-cols-2">
            <TextInput
              className="sm:col-span-2"
              label="Web address"
              placeholder="https://…"
              value={item.url}
              onChange={(url) => update({ url })}
              error={fieldError(errors, `links.${i}.url`)}
            />
            <TextInput
              className="sm:col-span-2"
              label="Headline or title"
              value={item.title}
              onChange={(title) => update({ title })}
              error={fieldError(errors, `links.${i}.title`)}
            />
            <TextInput
              label="Source"
              placeholder="e.g. Dainik Bhaskar"
              value={item.source}
              onChange={(source) => update({ source })}
            />
            <TextInput label="Date" type="date" value={item.date} onChange={(date) => update({ date })} />
            <Select
              label="Type"
              value={item.kind}
              onChange={(kind) => update({ kind })}
              options={[
                ["news", "News coverage"],
                ["link", "Other link"],
              ]}
            />
            <TextInput
              label="Short note (optional)"
              value={item.description}
              onChange={(description) => update({ description })}
            />
          </div>
        )}
      />
    </Card>
  );
}

export function DocumentsTab({ form, set }) {
  return (
    <div className="space-y-6">
      <Card title="Documents" description="Reports and PDFs that visitors can open or download.">
        <ListEditor
          items={form.documents}
          onChange={(documents) => set({ documents })}
          itemLabel="Document"
          addLabel={null}
          max={form.documents.length}
          emptyTitle="No documents yet"
          emptyHint="Upload PDF files below."
          render={(item, update) => (
            <div className="grid gap-3 sm:grid-cols-2">
              <TextInput
                className="sm:col-span-2"
                label="Title"
                value={item.title}
                onChange={(title) => update({ title })}
              />
              <TextInput
                label="Date (optional)"
                type="date"
                value={item.date}
                onChange={(date) => update({ date })}
              />
              <TextInput
                label="Short description (optional)"
                value={item.description}
                onChange={(description) => update({ description })}
              />
              <a
                href={item.file.secure_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-navy"
              >
                Open file ({formatBytes(item.file.bytes)})
              </a>
            </div>
          )}
        />
      </Card>
      <Card title="Upload PDFs">
        <MultiUpload
          folder="documents"
          resourceType="raw"
          max={10}
          buttonLabel="Choose PDF files"
          onDone={(items) =>
            set({
              documents: [
                ...form.documents,
                ...items.map(({ asset, name }) => ({
                  title: name.replace(/\.pdf$/i, ""),
                  description: "",
                  date: "",
                  file: asset,
                })),
              ],
            })
          }
        />
      </Card>
    </div>
  );
}

const SECTION_TYPES = [
  ["richtext", "Text", { body: "" }],
  ["imageText", "Image and text", { body: "", image: null, imagePosition: "left", caption: "" }],
  ["quote", "Quote or callout", { quote: "", attribution: "" }],
  ["embed", "Video embed", { video: { url: "", title: "" }, caption: "" }],
  ["cards", "Cards", { intro: "", items: [] }],
];

const newKey = () => `s${Math.random().toString(36).slice(2, 10)}`;

function CardsEditor({ data, change }) {
  return (
    <div className="space-y-4">
      <TextArea
        label="Introduction (optional)"
        rows={2}
        value={data.intro}
        onChange={(intro) => change({ intro })}
      />
      <ListEditor
        items={data.items || []}
        onChange={(items) => change({ items })}
        max={60}
        itemLabel="Card"
        addLabel="Add card"
        blank={{ title: "", subtitle: "", body: "", meta: "", image: null, people: [] }}
        emptyTitle="No cards yet"
        emptyHint="Cards suit lists of programmes, projects or startups."
        render={(card, update) => (
          <div className="grid gap-3 sm:grid-cols-2">
            <TextInput label="Title" value={card.title} onChange={(title) => update({ title })} />
            <TextInput label="Subtitle" value={card.subtitle} onChange={(subtitle) => update({ subtitle })} />
            <TextInput
              label="Small label (optional)"
              placeholder="e.g. AgriTech"
              value={card.meta}
              onChange={(meta) => update({ meta })}
            />
            <div />
            <TextArea
              className="sm:col-span-2"
              label="Text"
              rows={3}
              value={card.body}
              onChange={(body) => update({ body })}
            />
            <div className="sm:col-span-2">
              <ImageField
                label="Image"
                value={card.image}
                onChange={(image) => update({ image })}
                folder="postings"
                ratio="3 / 2"
              />
            </div>
            {card.people?.length > 0 && (
              <p className="text-sm text-slate sm:col-span-2">
                People: {card.people.map((p) => p.name).join(", ")}
              </p>
            )}
          </div>
        )}
      />
    </div>
  );
}

function SectionData({ section, change, errors, index }) {
  const d = section.data;
  const err = (f) => fieldError(errors, `customSections.${index}.data.${f}`);
  switch (section.type) {
    case "richtext":
      return <Rich label="Text" value={d.body} onChange={(body) => change({ body })} />;
    case "imageText":
      return (
        <div className="space-y-4">
          <ImageField
            label="Image"
            value={d.image}
            onChange={(image) => change({ image })}
            folder="postings"
            ratio="4 / 3"
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <Select
              label="Image position"
              value={d.imagePosition}
              onChange={(imagePosition) => change({ imagePosition })}
              options={[
                ["left", "Image on the left"],
                ["right", "Image on the right"],
              ]}
            />
            <TextInput
              label="Caption (optional)"
              value={d.caption}
              onChange={(caption) => change({ caption })}
            />
          </div>
          <Rich label="Text" value={d.body} onChange={(body) => change({ body })} />
          {err("image") && <p className="text-sm text-danger">Add an image.</p>}
        </div>
      );
    case "quote":
      return (
        <div className="grid gap-3">
          <TextArea
            label="Quote"
            rows={3}
            value={d.quote}
            onChange={(quote) => change({ quote })}
            error={err("quote")}
          />
          <TextInput
            label="Attribution (optional)"
            value={d.attribution}
            onChange={(attribution) => change({ attribution })}
          />
        </div>
      );
    case "embed":
      return (
        <div className="grid gap-3 sm:grid-cols-2">
          <TextInput
            label="YouTube or Vimeo link"
            value={d.video?.url}
            onChange={(url) => change({ video: { ...d.video, url } })}
            error={err("video.url")}
          />
          <TextInput
            label="Caption (optional)"
            value={d.caption}
            onChange={(caption) => change({ caption })}
          />
        </div>
      );
    case "cards":
      return <CardsEditor data={d} change={change} />;
    default:
      return null;
  }
}

export function CustomTab({ form, set, errors }) {
  const [type, setType] = useState("richtext");
  const add = () => {
    const [, , data] = SECTION_TYPES.find(([t]) => t === type);
    set({
      customSections: [
        ...form.customSections,
        { key: newKey(), type, title: "", data: structuredClone(data) },
      ],
    });
  };
  const update = (index, patch) =>
    set({ customSections: form.customSections.map((s, i) => (i === index ? { ...s, ...patch } : s)) });

  return (
    <div className="space-y-6">
      {form.customSections.map((section, index) => (
        <Card
          key={section.key}
          title={`${SECTION_TYPES.find(([t]) => t === section.type)?.[1]} section`}
          actions={
            <MoveButtons
              index={index}
              count={form.customSections.length}
              label="section"
              onMove={(a, b) => set({ customSections: move(form.customSections, a, b) })}
              onRemove={(i) => set({ customSections: form.customSections.filter((_, x) => x !== i) })}
            />
          }
        >
          <TextInput
            className="mb-4"
            label="Section heading"
            hint="Shown above the section and in the page menu."
            value={section.title}
            onChange={(title) => update(index, { title })}
          />
          <SectionData
            section={section}
            index={index}
            errors={errors}
            change={(patch) => update(index, { data: { ...section.data, ...patch } })}
          />
        </Card>
      ))}
      <Card
        title="Add a custom section"
        description="For anything that does not fit the standard sections. Change the order in “Layout and order”."
      >
        <div className="flex flex-wrap items-end gap-3">
          <Select
            label="Type"
            value={type}
            onChange={setType}
            options={SECTION_TYPES.map(([t, l]) => [t, l])}
          />
          <Button variant="secondary" onClick={add}>
            Add section
          </Button>
        </div>
      </Card>
    </div>
  );
}

export function LayoutTab({ form, set }) {
  const keys = orderedKeys(form);
  const hidden = new Set(form.hiddenSections);
  const custom = new Map(form.customSections.map((s) => [`custom:${s.key}`, s]));
  const label = (key) => SECTIONS[key] || custom.get(key)?.title || "Custom section (no heading)";

  return (
    <Card
      title="Layout and order"
      description="Choose the order of sections on the posting page. Sections without content are always hidden from visitors; you can also hide a section on purpose."
    >
      <ol className="divide-y divide-line rounded-md border border-line">
        {keys.map((key, index) => (
          <li key={key} className="flex items-center justify-between gap-3 px-3 py-2">
            <span className={`text-sm font-semibold ${hidden.has(key) ? "text-mute line-through" : ""}`}>
              {label(key)}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() =>
                  set({
                    hiddenSections: hidden.has(key)
                      ? form.hiddenSections.filter((k) => k !== key)
                      : [...form.hiddenSections, key],
                  })
                }
                aria-label={hidden.has(key) ? `Show ${label(key)}` : `Hide ${label(key)}`}
                className="flex size-10 items-center justify-center rounded-md text-slate hover:bg-sunk"
              >
                {hidden.has(key) ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
              <MoveButtons
                index={index}
                count={keys.length}
                label={label(key)}
                onMove={(a, b) => set({ sectionOrder: move(keys, a, b) })}
              />
            </div>
          </li>
        ))}
      </ol>
    </Card>
  );
}

export function SeoTab({ form, set, errors }) {
  return (
    <Card
      title="Search and sharing"
      description="Optional. Leave empty to use the place, designation and summary."
    >
      <div className="space-y-4">
        <TextInput
          label="Web address ending"
          hint={`The page lives at /postings/${form.slug || "…"}. Changing it breaks links people have already shared.`}
          value={form.slug}
          onChange={(slug) => set({ slug: slug.toLowerCase() })}
          error={fieldError(errors, "slug")}
        />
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
        <TextInput
          label="Timeline order (advanced)"
          type="number"
          hint="Postings are shown newest first. Use this only to break ties between postings with the same dates."
          value={form.order}
          onChange={(order) => set({ order: Number(order) || 0 })}
        />
      </div>
    </Card>
  );
}
