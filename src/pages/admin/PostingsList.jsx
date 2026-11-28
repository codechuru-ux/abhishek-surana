import { ExternalLink, ImagePlus, MapPinned, Pencil, Trash2 } from "lucide-react";
import Img from "../../components/ui/Img";
import Button from "../../components/ui/Button";
import { EmptyState, ErrorState } from "../../components/ui/States";
import { Badge, PageHeader, useFeedback } from "../../components/admin/ui";
import { CreateButton, ListSkeleton, Pagination, SearchBox } from "../../components/admin/kit";
import useAdminList from "../../components/admin/useAdminList";
import { districts } from "../../services/admin";
import { useParam } from "./Blog";

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

function PostingCard({ posting, onDelete }) {
  const counts = posting.counts || { photos: 0, initiatives: 0 };
  return (
    <li className="flex flex-col overflow-hidden rounded-lg border border-line bg-surface">
      {posting.heroImage ? (
        <Img image={posting.heroImage} alt="" ratio="16 / 9" width={640} sizes="(min-width: 1024px) 33vw, 100vw" />
      ) : (
        <span aria-hidden="true" className="flex aspect-video items-center justify-center bg-sunk text-mute">
          <ImagePlus size={24} />
        </span>
      )}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="font-serif text-lg font-semibold">{posting.name}</h2>
          <Badge tone={posting.isCurrent ? "current" : "muted"}>{posting.tenure}</Badge>
        </div>
        <p className="text-xs font-semibold uppercase tracking-wider text-mute">{posting.state}</p>
        <p className="mt-2 text-sm font-semibold text-slate">{posting.designation}</p>
        {posting.tagline && <p className="mt-1 line-clamp-2 text-sm text-slate">{posting.tagline}</p>}
        <p className="mt-3 text-sm text-mute">
          {plural(counts.photos, "photo", "photos")} · {plural(counts.initiatives, "initiative", "initiatives")}
        </p>
        <div className="mt-auto flex flex-wrap gap-2 pt-4">
          <Button variant="secondary" size="sm" to={`/admin/postings/${posting.id}/edit`} aria-label={`Edit ${posting.name}`}>
            <Pencil size={15} aria-hidden="true" /> Edit
          </Button>
          <Button
            variant="ghost"
            size="sm"
            href={`/postings/${posting.slug}`}
            target="_blank"
            rel="noopener"
            aria-label={`View the ${posting.name} page (opens in a new tab)`}
          >
            <ExternalLink size={15} aria-hidden="true" /> View page
          </Button>
          <Button variant="danger" size="sm" onClick={() => onDelete(posting)} aria-label={`Delete ${posting.name}`}>
            <Trash2 size={15} aria-hidden="true" /> Delete
          </Button>
        </div>
      </div>
    </li>
  );
}

/* Postings: one card per district, current first (the API's order). */
export default function PostingsList() {
  const { toast, confirm } = useFeedback();
  const [params, setParam] = useParam();
  const search = params.get("search") || "";
  const list = useAdminList((page) => districts.list({ search: search || undefined, page, limit: 24 }), [search]);

  const remove = async (posting) => {
    const counts = posting.counts || { photos: 0, initiatives: 0 };
    const ok = await confirm({
      title: `Delete ${posting.name}?`,
      body: `This also deletes its ${counts.photos} photos and ${counts.initiatives} initiatives and all their images. This cannot be undone.`,
      confirmLabel: "Delete posting",
      danger: true,
    });
    if (!ok) return;
    try {
      await districts.remove(posting.id);
      toast(`${posting.name} deleted.`);
      list.afterRemove();
    } catch (error) {
      toast(error.message, "error");
    }
  };

  return (
    <>
      <PageHeader
        title="Postings"
        description="The districts shown on the Postings page. Each has its own page, photos and initiatives."
        actions={<CreateButton to="/admin/postings/new" label="Add Posting" icon={MapPinned} />}
      />
      <div className="mb-5">
        <SearchBox value={search} onChange={(value) => setParam({ search: value })} label="Search postings by name" />
      </div>
      {list.loading ? (
        <ListSkeleton grid rows={3} />
      ) : list.error ? (
        <ErrorState error={list.error} onRetry={list.reload} />
      ) : list.items.length ? (
        <>
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {list.items.map((posting) => (
              <PostingCard key={posting.id} posting={posting} onDelete={remove} />
            ))}
          </ul>
          <Pagination meta={list.meta} onPage={list.setPage} />
        </>
      ) : search ? (
        <EmptyState title={`No postings match "${search}".`} />
      ) : (
        <EmptyState
          title="No postings yet. Add the first district."
          action={<CreateButton to="/admin/postings/new" label="Add Posting" icon={MapPinned} />}
        />
      )}
    </>
  );
}
