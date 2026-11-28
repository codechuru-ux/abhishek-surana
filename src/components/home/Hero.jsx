import { Link } from "react-router-dom";
import { ArrowRight, Landmark, MapPin } from "lucide-react";
import SocialLinks from "../layout/SocialLinks";
import SplitText from "../ui/SplitText";
import useCountUp from "../../lib/useCountUp";
import { PHOTO, PHOTO_SIZE, PROFILE } from "../../lib/siteProfile";
import { useCurrentDistrict, useDistricts } from "../../lib/shared";


const later = (ms) => ({ style: { animationDelay: `${ms}ms` } });

function Credential({ value, label, to }) {
  return (
    <div className="flex min-w-0 flex-col-reverse py-4 pr-4 sm:py-5">
      <dt className="mt-1 text-[0.6875rem] font-bold uppercase tracking-[0.14em] text-mute">{label}</dt>
      <dd className="font-serif text-2xl font-bold tabular-nums text-ink sm:text-[1.75rem]">
        {to ? (
          <Link to={to} className="no-underline transition-colors hover:text-brass-ink">
            {value}
          </Link>
        ) : (
          value
        )}
      </dd>
    </div>
  );
}

/* How many postings the API lists; hidden until it answers. */
function PostingsCredential() {
  const { data: districts } = useDistricts();
  const count = districts?.length || 0;
  const shown = useCountUp(count);
  if (!count) return null;
  return <Credential to="/postings" value={shown} label={count === 1 ? "Posting" : "Postings"} />;
}

/*
 * Home introduction, set like the opening spread of a monograph: the name large on
 * ivory, the photograph in a tall frame over a midnight panel, then the role, the introduction and a ruled strip of sourced credentials.
 * On phones: name, photograph, details.
 */
export default function Hero() {
  const s = PROFILE;
  // The current posting (GET /districts/current); null when none is current.
  const { data: CURRENT } = useCurrentDistrict();
  const role = CURRENT?.designation;
  const [first, ...rest] = s.officerName.split(" ");
  const last = rest.join(" ");

  return (
    <section id="home-intro" aria-labelledby="hero-name" className="home-stage relative isolate">
      <span aria-hidden="true" className="home-stage-rules" />
      <div className="home-stage-grid mx-auto max-w-page px-4 pb-16 pt-8 sm:px-6 lg:pb-24 lg:pt-14">
        {/* Name */}
        <div className="home-stage-name">
          <div className="flex animate-rise flex-wrap items-center gap-x-4 gap-y-3" {...later(0)}>
            {CURRENT && (
              <Link
                to={`/postings/${CURRENT.slug}`}
                className="inline-flex min-h-9 items-center gap-2 rounded-full border border-line-strong bg-surface px-3.5 text-sm text-slate no-underline transition-colors hover:border-brass hover:text-ink"
              >
                <span className="relative flex size-2" aria-hidden="true">
                  <span className="absolute inset-0 animate-ping rounded-full bg-brass" />
                  <span className="relative size-2 rounded-full bg-brass" />
                </span>
                Currently in <strong className="font-semibold text-ink">{CURRENT.name}</strong>
              </Link>
            )}
            <span className="eyebrow">{s.serviceLine.join(" · ")}</span>
          </div>
          <h1 id="hero-name" className="home-stage-title mt-7 text-ink">
            <span className="block">
              <SplitText text={first} delay={150} />
            </span>
            {last && (
              <span className="home-stage-last block">
                <SplitText text={last} delay={150 + first.length * 35} />
              </span>
            )}
          </h1>
        </div>

        {/* Photograph */}
        <figure className="home-stage-photo">
          <div className="home-portrait2 relative mx-auto w-full max-w-[16.5rem] sm:max-w-[22rem] lg:max-w-[26rem]">
            <span aria-hidden="true" className="home-portrait2-block deep-band" />
            <div className="home-portrait2-frame">
              <img
                src={PHOTO}
                alt={s.officerName}
                width={PHOTO_SIZE.width}
                height={PHOTO_SIZE.height}
                fetchPriority="high"
              />
            </div>
            {CURRENT && (
              <figcaption className="home-portrait2-caption">
                <MapPin size={14} aria-hidden="true" className="shrink-0 text-brass" />
                Serving in {CURRENT.name}, {CURRENT.state}
              </figcaption>
            )}
          </div>
        </figure>

        {/* Details */}
        <div className="home-stage-details">
          {role && (
            <p className="flex animate-rise items-start gap-3 text-lg font-semibold text-ink" {...later(650)}>
              <span className="mt-1 flex size-7 shrink-0 items-center justify-center rounded-full bg-brass-soft text-brass-ink">
                <Landmark size={15} aria-hidden="true" />
              </span>
              <span>
                {role}
                {CURRENT && (
                  <span className="font-normal text-mute">, {CURRENT.name}</span>
                )}
              </span>
            </p>
          )}
          {CURRENT?.tagline && (
            <p className="mt-2 animate-rise pl-10 font-serif text-base font-semibold text-brass-ink" {...later(700)}>
              {CURRENT.tagline}
            </p>
          )}
          <p
            className="mt-5 max-w-xl animate-rise font-serif text-xl font-medium leading-relaxed text-slate"
            {...later(780)}
          >
            {s.shortBio}
          </p>

          <div className="mt-9 flex animate-rise flex-wrap items-center gap-x-7 gap-y-4" {...later(900)}>
            <Link
              to="/about"
              className="sheen group inline-flex min-h-12 items-center gap-2.5 rounded-full bg-navy pl-6 pr-2 text-sm font-bold text-on-navy no-underline shadow-[0_16px_34px_-16px_rgb(23_43_58/0.8)] transition-transform hover:-translate-y-0.5"
            >
              Know more
              <span className="flex size-8 items-center justify-center rounded-full bg-brass text-deep transition-transform duration-300 group-hover:translate-x-0.5">
                <ArrowRight size={15} aria-hidden="true" />
              </span>
            </Link>
            <Link to="/writings" className="group relative text-sm font-bold text-ink no-underline">
              Read blogs
              <span
                aria-hidden="true"
                className="absolute -bottom-1 left-0 h-px w-full origin-left bg-ink/30 transition-colors group-hover:bg-brass"
              />
            </Link>
          </div>

          <dl
            className="mt-10 grid animate-rise grid-cols-2 divide-line border-t border-line sm:grid-cols-4 sm:divide-x [&>div:not(:first-child)]:sm:pl-5"
            {...later(1020)}
          >
            <Credential value="AIR 10" label="CSE 2017" />
            <Credential value="2018" label="IAS batch" />
            <PostingsCredential />
            <Credential value="Rajasthan" label="Home cadre" />
          </dl>

          <div className="mt-2">
            <SocialLinks links={s.socialLinks} className="-ml-3" />
          </div>
        </div>
      </div>
    </section>
  );
}
