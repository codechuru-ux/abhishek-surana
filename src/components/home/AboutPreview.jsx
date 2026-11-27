import { Link } from "react-router-dom";
import { ArrowRight, Quote } from "lucide-react";
import Reveal from "../ui/Reveal";
import { useSite } from "../layout/SiteContext";
import { ICONS } from "../about/icons";
import { imageUrl } from "../../lib/media";
import { standingPhoto } from "../../lib/profile";
import { CHAPTERS, INTRO, STATEMENT } from "../../data/journey";

/* Four turning points, taken as they are from the About page's journey. */
const PICKS = ["Roots", "Education", "The world", "Fourth attempt · 2017"];
const STEPS = PICKS.map((label) => CHAPTERS.find((c) => c.label === label)).filter(Boolean);

/* A short introduction on Home, leading to the full About page. */
export default function AboutPreview() {
  const site = useSite();
  const s = site?.settings || {};

  return (
    <section
      aria-labelledby="about-preview-title"
      className="mx-auto mt-24 grid max-w-page items-center gap-12 px-4 sm:px-6 md:mt-32 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-20"
    >
      <div className="relative isolate mx-auto w-full max-w-md lg:max-w-none">
        <span
          aria-hidden="true"
          className="absolute -right-4 -top-4 -z-10 hidden size-28 rounded-full border border-brass/40 sm:block"
        />
        <span
          aria-hidden="true"
          className="absolute -bottom-6 -left-6 -z-10 hidden size-40 rounded-[2rem] bg-[radial-gradient(rgb(182_138_86/0.35)_1.5px,transparent_1.5px)] [background-size:14px_14px] sm:block"
        />
        <Reveal from="wipe">
          <div className="relative overflow-hidden rounded-[2rem] bg-sunk shadow-lift">
            <img
              src={imageUrl(standingPhoto(s), 900)}
              alt={s.officerName || "Abhishek Surana"}
              loading="lazy"
              width={640}
              height={800}
              className="aspect-[4/5] w-full object-cover object-top"
            />
            <span
              aria-hidden="true"
              className="absolute inset-0 bg-linear-to-t from-deep/70 via-deep/0 to-transparent"
            />
            <figure className="absolute inset-x-4 bottom-4 rounded-2xl bg-surface/95 p-4 shadow-card sm:inset-x-5 sm:bottom-5 sm:p-5">
              <Quote size={18} aria-hidden="true" className="text-brass" />
              <blockquote className="mt-2 font-serif text-[0.9375rem] font-semibold leading-snug text-ink sm:text-base">
                {STATEMENT}
              </blockquote>
            </figure>
          </div>
        </Reveal>
      </div>

      <div>
        <Reveal from="blur">
          <p className="eyebrow">About</p>
          <h2 id="about-preview-title" className="mt-3 text-4xl leading-[1.05] sm:text-5xl">
            The person behind the office
          </h2>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate">{s.shortBio || INTRO}</p>
        </Reveal>

        <ol className="mt-9 grid gap-3 sm:grid-cols-2">
          {STEPS.map(({ icon, label, title }, i) => {
            const Icon = ICONS[icon];
            return (
              <Reveal as="li" key={label} delay={i * 90}>
                <div className="group flex h-full items-start gap-3.5 rounded-2xl border border-line bg-surface p-4 transition-colors duration-300 hover:border-brass/50">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brass-soft text-brass-ink transition-colors duration-300 group-hover:bg-brass group-hover:text-deep">
                    <Icon size={18} aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[0.6875rem] font-bold uppercase tracking-[0.14em] text-mute">
                      {label}
                    </span>
                    <span className="mt-0.5 block font-serif font-bold leading-snug text-ink">{title}</span>
                  </span>
                </div>
              </Reveal>
            );
          })}
        </ol>

        <Reveal delay={200} className="mt-9">
          <Link
            to="/about"
            className="sheen group inline-flex min-h-12 items-center gap-2 rounded-full bg-navy px-6 text-sm font-bold text-on-navy no-underline shadow-[0_14px_30px_-14px_rgb(23_43_58/0.7)] transition-transform hover:-translate-y-0.5"
          >
            Read the full story
            <ArrowRight
              size={16}
              aria-hidden="true"
              className="transition-transform group-hover:translate-x-1"
            />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
