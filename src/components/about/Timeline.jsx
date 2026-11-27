import { useRef } from "react";
import useScrollFrame from "../../lib/useScrollFrame";
import Reveal from "../ui/Reveal";
import { ICONS } from "./icons";
import { CHAPTERS } from "../../data/journey";

/*
 * The journey as a vertical timeline driven by scrolling.
 *
 * One line runs down the middle (down the left on phones). Its bronze fill is
 * --progress: how far a reading line (55% down the screen) has travelled through
 * the list, so it moves continuously with the page and runs back when scrolling
 * up. A milestone is "reached" once the fill passes the centre of its circle:
 * the circle fills with a small pop and its card comes forward.
 *
 * Everything is set in a frame callback straight on the DOM, never through React
 * state, so scrolling never re-renders. Until the first frame (or without
 * JavaScript) every card is shown at full strength.
 */
export default function Timeline() {
  const list = useRef(null);

  useScrollFrame(() => {
    const ol = list.current;
    if (!ol) return;
    const box = ol.getBoundingClientRect();
    const reading = window.innerHeight * 0.55;
    const progress = Math.min(1, Math.max(0, (reading - box.top) / box.height));
    ol.style.setProperty("--progress", progress.toFixed(4));
    const fillY = box.top + progress * box.height;
    for (const item of ol.children) {
      const dot = item.querySelector(".tl-dot");
      if (!dot) continue;
      const d = dot.getBoundingClientRect();
      item.classList.toggle("is-reached", progress > 0 && d.top + d.height / 2 <= fillY);
    }
    ol.classList.add("is-live");
  });

  return (
    <section
      id="journey"
      aria-labelledby="journey-title"
      className="mx-auto mt-24 max-w-page scroll-mt-24 px-4 sm:px-6 md:mt-32"
    >
      <Reveal from="blur" className="mx-auto max-w-2xl text-center">
        <p className="eyebrow">The journey</p>
        <h2 id="journey-title" className="mt-3 text-4xl sm:text-6xl">
          Seven turns that led here
        </h2>
        <p className="mt-4 text-lg text-slate">
          From Bhilwara to the Indian Administrative Service, one turn at a time.
        </p>
      </Reveal>

      <ol ref={list} className="tl relative mx-auto mt-14 max-w-5xl md:mt-20">
        <li aria-hidden="true" className="tl-line">
          <span className="tl-fill" />
          <span className="tl-tip" />
        </li>
        {CHAPTERS.map(({ icon, label, title, text, tags, highlight }, i) => {
          const Icon = ICONS[icon];
          const side = i % 2 === 0 ? "is-right" : "is-left";
          return (
            <li key={title} className={`tl-item ${side}`}>
              <span aria-hidden="true" className="tl-dot">
                <span className="tl-dot-core" />
              </span>
              <article className={`tl-card ${highlight ? "is-peak" : ""}`}>
                <div className="flex items-start justify-between gap-4">
                  <p className="tl-meta">
                    <span className="tl-count">{String(i + 1).padStart(2, "0")}</span>
                    <span className="tl-label">{label}</span>
                  </p>
                  <span aria-hidden="true" className="tl-icon">
                    <Icon size={20} strokeWidth={1.6} />
                  </span>
                </div>
                <h3 className="tl-title">{title}</h3>
                <p className="tl-text">{text}</p>
                <ul className="mt-5 flex flex-wrap gap-2">
                  {tags.map((tag) => (
                    <li key={tag} className="about-tag">
                      {tag}
                    </li>
                  ))}
                </ul>
              </article>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
