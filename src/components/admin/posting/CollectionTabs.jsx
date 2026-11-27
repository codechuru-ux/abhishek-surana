import { useState } from "react";
import { Link } from "react-router-dom";
import { Plus } from "lucide-react";
import Button from "../../ui/Button";
import { EmptyState, ErrorState, Skeleton } from "../../ui/States";
import { Badge, Card, Select, TextArea, TextInput, MoveButtons, move, useFeedback } from "../ui";
import { ImageField, MultiUpload } from "../Uploads";
import useFetch from "../../../lib/useFetch";
import { imageUrl } from "../../../lib/media";
import { initiatives, gallery, testimonials } from "../../../services/admin";

/* Loads a posting's items and keeps a local copy for reordering. */
function useItems(api, postingId) {
  const { data, loading, error, reload } = useFetch(() => api.list({ posting: postingId }), [postingId]);
  // Local copy only after a reorder or edit; otherwise the loaded list.
  const [local, setLocal] = useState(null);
  const items = local?.source === data ? local.items : data || [];
  const setItems = (update) =>
    setLocal({ source: data, items: typeof update === "function" ? update(items) : update });
  return { items, setItems, loading, error, reload };
}

function useActions(api, { items, setItems, reload }) {
  const { toast, confirm } = useFeedback();
  return {
    reorder: async (from, to) => {
      const next = move(items, from, to);
      setItems(next);
      try {
        await api.reorder(next.map((i) => i._id));
      } catch (error) {
        toast(error.message, "error");
        reload();
      }
    },
    remove: async (item, what) => {
      if (
        !(await confirm({
          title: `Delete this ${what}?`,
          body: "This cannot be undone.",
          confirmLabel: "Delete",
          danger: true,
        }))
      )
        return;
      try {
        await api.remove(item._id);
        toast(`The ${what} was deleted.`);
        reload();
      } catch (error) {
        toast(error.message, "error");
      }
    },
    save: async (item, body, message = "Saved.") => {
      try {
        await api.update(item._id, body);
        toast(message);
        reload();
      } catch (error) {
        toast(error.fields?.[0]?.message || error.message, "error");
      }
    },
  };
}

export function InitiativesTab({ postingId }) {
  const state = useItems(initiatives, postingId);
  const actions = useActions(initiatives, state);
  if (state.loading) return <Skeleton className="h-48" />;
  if (state.error) return <ErrorState error={state.error} onRetry={state.reload} />;

  return (
    <Card
      title="Initiatives"
      description="Each initiative has its own page, linked from this posting."
      actions={
        <Button to={`/admin/postings/${postingId}/initiatives/new`}>
          <Plus size={16} aria-hidden="true" /> New initiative
        </Button>
      }
    >
      {!state.items.length ? (
        <EmptyState title="No initiatives yet">
          The Initiatives section stays hidden until you add and publish one.
        </EmptyState>
      ) : (
        <ul className="divide-y divide-line rounded-md border border-line">
          {state.items.map((item, index) => (
            <li key={item._id} className="flex flex-wrap items-center gap-3 p-3">
              {item.coverImage ? (
                <img
                  src={imageUrl(item.coverImage, 160)}
                  alt=""
                  className="h-12 w-16 rounded-sm object-cover"
                />
              ) : (
                <span className="h-12 w-16 rounded-sm bg-sunk" />
              )}
              <Link
                to={`/admin/postings/${postingId}/initiatives/${item._id}`}
                className="min-w-0 flex-1 no-underline"
              >
                <p className="truncate font-semibold hover:text-navy">{item.title}</p>
                <Badge tone={item.published ? "published" : "draft"}>
                  {item.published ? "Published" : "Draft"}
                </Badge>
              </Link>
              <Button
                size="sm"
                variant="secondary"
                onClick={() =>
                  actions.save(
                    item,
                    { ...item, posting: postingId, published: !item.published },
                    item.published ? "Moved to drafts." : "Published."
                  )
                }
              >
                {item.published ? "Unpublish" : "Publish"}
              </Button>
              <MoveButtons
                index={index}
                count={state.items.length}
                label="initiative"
                onMove={actions.reorder}
                onRemove={() => actions.remove(item, "initiative")}
              />
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

export function PhotosTab({ postingId }) {
  const state = useItems(gallery, postingId);
  const actions = useActions(gallery, state);
  const { toast } = useFeedback();
  const [album, setAlbum] = useState("");
  const albums = [...new Set(state.items.map((i) => i.album).filter(Boolean))];

  const addPhotos = async (uploaded) => {
    await gallery.bulk({
      posting: postingId,
      album,
      items: uploaded.map(({ asset, alt, caption }) => ({ image: asset, alt, caption })),
    });
    toast(`${uploaded.length} photo${uploaded.length === 1 ? "" : "s"} added.`);
    state.reload();
  };

  const patchLocal = (id, patch) =>
    state.setItems((items) => items.map((i) => (i._id === id ? { ...i, ...patch } : i)));

  return (
    <div className="space-y-6">
      <Card
        title="Add photos"
        description="Choose several photos at once. They also appear in the site-wide Gallery."
      >
        <TextInput
          className="mb-4 max-w-sm"
          label="Album (optional)"
          hint={
            albums.length
              ? `Existing: ${albums.join(", ")}`
              : "Group photos under a heading, e.g. “Water conservation drive”."
          }
          value={album}
          onChange={setAlbum}
          list="albums"
        />
        <datalist id="albums">
          {albums.map((a) => (
            <option key={a} value={a} />
          ))}
        </datalist>
        <MultiUpload folder="gallery" onDone={addPhotos} />
      </Card>
      <Card
        title={`Photos (${state.items.length})`}
        description="Edit the text under each photo, then press Save for that photo."
      >
        {state.loading ? (
          <Skeleton className="h-48" />
        ) : !state.items.length ? (
          <EmptyState title="No photos yet">The Photos section stays hidden until you add some.</EmptyState>
        ) : (
          <ul className="space-y-3">
            {state.items.map((item, index) => (
              <li
                key={item._id}
                className="grid gap-3 rounded-md border border-line p-3 md:grid-cols-[8rem_minmax(0,1fr)_auto]"
              >
                <img
                  src={imageUrl(item.image, 300)}
                  alt=""
                  className="aspect-[4/3] w-32 rounded-sm object-cover"
                />
                <div className="grid gap-2 sm:grid-cols-3">
                  <TextInput
                    label="Alt text"
                    value={item.alt}
                    onChange={(alt) => patchLocal(item._id, { alt })}
                  />
                  <TextInput
                    label="Caption"
                    value={item.caption}
                    onChange={(caption) => patchLocal(item._id, { caption })}
                  />
                  <TextInput
                    label="Album"
                    value={item.album}
                    onChange={(value) => patchLocal(item._id, { album: value })}
                    list="albums"
                  />
                  <div className="sm:col-span-3">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() =>
                        actions.save(item, { alt: item.alt, caption: item.caption, album: item.album })
                      }
                    >
                      Save photo details
                    </Button>
                  </div>
                </div>
                <MoveButtons
                  index={index}
                  count={state.items.length}
                  label="photo"
                  onMove={actions.reorder}
                  onRemove={() => actions.remove(item, "photo")}
                />
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

const BLANK_TESTIMONIAL = { name: "", role: "", quote: "", photo: null, status: "draft" };

function TestimonialForm({ initial, onSubmit, submitLabel }) {
  const [form, setForm] = useState(initial);
  const [busy, setBusy] = useState(false);
  const set = (patch) => setForm((f) => ({ ...f, ...patch }));
  return (
    <form
      className="grid gap-3 sm:grid-cols-2"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        const ok = await onSubmit(form);
        setBusy(false);
        if (ok && !initial._id) setForm(BLANK_TESTIMONIAL);
      }}
    >
      <TextInput label="Name" required value={form.name} onChange={(name) => set({ name })} />
      <TextInput
        label="Role or relation"
        placeholder="e.g. Teacher, Government School"
        value={form.role}
        onChange={(role) => set({ role })}
      />
      <TextArea
        className="sm:col-span-2"
        label="Their words"
        required
        rows={3}
        value={form.quote}
        onChange={(quote) => set({ quote })}
        hint="Use only words the person actually said or wrote, with their permission."
      />
      <ImageField
        label="Photo (optional)"
        ratio="1 / 1"
        value={form.photo}
        onChange={(photo) => set({ photo })}
        folder="testimonials"
      />
      <div className="flex flex-col justify-end gap-3">
        <Select
          label="Status"
          value={form.status}
          onChange={(status) => set({ status })}
          options={[
            ["draft", "Draft (hidden)"],
            ["published", "Published"],
          ]}
        />
        <Button type="submit" disabled={busy}>
          {busy ? "Saving…" : submitLabel}
        </Button>
      </div>
    </form>
  );
}

export function TestimonialsTab({ postingId }) {
  const state = useItems(testimonials, postingId);
  const actions = useActions(testimonials, state);
  const { toast } = useFeedback();

  const create = async (form) => {
    try {
      await testimonials.create({ ...form, posting: postingId });
      toast("Testimonial added.");
      state.reload();
      return true;
    } catch (error) {
      toast(error.fields?.[0]?.message || error.message, "error");
      return false;
    }
  };

  return (
    <div className="space-y-6">
      {state.items.map((item, index) => (
        <Card
          key={item._id}
          title={item.name}
          actions={
            <MoveButtons
              index={index}
              count={state.items.length}
              label="testimonial"
              onMove={actions.reorder}
              onRemove={() => actions.remove(item, "testimonial")}
            />
          }
        >
          <TestimonialForm
            initial={item}
            submitLabel="Save"
            onSubmit={async (form) => {
              await actions.save(item, {
                posting: postingId,
                name: form.name,
                role: form.role,
                quote: form.quote,
                photo: form.photo,
                status: form.status,
              });
              return true;
            }}
          />
        </Card>
      ))}
      <Card
        title="Add a testimonial"
        description="Words from people who worked with you or were part of the work in this posting."
      >
        <TestimonialForm initial={BLANK_TESTIMONIAL} submitLabel="Add testimonial" onSubmit={create} />
      </Card>
    </div>
  );
}
