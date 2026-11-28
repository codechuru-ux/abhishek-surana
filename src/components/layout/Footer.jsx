import { Link } from "react-router-dom";
import { ArrowRight, ArrowUp, ArrowUpRight, MapPin } from "lucide-react";
import Monogram from "./Monogram";
import SocialIcons, { socialItems } from "./SocialIcons";
import { NAV } from "./Header";
import Reveal from "../ui/Reveal";
import { PROFILE } from "../../lib/siteProfile";
import { useDistricts } from "../../lib/shared";

function Heading({ children }) {
  return (
    <h2 className="flex items-center gap-3 text-[0.6875rem] font-bold uppercase tracking-[0.2em] text-brass">
      <span aria-hidden="true" className="h-px w-6 bg-brass/60" />
      {children}
    </h2>
  );
}

const linkClass =
  "group inline-flex min-h-9 items-center gap-2 text-[0.9375rem] text-on-deep/70 no-underline transition-colors duration-300 hover:text-on-deep";

/* A hairline that draws under a footer link on hover. */
const Underline = () => (
  <span
    aria-hidden="true"
    className="absolute -bottom-0.5 left-0 h-px w-full origin-left scale-x-0 bg-brass transition-transform duration-500 ease-calm group-hover:scale-x-100"
  />
);

/*
 * Full-width midnight footer: brand, Quick links (the main menu), Postings (the
 * postings from GET /districts) and Social (only verified profiles, lib/siteProfile.js), then
 * the copyright line.
 */
export default function Footer() {
  const settings = PROFILE;
  const official = settings.officialServicesLink;
  const name = settings.officerName;
  const display = settings.displayName;
  const hasSocial = socialItems(settings.socialLinks).length > 0;
  const { data: districts } = useDistricts();
  const toTop = () => {
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <footer className="site-footer deep-band relative mt-24 overflow-hidden md:mt-32">
      <span aria-hidden="true" className="site-footer-rule" />
      <div className="mx-auto max-w-page px-4 pt-16 sm:px-6 md:pt-20">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.8fr)_minmax(0,0.9fr)_minmax(0,1fr)] lg:gap-10">
          <Reveal className="md:col-span-2 lg:col-span-1">
            <Link to="/" className="inline-flex items-center gap-3 no-underline">
              <Monogram size={46} />
              <span className="font-serif text-xl font-bold tracking-tight text-on-deep">{display}</span>
            </Link>
            <p className="mt-6 max-w-sm font-serif text-2xl font-bold leading-snug text-on-deep">
              Updates, writing and photographs from the field.
            </p>
            {settings.footerNote && (
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-on-deep/55">{settings.footerNote}</p>
            )}
            {official?.url && (
              <a
                href={official.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full border border-brass/40 px-4 text-sm font-semibold text-brass no-underline transition-colors hover:bg-brass hover:text-deep"
              >
                {official.label || "Official district services"}
                <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            )}
          </Reveal>

          <Reveal as="nav" aria-label="Quick links" delay={100}>
            <Heading>Quick links</Heading>
            <ul className="mt-5 space-y-1">
              {NAV.map(({ to, label }) => (
                <li key={to}>
                  <Link to={to} className={linkClass}>
                    <span className="relative">
                      {label}
                      <Underline />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal as="nav" aria-label="Postings" delay={200}>
            <Heading>Postings</Heading>
            <ul className="mt-5 space-y-1">
              {(districts || []).map((posting) => (
                <li key={posting.id}>
                  <Link to={`/postings/${posting.slug}`} className={linkClass}>
                    <MapPin
                      size={14}
                      aria-hidden="true"
                      className="shrink-0 text-brass/60 transition-colors group-hover:text-brass"
                    />
                    <span className="relative">
                      {posting.name}
                      <Underline />
                    </span>
                    {posting.isCurrent && (
                      <span className="rounded-full bg-brass/15 px-2 py-0.5 text-[0.625rem] font-bold uppercase tracking-[0.12em] text-brass">
                        Now
                      </span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
            {districts && !districts.length && (
              <p className="mt-5 text-sm text-on-deep/60">Postings will appear here soon.</p>
            )}
          </Reveal>

          <Reveal delay={300}>
            <Heading>{hasSocial ? "Social" : "Stay updated"}</Heading>
            {hasSocial ? (
              <>
                <p className="mt-5 max-w-xs text-sm leading-relaxed text-on-deep/60">
                  Follow {name} for news from the district.
                </p>
                <SocialIcons links={settings.socialLinks} className="mt-5" />
              </>
            ) : (
              <>
                <p className="mt-5 max-w-xs text-sm leading-relaxed text-on-deep/60">
                  Updates and articles from the field are published on the Blogs page first.
                </p>
                <Link
                  to="/writings"
                  className="group mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-white/5 px-5 text-sm font-semibold text-on-deep no-underline ring-1 ring-white/12 transition-all hover:bg-brass hover:text-deep hover:ring-brass"
                >
                  Latest updates
                  <ArrowRight
                    size={15}
                    aria-hidden="true"
                    className="transition-transform group-hover:translate-x-1"
                  />
                </Link>
              </>
            )}
          </Reveal>
        </div>

        <p
          aria-hidden="true"
          className="mt-16 select-none overflow-hidden whitespace-nowrap font-serif text-[15vw] font-bold leading-[0.82] tracking-tighter text-transparent [-webkit-text-stroke:1px_rgb(182_138_86/0.22)] md:mt-20 lg:text-[10.5rem]"
        >
          <span className="reveal-heading inline-block">{name}</span>
        </p>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-page flex-wrap items-center justify-between gap-4 px-4 pb-[calc(6.25rem+env(safe-area-inset-bottom))] pt-5 text-xs text-on-deep/50 sm:px-6 md:pb-5">
          <p>
            © {new Date().getFullYear()} {name}. All rights reserved.
          </p>
          <button
            type="button"
            onClick={toTop}
            className="group inline-flex min-h-11 items-center gap-2.5 rounded-full text-xs font-semibold text-on-deep/70 transition-colors hover:text-on-deep"
            aria-label="Back to the top of the website"
          >
            Back to top
            <span className="flex size-9 items-center justify-center rounded-full bg-brass text-deep transition-transform duration-300 group-hover:-translate-y-0.5">
              <ArrowUp size={16} aria-hidden="true" />
            </span>
          </button>
        </div>
      </div>
    </footer>
  );
}
