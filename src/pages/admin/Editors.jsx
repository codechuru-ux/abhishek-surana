import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { MapPin } from "lucide-react";
import Button from "../../components/ui/Button";
import { ErrorState } from "../../components/ui/States";
import { PageHeader } from "../../components/admin/ui";
import { BackLink, ListSkeleton } from "../../components/admin/kit";
import ContentForm from "../../components/admin/ContentForm";
import useFetch from "../../lib/useFetch";
import { districts, initiatives, photos, posts } from "../../services/admin";
import { POST_TYPES, postType } from "./Blog";

/* ---------------- Field sets (module constants, so forms keep their state) ---------------- */

const POST_FIELDS = [
  { name: "title", label: "Title", type: "text", required: true, max: 200 },
  { name: "description", label: "Description", type: "textarea", required: true, max: 20000, rows: 12 },
];
const POST_ALL = [
  ...POST_FIELDS,
  {
    name: "link",
    label: "External link",
    type: "url",
    max: 2000,
    hint: "Optional. A full address, like https://example.com/report",
  },
];
const POST_IMAGE = { label: "Image", hint: "Optional. Shown with the post.", removable: true };

const POSTING_FIELDS = [
  { name: "name", label: "District Name", type: "text", required: true, max: 80 },
  {
    name: "isCurrent",
    label: "Set as Current",
    type: "switch",
    hint: "Only one posting can be current. Turning this on makes the current one an earlier posting.",
  },
  {
    name: "tagline",
    label: "Tagline",
    type: "text",
    max: 200,
    hint: "Shown under the district name on the district page",
  },
  {
    name: "designation",
    label: "Post / Designation",
    type: "text",
    required: true,
    max: 160,
    hint: "Shown under the tagline",
  },
  {
    name: "description",
    label: "Description",
    type: "textarea",
    required: true,
    max: 5000,
    rows: 8,
    hint: "Introduction shown on the district page",
  },
];
const POSTING_IMAGE = {
  label: "Hero Image",
  hint: "Optional. The large picture at the top of the district page.",
  removable: true,
};

const PHOTO_FIELDS = [
  {
    name: "title",
    label: "Title",
    type: "text",
    required: true,
    max: 160,
    hint: "Shown when a visitor hovers over the photo",
  },
  {
    name: "description",
    label: "Description",
    type: "textarea",
    required: true,
    max: 2000,
    rows: 5,
    hint: "Shown below the title when the photo is opened",
  },
];
const PHOTO_IMAGE = {
  label: "Image",
  required: true,
  hint: "The photograph shown in the district gallery and on the Gallery page.",
};

const INITIATIVE_FIELDS = [
  { name: "title", label: "Title", type: "text", required: true, max: 160 },
  {
    name: "tagline",
    label: "Tagline",
    type: "text",
    required: true,
    max: 240,
    hint: "Short line under the title on the card",
  },
  {
    name: "description",
    label: "Description",
    type: "textarea",
    required: true,
    max: 10000,
    rows: 10,
    hint: "Full description in the popup",
  },
];
const INITIATIVE_IMAGE = { label: "Image", required: true, hint: "Shown in the initiative's detailed popup" };

/* ---------------- Loading the item being edited ---------------- */

/* Loads the record for /:id/edit, or nothing for /new. */
function useRecord(service, id) {
  return useFetch(() => (id ? service.get(id) : Promise.resolve(null)), [id]);
}

function Gate({ state, back, backLabel, what, children }) {
  if (state.loading) return <ListSkeleton rows={3} />;
  if (state.error)
    return (
      <div className="space-y-4">
        {state.error.status === 404 ? (
          <ErrorState
            title={`This ${what} no longer exists.`}
            error={{ message: "It may have been deleted." }}
          />
        ) : (
          <ErrorState error={state.error} onRetry={state.reload} />
        )}
        <Button variant="secondary" to={back}>
          {backLabel}
        </Button>
      </div>
    );
  return children(state.data);
}

/* ---------------- My Blog ---------------- */

export function BlogForm() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const state = useRecord(posts, id);
  const fallbackType = postType(params.get("type"));
  const listOf = (type) => `/admin/blog${type === "article" ? "?type=article" : ""}`;

  return (
    <Gate
      state={state}
      back={listOf(fallbackType)}
      backLabel="Back to My Blog"
      what={POST_TYPES[fallbackType].toLowerCase()}
    >
      {(record) => {
        const type = record?.type || fallbackType;
        const name = POST_TYPES[type];
        return (
          <>
            <PageHeader
              back={<BackLink to={listOf(type)}>My Blog</BackLink>}
              title={record ? `Edit ${name.toLowerCase()}` : `New ${name.toLowerCase()}`}
            />
            <ContentForm
              key={record?.id || type}
              fields={POST_ALL}
              image={POST_IMAGE}
              record={record}
              submitLabel={record ? "Save changes" : "Publish"}
              savedMessage={record ? `${name} saved.` : `${name} published.`}
              save={({ fields, file, onUploadProgress }) =>
                record
                  ? posts.update(record.id, fields, file, { onUploadProgress })
                  : posts.create({ type, ...fields }, file, { onUploadProgress })
              }
              cancelTo={listOf(type)}
              done={() => navigate(listOf(type))}
            />
          </>
        );
      }}
    </Gate>
  );
}

/* ---------------- Postings ---------------- */

export function PostingForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const state = useRecord(districts, id);

  return (
    <Gate state={state} back="/admin/postings" backLabel="Back to Postings" what="posting">
      {(record) => (
        <>
          <PageHeader
            back={<BackLink to="/admin/postings">Postings</BackLink>}
            title={record ? `Edit ${record.name}` : "Add posting"}
            description={
              record ? undefined : "A district where Abhishek Surana served. Each posting gets its own page."
            }
          />
          <ContentForm
            key={record?.id || "new"}
            fields={POSTING_FIELDS}
            image={POSTING_IMAGE}
            record={record}
            submitLabel={record ? "Save changes" : "Add posting"}
            savedMessage={record ? "Posting saved." : "Posting added."}
            save={({ fields, file, onUploadProgress }) =>
              record
                ? districts.update(record.id, fields, file, { onUploadProgress })
                : districts.create(fields, file, { onUploadProgress })
            }
            cancelTo="/admin/postings"
            done={() => navigate("/admin/postings")}
          />
        </>
      )}
    </Gate>
  );
}

/* ---------------- Photos and initiatives (they belong to a district) ---------------- */

const KINDS = {
  photo: {
    service: photos,
    base: "/admin/photos",
    list: "Photos",
    fields: PHOTO_FIELDS,
    image: PHOTO_IMAGE,
    name: "Photo",
  },
  initiative: {
    service: initiatives,
    base: "/admin/initiatives",
    list: "Initiatives",
    fields: INITIATIVE_FIELDS,
    image: INITIATIVE_IMAGE,
    name: "Initiative",
  },
};

function DistrictNote({ label, name }) {
  return (
    <p className="mb-4 flex items-center gap-2 rounded-md border border-line bg-sunk px-4 py-3 text-sm text-slate">
      <MapPin size={16} aria-hidden="true" className="text-brass-ink" />
      {label}: <strong className="font-semibold text-ink">{name}</strong>
    </p>
  );
}

function DistrictItemForm({ kind }) {
  const config = KINDS[kind];
  const { id } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const districtId = params.get("district");
  const state = useRecord(config.service, id);
  // Creating needs the district from ?district=; check that it exists.
  const list = useFetch(() => (id ? Promise.resolve(null) : districts.list({ limit: 100 })), [id]);
  const noun = config.name.toLowerCase();
  const listOf = (district) => `${config.base}${district ? `?district=${district}` : ""}`;

  if (!id) {
    if (list.loading) return <ListSkeleton rows={3} />;
    if (list.error) return <ErrorState error={list.error} onRetry={list.reload} />;
    const district = list.data.items.find((d) => d.id === districtId);
    if (!district)
      return (
        <div className="space-y-4">
          <ErrorState
            title="Choose a district first."
            error={{
              message: `Every ${noun} belongs to a district. Pick one on the ${config.list} page, then add the ${noun}.`,
            }}
          />
          <Button variant="secondary" to={config.base}>
            Back to {config.list}
          </Button>
        </div>
      );
    return (
      <>
        <PageHeader
          back={<BackLink to={listOf(district.id)}>{config.list}</BackLink>}
          title={`Add ${noun}`}
        />
        <ContentForm
          before={<DistrictNote label="Adding to" name={district.name} />}
          fields={config.fields}
          image={config.image}
          record={null}
          submitLabel={`Add ${noun}`}
          savedMessage={`${config.name} added to ${district.name}.`}
          save={({ fields, file, onUploadProgress }) =>
            config.service.create({ district: district.id, ...fields }, file, { onUploadProgress })
          }
          cancelTo={listOf(district.id)}
          done={() => navigate(listOf(district.id))}
        />
      </>
    );
  }

  return (
    <Gate state={state} back={listOf(districtId)} backLabel={`Back to ${config.list}`} what={noun}>
      {(record) => (
        <>
          <PageHeader
            back={<BackLink to={listOf(record.districtId)}>{config.list}</BackLink>}
            title={`Edit ${noun}`}
          />
          <ContentForm
            key={record.id}
            before={record.district?.name && <DistrictNote label="District" name={record.district.name} />}
            fields={config.fields}
            image={config.image}
            record={record}
            submitLabel="Save changes"
            savedMessage={`${config.name} saved.`}
            save={({ fields, file, onUploadProgress }) =>
              config.service.update(record.id, fields, file, { onUploadProgress })
            }
            cancelTo={listOf(record.districtId)}
            done={() => navigate(listOf(record.districtId))}
          />
        </>
      )}
    </Gate>
  );
}

export const PhotoForm = () => <DistrictItemForm kind="photo" />;
export const InitiativeForm = () => <DistrictItemForm kind="initiative" />;
