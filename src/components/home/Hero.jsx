import { Link } from "react-router-dom";
import { ArrowRight, Award, GraduationCap, Landmark, MapPin } from "lucide-react";
import SocialLinks from "../layout/SocialLinks";
import SplitText from "../ui/SplitText";
import useCountUp from "../../lib/useCountUp";
import { useSite } from "../layout/SiteContext";
import { imageUrl } from "../../lib/media";
import { heroPhoto, HERO_SIZE } from "../../lib/profile";
import { INTRO } from "../../data/journey";
import { POSTINGS } from "../../data/postings";

const CURRENT = POSTINGS.find((p) => p.current);

/* "IAS · Rajasthan cadre · 2018 batch", without repeating words the admin already typed.
   Until the admin fills these in, the sourced facts from data/journey.js are used. */
const withWord = (value, word) => value && (new RegExp(word, "i").test(value) ? value : `${value} ${word}`);
const serviceLine = (s) =>
  [
    !/IAS/.test(s.cadre || "") && "IAS",
    withWord(s.cadre || "Rajasthan", "cadre"),
    withWord(s.batch || "2018", "batch"),
  ].filter(Boolean);

const step = (n) => ({ style: { animationDelay: `${n * 90}ms` } });

/* Mouse position drives the spotlight (--x/--y) and a gentle portrait tilt (--rx/--ry). */
function track(event) {
  if (event.pointerType !== "mouse") return;
  const el = event.currentTarget;
  const r = el.getBoundingClientRect();
  const x = (event.clientX - r.left) / r.width;
  const y = (event.clientY - r.top) / r.height;
  el.style.setProperty("--x", `${x * 100}%`);
  el.style.setProperty("--y", `${y * 100}%`);
  el.style.setProperty("--rx", `${(x - 0.5) * 6}deg`);
  el.style.setProperty("--ry", `${(0.5 - y) * 6}deg`);
}

function reset(event) {
  event.currentTarget.style.setProperty("--rx", "0deg");
  event.currentTarget.style.setProperty("--ry", "0deg");
}

function Stat({ value, label, to }) {
  return (
    <div className="flex min-w-0 flex-col-reverse px-4 first:pl-0 sm:px-6">
      <dt className="mt-1 text-xs font-semibold uppercase tracking-[0.12em] text-on-deep/55">{label}</dt>
      <dd className="font-serif text-2xl font-bold tabular-nums text-on-deep sm:text-3xl">
        {to ? (
          <Link to={to} className="no-underline transition-colors hover:text-brass">
            {value}
          </Link>
        ) : (
          value
        )}
      </dd>
    </div>
  );
}

function PostingsStat() {
  const shown = useCountUp(POSTINGS.length);
  return <Stat to="/postings" value={shown} label="Postings" />;
}

/* The officer's photograph in an arch, revealed from below, with an offset bronze outline. */
function Portrait({ name, photo }) {
  return (
    <div className="home-portrait relative mx-auto w-full max-w-[17rem] [transform-style:preserve-3d] sm:max-w-[21rem] lg:mr-2 lg:max-w-[24rem]">
      <svg aria-hidden="true" viewBox="0 0 400 400" className="home-rings">
        <circle cx="200" cy="200" r="196" className="home-ring home-ring-dashed" />
        <circle cx="200" cy="200" r="160" className="home-ring" />
        <g className="home-ring-orbit">
          <circle cx="360" cy="200" r="4.5" className="home-ring-dot" />
        </g>
      </svg>
      <span aria-hidden="true" className="home-arch-outline" />
      <div className="home-arch">
        <img
          src={imageUrl(photo, 900)}
          alt={name}
          width={HERO_SIZE.width}
          height={HERO_SIZE.height}
          fetchPriority="high"
          className="home-arch-photo"
        />
        <span aria-hidden="true" className="home-arch-shade" />
      </div>

      <span aria-hidden="true" className="home-chip home-chip-a">
        <Award size={15} /> AIR 10 · CSE 2017
      </span>
      <span aria-hidden="true" className="home-chip home-chip-b">
        <GraduationCap size={15} /> IIT Delhi
      </span>
    </div>
  );
}

/* Home introduction: name first, the photograph second, a few sourced facts below. */
export default function Hero() {
  const site = useSite();
  const s = site?.settings;
  const shell = "deep-band home-hero mx-auto max-w-page overflow-hidden rounded-[2.25rem]";
  if (!s)
    return (
      <div className="px-3 pt-3 sm:px-6 sm:pt-5">
        <div className={`${shell} h-[34rem]`} aria-hidden="true" />
      </div>
    );

  const role = s.designation || CURRENT?.designation;
  const [first, ...rest] = (s.officerName || "").split(" ");
  const last = rest.join(" ");

  return (
    <section aria-labelledby="hero-name" className="px-3 pt-3 sm:px-6 sm:pt-5">
      <div
        onPointerMove={track}
        onPointerLeave={reset}
        className={`${shell} group/hero relative grid items-center gap-12 px-6 pb-10 pt-10 sm:px-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:gap-6 lg:px-14 lg:py-20`}
      >
        <span aria-hidden="true" className="spotlight" />
        <span aria-hidden="true" className="home-hero-word">
          {last || first}
        </span>

        <div className="relative order-2 lg:order-1">
          {CURRENT && (
            <Link
              to={`/postings/${CURRENT.slug}`}
              {...step(0)}
              className="inline-flex min-h-10 max-w-full animate-rise items-center gap-2.5 rounded-full bg-white/5 px-4 text-sm text-on-deep/85 no-underline ring-1 ring-white/10 transition-colors hover:bg-white/10"
            >
              <span className="relative flex size-2" aria-hidden="true">
                <span className="absolute inset-0 animate-ping rounded-full bg-brass" />
                <span className="relative size-2 rounded-full bg-brass" />
              </span>
              <span className="truncate">
                Currently in <strong className="text-on-deep">{CURRENT.place}</strong>
              </span>
              <MapPin size={14} aria-hidden="true" className="shrink-0 opacity-60" />
            </Link>
          )}

          <p {...step(1)} className="mt-7 animate-rise">
            <span className="eyebrow eyebrow-grow gold-shimmer">{serviceLine(s).join(" · ")}</span>
          </p>
          <h1
            id="hero-name"
            className="mt-4 text-[3.25rem] leading-[0.92] tracking-[-0.035em] text-on-deep sm:text-7xl lg:text-[6.25rem]"
          >
            <span className="block">
              <SplitText text={first} delay={200} />
            </span>
            {last && (
              <span className="home-hero-last block">
                <SplitText text={last} delay={200 + first.length * 35} />
              </span>
            )}
          </h1>

          {role && (
            <p
              {...step(5)}
              className="mt-6 flex animate-rise items-start gap-2.5 text-lg font-semibold text-on-deep/90"
            >
              <Landmark size={19} aria-hidden="true" className="mt-1 shrink-0 text-brass" />
              <span>
                {role}
                {CURRENT && !s.designation && <span className="text-on-deep/55">, {CURRENT.place}</span>}
              </span>
            </p>
          )}
          <p
            {...step(6)}
            className="mt-4 max-w-xl animate-rise text-[1.0625rem] leading-relaxed text-on-deep/65"
          >
            {s.shortBio || INTRO}
          </p>

          <div {...step(7)} className="mt-9 flex animate-rise flex-wrap gap-3">
            <Link
              to="/about"
              className="sheen group inline-flex min-h-12 items-center gap-2 rounded-full bg-on-deep px-6 text-sm font-bold text-deep no-underline shadow-[0_12px_30px_-12px_rgb(0_0_0/0.5)] transition-transform hover:-translate-y-0.5"
            >
              Know more
              <ArrowRight
                size={16}
                aria-hidden="true"
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>
            <Link
              to="/writings"
              className="inline-flex min-h-12 items-center rounded-full px-6 text-sm font-bold text-on-deep no-underline ring-1 ring-white/25 transition-colors hover:bg-white/10 hover:ring-white/40"
            >
              Read blogs
            </Link>
          </div>

          <dl
            {...step(8)}
            className="mt-10 flex animate-rise flex-wrap divide-x divide-white/10 border-t border-white/10 pt-6"
          >
            <Stat value="AIR 10" label="CSE 2017" />
            <Stat value="2018" label="IAS batch" />
            <PostingsStat />
          </dl>

          <div {...step(9)} className="mt-4 animate-rise text-on-deep">
            <SocialLinks links={s.socialLinks} className="-ml-3" />
          </div>
        </div>

        <div className="relative order-1 lg:order-2">
          <Portrait name={s.officerName} photo={heroPhoto(s)} />
        </div>
      </div>
    </section>
  );
}
