import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ImagePlus, Images, Lightbulb, Pencil, Trash2 } from "lucide-react";
import Img from "../../components/ui/Img";
import Button from "../../components/ui/Button";
import { EmptyState, ErrorState } from "../../components/ui/States";
import { PageHeader, useFeedback } from "../../components/admin/ui";
import { CreateButton, DistrictSelector, ListSkeleton, Pagination, SearchBox } from "../../components/admin/kit";
import useAdminList from "../../components/admin/useAdminList";
import useFetch from "../../lib/useFetch";
import { districts, initiatives, photos } from "../../services/admin";
import { useParam } from "./Blog";

const KINDS = {
  photo: {
    service: photos,
    base: "/admin/photos",
    title: "Photos",
    description: "Photographs in each district's gallery and on the Gallery page.",
    noun: "photo",
    add: "Add Photo",
    icon: Images,
    empty: "Add a posting first. Photos belong to a district.",
    deleted: "Photo deleted.",
    confirm: "The photo and its image are deleted. This cannot be undone.",
    secondLine: (item) => item.description,
  },
  initiative: {
    service: initiatives,
    base: "/admin/initiatives",
    title: "Initiatives",
    description: "The work done in each district, shown on its page.",
    noun: "initiative",
    add: "Add Initiative",
    icon: Lightbulb,
    empty: "Add a posting first. Initiatives belong to a district.",
    deleted: "Initiative deleted.",
    confirm: "The initiative and its image are deleted. This cannot be undone.",
    secondLine: (item) => item.tagline,
  },
};

function ItemCard({ item, config, onDelete }) {
  return (
    <li className="flex flex-col overflow-hidden rounded-lg border border-line bg-surface">
      {item.image ? (
        <Img image={item.image} alt="" ratio="4 / 3" width={640} sizes="(min-width: 1024px) 33vw, 100vw" />
      ) : (
        <span aria-hidden="true" className="flex aspect-[4/3] items-center justify-center bg-sunk text-mute">
          <ImagePlus size={24} />
        </span>
      )}
      <div className="flex flex-1 flex-col p-4">
        <h2 className="line-clamp-2 font-semibold text-ink">{item.title}</h2>
        {config.secondLine(item) && <p className="mt-1 line-clamp-2 text-sm text-slate">{config.secondLine(item)}</p>}
        <div className="mt-auto flex flex-wrap gap-2 pt-4">
          <Button variant="secondary" size="sm" to={`${config.base}/${item.id}/edit`} aria-label={`Edit "${item.title}"`}>
            <Pencil size={15} aria-hidden="true" /> Edit
          </Button>
          <Button variant="danger" size="sm" onClick={() => onDelete(item)} aria-label={`Delete "${item.title}"`}>
            <Trash2 size={15} aria-hidden="true" /> Delete
          </Button>
        </div>
      </div>
    </li>
  );
}

/* The items of one district (required by the API), searched by title. */
function Items({ config, district, search }) {
  const { toast, confirm } = useFeedback();
  const list = useAdminList(
    (page) => config.service.list({ district: district.id, search: search || undefined, page, limit: 24 }),
    [district.id, search]
  );

  const remove = async (item) => {
    const ok = await confirm({
      title: `Delete "${item.title}"?`,
      body: config.confirm,
      confirmLabel: "Delete",
      danger: true,
    });
    if (!ok) return;
    try {
      await config.service.remove(item.id);
      toast(config.deleted);
      list.afterRemove();
    } catch (error) {
      toast(error.message, "error");
    }
  };

  if (list.loading) return <ListSkeleton grid rows={3} />;
  if (list.error) return <ErrorState error={list.error} onRetry={list.reload} />;
  if (!list.items.length)
    return (
      <EmptyState
        title={search ? `No ${config.noun}s in ${district.name} match "${search}".` : `No ${config.noun}s for ${district.name} yet.`}
      />
    );
  return (
    <>
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {list.items.map((item) => (
          <ItemCard key={item.id} item={item} config={config} onDelete={remove} />
        ))}
      </ul>
      <Pagination meta={list.meta} onPage={list.setPage} />
    </>
  );
}

function DistrictItems({ kind }) {
  const config = KINDS[kind];
  const [params, setParam] = useParam();
  const search = params.get("search") || "";
  const wanted = params.get("district");
  const all = useFetch(() => districts.list({ limit: 100 }), []);
  const list = all.data?.items ?? [];
  // ?district= when it is valid, else the current posting, else the first.
  const district = list.find((d) => d.id === wanted) || list.find((d) => d.isCurrent) || list[0] || null;

  useEffect(() => {
    if (district && district.id !== wanted) setParam({ district: district.id });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [district?.id, wanted]);

  const header = (
    <PageHeader
      title={config.title}
      description={config.description}
      actions={district && <CreateButton to={`${config.base}/new?district=${district.id}`} label={config.add} icon={config.icon} />}
    />
  );

  if (all.loading)
    return (
      <>
        {header}
        <ListSkeleton grid rows={3} />
      </>
    );
  if (all.error)
    return (
      <>
        {header}
        <ErrorState error={all.error} onRetry={all.reload} />
      </>
    );
  if (!district)
    return (
      <>
        {header}
        <EmptyState
          title={config.empty}
          action={
            <Link to="/admin/postings/new" className="font-semibold text-navy">
              Add a posting
            </Link>
          }
        />
      </>
    );

  return (
    <>
      {header}
      <div className="mb-5 space-y-3">
        <DistrictSelector districts={list} value={district.id} onChange={(id) => setParam({ district: id })} />
        <SearchBox
          value={search}
          onChange={(value) => setParam({ search: value })}
          label={`Search ${config.noun}s by title`}
        />
      </div>
      <Items config={config} district={district} search={search} />
    </>
  );
}

export const PhotosList = () => <DistrictItems kind="photo" />;
export const InitiativesList = () => <DistrictItems kind="initiative" />;
