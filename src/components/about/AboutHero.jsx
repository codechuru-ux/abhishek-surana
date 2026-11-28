import { useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowDown, ArrowRight, Award, GraduationCap, Landmark, MapPin, Quote } from "lucide-react";
import useScrollFrame from "../../lib/useScrollFrame";
import SplitText from "../ui/SplitText";
import SocialLinks from "../layout/SocialLinks";
import { PHOTO, PHOTO_SIZE, PROFILE } from "../../lib/siteProfile";
import { useCurrentDistrict } from "../../lib/shared";


const BADGES = [
  [Award, "AIR 10", "about-medal-badge-a"],
  [GraduationCap, "IIT Delhi", "about-medal-badge-b"],
  [Landmark, "IAS 2018", "about-medal-badge-c"],
];

/* The route so far, in the words of the sourced journey (data/journey.js). */
const ROUTE = ["Bhilwara", "IIT Delhi", "Singapore", "London", "IPS", "IAS"];

const later = (ms) => ({ style: { animationDelay: `${ms}ms` } });

/*
 * About introduction: a personal portrait in a ringed medallion on a midnight stage,
 * the name, the introduction as a pull-quote and the route so far. Distinct from the
 * Home hero (an editorial spread on ivory) but in the same language.
 */
export default function AboutHero() {
  const s = PROFILE;
  const { data: CURRENT } = useCurrentDistrict();
  const role = CURRENT?.designation;
  const place = CURRENT?.name;
  const stage = useRef(null);

  // Parallax: the medallion drifts a little slower than the page as the hero leaves.
  useScrollFrame(() => {
    stage.current?.style.setProperty("--scroll", Math.min(window.scrollY, 900).toFixed(0));
  });

  const showJourney = () => {
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById("journey")?.scrollIntoView({ behavior: smooth ? "smooth" : "auto" });
  };

  return (
    <section ref={stage} aria-labelledby="about-name" className="px-3 pt-3 sm:px-6 sm:pt-5">
      <div className="deep-band about-stage mx-auto grid max-w-page items-center gap-12 rounded-[2.25rem] px-6 pb-14 pt-12 sm:px-10 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:gap-14 lg:px-14 lg:py-20">
        <span aria-hidden="true" className="about-stage-glow" />

        {/* The medallion */}
        <div
          data-fx="6"
          className="about-medal relative mx-auto w-full max-w-[18rem] sm:max-w-[22rem] lg:max-w-[25rem]"
        >
          <svg viewBox="0 0 400 400" aria-hidden="true" className="about-medal-rings">
            <circle cx="200" cy="200" r="196" className="about-medal-ring about-medal-ring-dashed" />
            <circle cx="200" cy="200" r="178" className="about-medal-ring" />
            <circle cx="200" cy="200" r="178" pathLength="1" className="about-medal-arc" />
            <g className="about-medal-orbit">
              <circle cx="396" cy="200" r="5" className="about-medal-dot" />
            </g>
          </svg>
          <div className="about-medal-photo">
            <img
              src={PHOTO}
              alt={s.officerName}
              width={PHOTO_SIZE.width}
              height={PHOTO_SIZE.height}
              fetchPriority="high"
            />
          </div>
          {BADGES.map(([Icon, text, position]) => (
            <span key={text} aria-hidden="true" className={`about-medal-badge ${position}`}>
              <Icon size={15} /> {text}
            </span>
          ))}
        </div>

        {/* The words */}
        <div className="relative min-w-0">
          <p className="eyebrow eyebrow-grow gold-shimmer">The person behind the office</p>
          <h1
            id="about-name"
            className="mt-5 text-[3rem] font-extrabold leading-[0.92] tracking-[-0.04em] text-on-deep sm:text-7xl lg:text-[5.25rem]"
          >
            <SplitText text={s.officerName} delay={200} />
          </h1>
          {role && (
            <p
              className="mt-5 flex animate-rise items-start gap-2.5 text-lg font-semibold text-brass"
              {...later(650)}
            >
              <MapPin size={19} aria-hidden="true" className="mt-1 shrink-0" />
              {[role, place].filter(Boolean).join(", ")}
            </p>
          )}

          <blockquote className="relative mt-8 max-w-xl animate-rise" {...later(800)}>
            <Quote
              aria-hidden="true"
              size={34}
              className="absolute -left-1 -top-3 text-brass/35"
              strokeWidth={1.5}
            />
            <p className="pl-10 font-serif text-xl font-medium leading-relaxed text-on-deep/85 sm:text-[1.45rem]">
              {s.shortBio}
            </p>
          </blockquote>

          <ol aria-label="The route so far" className="about-route mt-9 animate-rise" {...later(950)}>
            {ROUTE.map((stop, i) => (
              <li key={stop} style={{ animationDelay: `${1050 + i * 90}ms` }}>
                {stop}
              </li>
            ))}
          </ol>

          <div className="mt-10 flex animate-rise flex-wrap gap-3" {...later(1150)}>
            <button
              type="button"
              onClick={showJourney}
              className="sheen group inline-flex min-h-12 items-center gap-2 rounded-full bg-on-deep px-6 text-sm font-bold text-deep shadow-[0_14px_30px_-14px_rgb(0_0_0/0.6)] transition-transform hover:-translate-y-0.5"
            >
              Follow the journey
              <ArrowDown size={16} aria-hidden="true" className="about-nudge" />
            </button>
            <Link
              to="/postings"
              className="group inline-flex min-h-12 items-center gap-2 rounded-full px-6 text-sm font-bold text-on-deep no-underline ring-1 ring-white/25 transition-colors hover:bg-white/10 hover:ring-white/40"
            >
              View postings
              <ArrowRight
                size={16}
                aria-hidden="true"
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>
          </div>
          <div className="mt-4 text-on-deep">
            <SocialLinks links={s.socialLinks} className="-ml-3" />
          </div>
        </div>
      </div>
    </section>
  );
}
