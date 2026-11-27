import { Fragment } from "react";
import { hasDevanagari } from "../../lib/format";

const URL_PATTERN = /(https?:\/\/[^\s<]+[^\s<.,;:!?)"'])/g;

/* Plain update text with line breaks kept and web addresses turned into links. */
export default function PostText({ text, className = "" }) {
  if (!text) return null;
  const parts = text.split(URL_PATTERN);
  return (
    <p
      className={`whitespace-pre-line break-words ${hasDevanagari(text) ? "is-hindi" : ""} ${className}`}
      lang={hasDevanagari(text) ? "hi" : undefined}
    >
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <a
            key={i}
            href={part}
            target="_blank"
            rel="noopener noreferrer nofollow"
            className="text-navy underline decoration-line-strong underline-offset-2 hover:decoration-navy"
          >
            {part.replace(/^https?:\/\//, "")}
          </a>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        )
      )}
    </p>
  );
}
