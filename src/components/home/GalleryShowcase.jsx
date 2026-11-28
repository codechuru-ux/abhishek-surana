import SectionHead from "./SectionHead";
import PhotoGrid from "../postings/PhotoGrid";

/*
 * The newest photographs (GET /photos?limit=8, fetched by Home): the same pictures
 * as the Gallery, in the Gallery's own grid (equal 4:3 cards, hover title, popup).
 */
export default function GalleryShowcase({ photos = [], id = "gallery-title", sectionId }) {
  if (!photos.length) return null;
  return (
    <section
      id={sectionId}
      aria-labelledby={id}
      className="reveal mx-auto mt-24 max-w-page scroll-mt-24 px-4 sm:px-6 md:mt-32"
    >
      <SectionHead id={id} label="Gallery" title="Moments from the field" to="/gallery" />
      <div className="mt-8">
        <PhotoGrid photos={photos} linkDistrict />
      </div>
    </section>
  );
}
