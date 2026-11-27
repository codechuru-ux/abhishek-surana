import { useState } from "react";
import { Link } from "react-router-dom";
import { PageHeader, Select, useFeedback, Card } from "../../components/admin/ui";
import { EmptyState, ErrorState, Skeleton } from "../../components/ui/States";
import { MultiUpload } from "../../components/admin/Uploads";
import Button from "../../components/ui/Button";
import useFetch from "../../lib/useFetch";
import { gallery, postings } from "../../services/admin";
import { imageUrl } from "../../lib/media";

export default function GalleryAdmin() {
  const [posting, setPosting] = useState("");
  const { toast, confirm } = useFeedback();
  const options = useFetch(postings.list, []);
  const photos = useFetch(() => gallery.list(posting ? { posting } : {}), [posting]);

  const remove = async (item) => {
    if (
      !(await confirm({
        title: "Delete this photo?",
        body: "It will be removed from the gallery and its posting page.",
        confirmLabel: "Delete",
        danger: true,
      }))
    )
      return;
    try {
      await gallery.remove(item._id);
      toast("Photo deleted.");
      photos.reload();
    } catch (error) {
      toast(error.message, "error");
    }
  };

  const add = async (items) => {
    await gallery.bulk({
      posting,
      items: items.map(({ asset, alt, caption }) => ({ image: asset, alt, caption })),
    });
    toast(`${items.length} photo${items.length === 1 ? "" : "s"} added.`);
    photos.reload();
  };

  return (
    <>
      <PageHeader
        title="Photos"
        description="Every photo belongs to a posting. To edit captions, albums or order, open the posting's Photos tab."
      />
      <Select
        className="mb-6 max-w-sm"
        label="Posting"
        value={posting}
        onChange={setPosting}
        options={[["", "All postings"], ...(options.data || []).map((p) => [p._id, p.place])]}
      />

      {posting ? (
        <Card title="Add photos to this posting" className="mb-6">
          <MultiUpload folder="gallery" onDone={add} />
        </Card>
      ) : (
        <p className="mb-6 text-sm text-slate">Choose a posting above to add photos.</p>
      )}

      {photos.loading ? (
        <Skeleton className="h-64" />
      ) : photos.error ? (
        <ErrorState error={photos.error} onRetry={photos.reload} />
      ) : !photos.data.length ? (
        <EmptyState title="No photos yet" />
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {photos.data.map((item) => (
            <li key={item._id} className="overflow-hidden rounded-md border border-line bg-surface">
              <img
                src={imageUrl(item.image, 400)}
                alt={item.alt}
                className="aspect-[4/3] w-full object-cover"
                loading="lazy"
              />
              <div className="space-y-1 p-3 text-sm">
                <p className="truncate">
                  {item.caption || item.alt || <span className="text-mute">No caption</span>}
                </p>
                {item.posting && (
                  <Link
                    to={`/admin/postings/${item.posting._id}?tab=photos`}
                    className="block text-xs text-navy"
                  >
                    {item.posting.place}
                  </Link>
                )}
                <Button size="sm" variant="danger" onClick={() => remove(item)}>
                  Delete
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
