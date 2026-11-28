import { Link } from "react-router-dom";
import { ArrowRight, PenLine } from "lucide-react";
import Reveal from "./Reveal";
import { useCurrentDistrict } from "../../lib/shared";

/* The way onward from the About page, to the current posting when there is one. */
export default function MoreAbout() {
  const { data: current } = useCurrentDistrict();

  return (
    <>
      <Reveal as="section" className="mx-auto mt-20 max-w-page px-4 text-center sm:px-6 md:mt-28">
        <h2 className="about-gold-text text-4xl sm:text-5xl">The journey continues.</h2>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            to={current ? `/postings/${current.slug}` : "/postings"}
            className="sheen about-cta inline-flex min-h-12 items-center gap-2 rounded-full bg-navy px-6 text-sm font-bold text-on-navy no-underline"
          >
            {current ? `Explore the work in ${current.name}` : "Explore the postings"}
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <Link
            to="/writings"
            className="inline-flex min-h-12 items-center gap-2 rounded-full border border-line-strong px-6 text-sm font-bold text-ink no-underline hover:bg-sunk"
          >
            <PenLine size={16} aria-hidden="true" /> Read blogs
          </Link>
        </div>
      </Reveal>
    </>
  );
}
