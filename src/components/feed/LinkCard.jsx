import { ArrowUpRight } from "lucide-react";
import Img from "../ui/Img";

const hostOf = (url) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
};

export default function LinkCard({ link }) {
  if (!link?.url) return null;
  return (
    <a
      href={link.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex overflow-hidden rounded-md border border-line bg-surface no-underline transition-colors hover:border-line-strong"
    >
      {link.image && (
        <Img image={link.image} alt="" ratio="1 / 1" className="w-24 shrink-0 sm:w-32" width={300} />
      )}
      <span className="flex min-w-0 flex-col justify-center gap-1 px-4 py-3">
        <span className="flex items-center gap-1 text-xs text-mute">
          {link.siteName || hostOf(link.url)}
          <ArrowUpRight size={13} aria-hidden="true" />
        </span>
        <span className="font-semibold leading-snug text-ink group-hover:text-navy">{link.title}</span>
        {link.description && <span className="line-clamp-2 text-sm text-slate">{link.description}</span>}
      </span>
    </a>
  );
}
