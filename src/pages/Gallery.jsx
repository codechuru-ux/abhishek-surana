import { Images } from "lucide-react";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Seo from "../components/ui/Seo";
import Img from "../components/ui/Img";
import Button from "../components/ui/Button";
import Lightbox from "../components/ui/Lightbox";
import PageNav from "../components/layout/PageNav";
import { EmptyState, ErrorState, Skeleton } from "../components/ui/States";
import { getGallery } from "../services/public";

export default function Gallery() {
  const [params, setParams] = useSearchParams();
  const posting = params.get("posting") || undefined;
  const [state, setState] = useState({
    posting: null,
    items: [],
    filters: [],
    page: 1,
    total: 0,
    error: null,
  });
  const [index, setIndex] = useState(-1);

  useEffect(() => {
    let active = true;
    getGallery({ posting })
      .then(
        (res) =>
          active &&
          setState({
            posting,
            items: res.data,
            filters: res.filters,
            page: 1,
            total: res.meta.total,
            error: null,
          })
      )
      .catch((error) => active && setState((s) => ({ ...s, posting, error })));
    return () => {
      active = false;
    };
  }, [posting]);

  const loadMore = async () => {
    const res = await getGallery({ posting, page: state.page + 1 });
    setState((s) => ({ ...s, items: [...s.items, ...res.data], page: s.page + 1 }));
  };

  const loading = state.posting !== posting;
  const choose = (slug) => setParams(slug ? { posting: slug } : {}, { replace: true });
  const items = state.items.map((item) => ({
    ...item,
    caption: [item.caption, item.posting?.place].filter(Boolean).join(" · "),
  }));

  const filterItems = state.filters.length
    ? [
        { id: "all", label: "All postings" },
        ...state.filters.map((f) => ({ id: f.slug, label: f.place, count: f.count })),
      ]
    : [];

  return (
    <>
      <Seo title="Gallery" description="Photographs from every posting." path="/gallery" />
      <div className="mx-auto max-w-page px-4 pb-8 pt-10 sm:px-6 lg:pt-14">
        <p className="eyebrow">Gallery</p>
        <h1 className="mt-2 text-3xl sm:text-4xl">Photographs</h1>
      </div>
      <PageNav
        title="Gallery"
        icon={Images}
        label="Filter by posting"
        items={filterItems}
        value={posting || "all"}
        onSelect={(id) => choose(id === "all" ? undefined : id)}
      />
      <div className="mx-auto min-h-[calc(100svh-3.75rem)] max-w-page px-4 pb-10 sm:px-6 lg:pb-14">
        <div className="mt-8">
          {loading ? (
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-3" role="status" aria-label="Loading">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="aspect-[4/3]" />
              ))}
            </div>
          ) : state.error ? (
            <ErrorState error={state.error} />
          ) : !items.length ? (
            <EmptyState title="No photographs yet." />
          ) : (
            <>
              <ul className="columns-2 gap-3 lg:columns-3 [&>li]:mb-3">
                {items.map((item, i) => (
                  <li key={item._id} className="break-inside-avoid">
                    <button
                      type="button"
                      onClick={() => setIndex(i)}
                      className="group block w-full overflow-hidden rounded-md text-left"
                      aria-label={`Open photo: ${item.caption || item.alt || i + 1}`}
                    >
                      <Img
                        image={item.image}
                        alt={item.alt || item.caption}
                        sizes="(min-width: 1024px) 33vw, 50vw"
                        width={800}
                        imgClassName="transition-transform duration-500 ease-calm group-hover:scale-[1.02]"
                      />
                    </button>
                  </li>
                ))}
              </ul>
              {state.items.length < state.total && (
                <div className="mt-8 text-center">
                  <Button variant="secondary" onClick={loadMore}>
                    Load more
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
        <Lightbox items={items} index={index} onClose={() => setIndex(-1)} onIndex={setIndex} />
      </div>
    </>
  );
}
