import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, Images, Landmark, PenLine, UserRound } from "lucide-react";
import Reveal from "../ui/Reveal";
import SocialIcons from "../layout/SocialIcons";
import { PROFILE } from "../../lib/siteProfile";

const ROUTES = [
  { to: "/about", label: "About", text: "The story so far", icon: UserRound },
  { to: "/postings", label: "Postings", text: "Every place served", icon: Landmark },
  { to: "/writings", label: "Blogs", text: "Updates and articles", icon: PenLine },
  { to: "/gallery", label: "Gallery", text: "Moments from the field", icon: Images },
];

/* The last section on Home: ways to keep exploring, and the officer's profiles where listed. */
export default function ConnectSection() {
  const s = PROFILE;
  const official = s.officialServicesLink;

  return (
    <section
      id="home-connect"
      aria-labelledby="connect-title"
      className="mx-auto mt-24 max-w-page px-4 sm:px-6 md:mt-32"
    >
      <Reveal
        from="zoom"
        className="connect-card relative isolate overflow-hidden rounded-[2.25rem] border border-line px-6 py-12 sm:px-12 sm:py-16"
      >
        <span aria-hidden="true" className="connect-arcs" />
        <div className="grid items-end gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          <div>
            <p className="eyebrow">Connect</p>
            <h2 id="connect-title" className="mt-3 text-4xl leading-[1.05] sm:text-5xl">
              Follow the work, one district at a time.
            </h2>
            <p className="mt-4 max-w-md text-lg text-slate">
              Updates, articles and photographs from the field are published here first.
            </p>
            <SocialIcons links={s.socialLinks} tone="light" className="mt-7" />
            {official?.url && (
              <a
                href={official.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full border border-brass/50 px-5 text-sm font-bold text-brass-ink no-underline transition-colors hover:bg-brass hover:text-deep"
              >
                {official.label || "Official district services"}
                <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            )}
          </div>

          <ul className="grid gap-3 sm:grid-cols-2">
            {ROUTES.map(({ to, label, text, icon: Icon }) => (
              <li key={to}>
                <Link
                  to={to}
                  className="group flex items-center gap-4 rounded-2xl border border-line bg-surface p-4 no-underline transition-all duration-300 hover:-translate-y-0.5 hover:border-navy hover:bg-navy"
                >
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brass-soft text-brass-ink transition-colors duration-300 group-hover:bg-brass group-hover:text-deep">
                    <Icon size={19} aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-serif font-bold text-ink transition-colors group-hover:text-on-navy">
                      {label}
                    </span>
                    <span className="block text-sm text-mute transition-colors group-hover:text-on-navy/70">
                      {text}
                    </span>
                  </span>
                  <ArrowRight
                    size={17}
                    aria-hidden="true"
                    className="shrink-0 text-ink transition-all duration-300 group-hover:translate-x-1 group-hover:text-brass"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Reveal>
    </section>
  );
}
