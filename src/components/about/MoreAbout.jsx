import { Link } from "react-router-dom";
import { ArrowRight, GraduationCap, PenLine } from "lucide-react";
import Reveal from "./Reveal";
import RichText from "../ui/RichText";
import { POSTINGS } from "../../data/postings";

/* What the admin has written (biography, education), then a way onward. */
export default function MoreAbout({ site }) {
  const { aboutContent, education = [] } = site.settings;
  const current = POSTINGS.find((p) => p.current);

  return (
    <>
      {aboutContent && (
        <section
          id="in-detail"
          aria-labelledby="bio-title"
          className="mx-auto mt-20 scroll-mt-20 max-w-read px-5 md:mt-28"
        >
          <Reveal>
            <h2 id="bio-title" className="text-4xl">
              In detail
            </h2>
            <RichText html={aboutContent} className="mt-6" />
          </Reveal>
        </section>
      )}

      {education.length > 0 && (
        <section
          id="education"
          aria-labelledby="education-title"
          className="mx-auto mt-20 scroll-mt-20 max-w-page px-4 sm:px-6"
        >
          <h2 id="education-title" className="text-4xl">
            Education
          </h2>
          <ul className="mt-6 grid gap-3 md:grid-cols-2">
            {education.map((item, i) => (
              <Reveal as="li" key={i} delay={i * 100}>
                <div className="about-card flex h-full items-start gap-4 p-5">
                  <span className="about-icon">
                    <GraduationCap size={22} aria-hidden="true" />
                  </span>
                  <p>
                    <span className="block font-bold">{item.degree}</span>
                    <span className="block text-slate">{item.institution}</span>
                    {item.year && <span className="block text-sm text-mute">{item.year}</span>}
                  </p>
                </div>
              </Reveal>
            ))}
          </ul>
        </section>
      )}

      <Reveal as="section" className="mx-auto mt-20 max-w-page px-4 text-center sm:px-6 md:mt-28">
        <h2 className="about-gold-text text-4xl sm:text-5xl">The journey continues.</h2>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            to={current ? `/postings/${current.slug}` : "/postings"}
            className="sheen about-cta inline-flex min-h-12 items-center gap-2 rounded-full bg-navy px-6 text-sm font-bold text-on-navy no-underline"
          >
            {current ? `Explore the work in ${current.place}` : "Explore the postings"}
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
