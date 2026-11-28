import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, House } from "lucide-react";
import Reveal from "./Reveal";
import useScrollFrame from "../../lib/useScrollFrame";
import { HOMETOWN } from "../../data/journey";

/*
 * Postings as stations on one gold line that fills while the section scrolls past.
 * `districts` come from GET /districts (current first); the line runs the other way,
 * from the earliest added to the current posting.
 */
export default function ServiceLine({ districts }) {
  const stops = [...districts].reverse();
  const line = useRef(null);
  const [active, setActive] = useState(-1);

  useScrollFrame(() => {
    const el = line.current;
    if (!el) return;
    const { top, height } = el.getBoundingClientRect();
    const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    const done = atEnd ? 1 : Math.min(1, Math.max(0, (window.innerHeight * 0.8 - top) / (height * 0.9)));
    el.style.setProperty("--progress", done.toFixed(4));
    setActive(done <= 0 ? -1 : Math.min(stops.length - 1, Math.floor(done * (stops.length - 1) + 0.05)));
  });

  return (
    <section
      id="in-service"
      aria-labelledby="route-title"
      className="mt-20 scroll-mt-20 px-3 sm:px-6 md:mt-28"
    >
      <div className="deep-band mx-auto max-w-page overflow-hidden rounded-[2rem] px-5 py-14 sm:px-10 md:py-20">
        <Reveal from="blur" className="md:text-center">
          <p className="eyebrow !text-brass">In service</p>
          <h2 id="route-title" className="mt-2 text-4xl text-white sm:text-6xl">
            Across Rajasthan
          </h2>
          <p className="mt-3 text-on-deep/70">
            {stops.length} {stops.length === 1 ? "posting" : "postings"}, one state. It all starts from {HOMETOWN.place}.
          </p>
        </Reveal>

        <div ref={line} className="about-metro mt-12 md:mt-16">
          <span aria-hidden="true" className="about-metro-track">
            <span className="about-metro-fill" />
          </span>
          <p className="about-metro-origin">
            <House size={15} aria-hidden="true" /> {HOMETOWN.place} · home
          </p>
          <ol className="about-metro-stops">
            {stops.map(({ id, slug, name: place, designation: role, isCurrent: current }, i) => {
              const state = i === active ? "is-active is-reached" : i < active ? "is-reached" : "";
              return (
                <li key={id} data-stop className={`about-station ${state} ${current ? "is-current" : ""}`}>
                  <span aria-hidden="true" className="about-station-dot">
                    {current ? "" : i + 1}
                  </span>
                  <div className="about-station-body">
                    <h3 className="flex items-center gap-2 text-2xl text-white">
                      {place}
                      {current && <span className="about-now">Now</span>}
                    </h3>
                    <p className="mt-1 text-sm text-on-deep/70">{role}</p>
                    {slug && (
                      <Link
                        to={`/postings/${slug}`}
                        className="mt-2 inline-flex min-h-11 items-center gap-1 text-sm font-bold text-brass no-underline hover:underline"
                      >
                        See the work in {place} <ArrowUpRight size={15} aria-hidden="true" />
                      </Link>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
