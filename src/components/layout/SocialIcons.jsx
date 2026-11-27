import { Globe } from "lucide-react";

/*
 * Recognisable social icons for the profiles the admin lists in Site settings →
 * Social links. Only links that are actually set are shown: nothing is invented.
 * (lucide-react no longer ships brand marks, so these are small inline glyphs.)
 */
const glyph = (children) =>
  function Glyph(props) {
    return (
      <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true" {...props}>
        {children}
      </svg>
    );
  };

const X = glyph(
  <>
    <path d="M3.2 3h5.1l12.5 18h-5.1z" />
    <path d="M20.2 3h-2.1l-6.2 7.1 1.2 1.7zM3.8 21h2.1l6.3-7.2-1.2-1.7z" />
  </>
);
const LinkedIn = glyph(
  <>
    <rect x="3" y="9" width="4" height="12" rx="0.6" />
    <circle cx="5" cy="5" r="2.2" />
    <path d="M10 9h3.8v1.7c.6-1.1 2-2 3.9-2 3 0 4.3 1.9 4.3 5V21h-4v-6.4c0-1.5-.5-2.5-1.8-2.5-1.4 0-2.2 1-2.2 2.5V21h-4z" />
  </>
);
const Instagram = glyph(
  <path
    fillRule="evenodd"
    d="M7.5 2.5h9a5 5 0 0 1 5 5v9a5 5 0 0 1-5 5h-9a5 5 0 0 1-5-5v-9a5 5 0 0 1 5-5zm0 2a3 3 0 0 0-3 3v9a3 3 0 0 0 3 3h9a3 3 0 0 0 3-3v-9a3 3 0 0 0-3-3zM12 7.3a4.7 4.7 0 1 1 0 9.4 4.7 4.7 0 0 1 0-9.4zm0 2a2.7 2.7 0 1 0 0 5.4 2.7 2.7 0 0 0 0-5.4zM17.3 5.6a1.1 1.1 0 1 1 0 2.2 1.1 1.1 0 0 1 0-2.2z"
  />
);
const Facebook = glyph(
  <path d="M13.6 21v-7.6h2.6l.4-3.1h-3V8.4c0-.9.3-1.5 1.6-1.5h1.6V4.1c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.3H8v3.1h2.6V21z" />
);
const YouTube = glyph(
  <path
    fillRule="evenodd"
    d="M21.6 7.2a2.6 2.6 0 0 0-1.8-1.9C18.2 4.9 12 4.9 12 4.9s-6.2 0-7.8.4a2.6 2.6 0 0 0-1.8 1.9C2 8.8 2 12 2 12s0 3.2.4 4.8a2.6 2.6 0 0 0 1.8 1.9c1.6.4 7.8.4 7.8.4s6.2 0 7.8-.4a2.6 2.6 0 0 0 1.8-1.9c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8zM10 15.1V8.9l5.2 3.1z"
  />
);
const Website = (props) => <Globe size={18} aria-hidden="true" {...props} />;

export const NETWORKS = [
  ["twitter", "X (Twitter)", X],
  ["linkedin", "LinkedIn", LinkedIn],
  ["instagram", "Instagram", Instagram],
  ["facebook", "Facebook", Facebook],
  ["youtube", "YouTube", YouTube],
  ["website", "Website", Website],
];

/* The networks that have a link. */
export const socialItems = (links) => NETWORKS.filter(([key]) => links?.[key]);

export default function SocialIcons({ links, className = "", tone = "dark" }) {
  const items = socialItems(links);
  if (!items.length) return null;
  const look =
    tone === "dark"
      ? "bg-white/5 text-on-deep/80 ring-white/12 hover:bg-brass hover:text-deep hover:ring-brass"
      : "bg-surface text-ink ring-line hover:bg-navy hover:text-on-navy hover:ring-navy";
  return (
    <ul className={`flex flex-wrap gap-2.5 ${className}`} aria-label="Social profiles">
      {items.map(([key, label, Icon]) => (
        <li key={key}>
          <a
            href={links[key]}
            target="_blank"
            rel="noopener noreferrer me"
            aria-label={`${label} (opens in a new tab)`}
            title={label}
            className={`flex size-11 items-center justify-center rounded-full ring-1 transition-all duration-300 hover:-translate-y-0.5 ${look}`}
          >
            <Icon />
          </a>
        </li>
      ))}
    </ul>
  );
}
