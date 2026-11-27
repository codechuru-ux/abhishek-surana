import { useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowDown, ArrowRight, Award, GraduationCap, Landmark, MapPin } from "lucide-react";
import useScrollFrame from "../../lib/useScrollFrame";
import SplitText from "../ui/SplitText";
import SocialLinks from "../layout/SocialLinks";
import { imageUrl } from "../../lib/media";
import { heroPhoto, HERO_SIZE } from "../../lib/profile";
import { INTRO } from "../../data/journey";
import { POSTINGS } from "../../data/postings";

const CURRENT = POSTINGS.find((p) => p.current);

const BADGES = [
  [Award, "AIR 10", "about-badge-top"],
  [GraduationCap, "IIT Delhi", "about-badge-side"],
  [Landmark, "IAS 2018", "about-badge-low"],
];

const later = (ms) => ({ animationDelay: `${ms}ms` });

/* About introduction: an editorial page opening, light where the Home hero is midnight. */
export default function AboutHero({ site }) {
  const s = site.settings;
  const role = s.designation || CURRENT?.designation;
  const place = CURRENT?.place || s.location;
  const stage = useRef(null);

  // Parallax: the photograph drifts a little slower than the page as the hero leaves.
  useScrollFrame(() => {
    stage.current?.style.setProperty("--scroll", Math.min(window.scrollY, 900).toFixed(0));
  });

  const showJourney = () => {
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById("journey")?.scrollIntoView({ behavior: smooth ? "smooth" : "auto" });
  };

  return (
    <section
      ref={stage}
      aria-labelledby="about-name"
      className="about-intro relative isolate px-4 pt-8 sm:px-6 lg:pt-14"
    >
      <span aria-hidden="true" className="about-intro-dots" />
      <div className="mx-auto grid max-w-page items-center gap-14 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-10">
        <div className="relative order-2 lg:order-1">
          <p className="eyebrow eyebrow-grow">The person behind the office</p>
          <h1
            id="about-name"
            className="mt-5 text-[3.1rem] leading-[0.94] tracking-[-0.035em] text-ink sm:text-7xl lg:text-[5.6rem]"
          >
            <SplitText text={s.officerName} delay={200} />
          </h1>
          {role && (
            <p
              className="mt-6 flex animate-rise items-start gap-2.5 text-lg font-semibold text-brass-ink"
              style={later(650)}
            >
              <MapPin size={19} aria-hidden="true" className="mt-1 shrink-0" />
              {[role, place].filter(Boolean).join(", ")}
            </p>
          )}
          <p
            className="mt-6 max-w-xl animate-rise border-l-2 border-brass/60 pl-5 font-serif text-xl font-medium leading-relaxed text-slate sm:text-[1.4rem]"
            style={later(800)}
          >
            {s.shortBio || INTRO}
          </p>

          <div className="mt-10 flex animate-rise flex-wrap gap-3" style={later(950)}>
            <button
              type="button"
              onClick={showJourney}
              className="sheen group inline-flex min-h-12 items-center gap-2 rounded-full bg-navy px-6 text-sm font-bold text-on-navy shadow-[0_14px_30px_-14px_rgb(23_43_58/0.7)] transition-transform hover:-translate-y-0.5"
            >
              Follow the journey
              <ArrowDown size={16} aria-hidden="true" className="about-nudge" />
            </button>
            <Link
              to="/postings"
              className="group inline-flex min-h-12 items-center gap-2 rounded-full border border-line-strong px-6 text-sm font-bold text-ink no-underline transition-colors hover:border-ink hover:bg-surface"
            >
              View postings
              <ArrowRight
                size={16}
                aria-hidden="true"
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>
          </div>
          <div className="mt-4">
            <SocialLinks links={s.socialLinks} className="-ml-3" />
          </div>
        </div>

        <div className="relative order-1 mx-auto w-full max-w-[19rem] sm:max-w-[23rem] lg:order-2 lg:max-w-[27rem]">
          <span aria-hidden="true" className="about-intro-panel" />
          <div data-fx="6" className="about-intro-frame">
            <span aria-hidden="true" className="about-intro-outline" />
            <div className="about-intro-photo">
              <img
                src={imageUrl(heroPhoto(s), 900)}
                alt={s.officerName}
                width={HERO_SIZE.width}
                height={HERO_SIZE.height}
                fetchPriority="high"
              />
            </div>
            {BADGES.map(([Icon, text, position]) => (
              <span key={text} aria-hidden="true" className={`about-badge ${position}`}>
                <Icon size={16} /> {text}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
