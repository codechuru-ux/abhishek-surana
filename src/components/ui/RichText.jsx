import DOMPurify from "dompurify";
import { useMemo } from "react";

const EMBED = /^https:\/\/(www\.youtube\.com|www\.youtube-nocookie\.com|player\.vimeo\.com)\//;

DOMPurify.addHook("uponSanitizeElement", (node, data) => {
  if (data.tagName === "iframe" && !EMBED.test(node.getAttribute("src") || "")) node.remove();
});

DOMPurify.addHook("afterSanitizeAttributes", (node) => {
  if (node.tagName === "A" && /^https?:/i.test(node.getAttribute("href") || "")) {
    node.setAttribute("target", "_blank");
    node.setAttribute("rel", "noopener noreferrer");
  }
});

const CONFIG = {
  ADD_TAGS: ["iframe"],
  ADD_ATTR: ["allow", "allowfullscreen", "target"],
  ALLOWED_URI_REGEXP: /^(?:https?:|mailto:|\/(?!\/))/i,
};

/* Rich text is sanitised on the server and again here before rendering. */
export default function RichText({ html, className = "" }) {
  const clean = useMemo(() => DOMPurify.sanitize(html || "", CONFIG), [html]);
  if (!clean.trim()) return null;
  return <div className={`prose ${className}`} dangerouslySetInnerHTML={{ __html: clean }} />;
}
