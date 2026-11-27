/* A titled page section with consistent spacing. */
export default function Section({ id, title, eyebrow, children, className = "" }) {
  return (
    <section id={id} aria-labelledby={id ? `${id}-title` : undefined} className={`scroll-mt-20 ${className}`}>
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      {title && (
        <h2 id={id ? `${id}-title` : undefined} className="mt-1 text-2xl">
          {title}
        </h2>
      )}
      <div className={title ? "mt-6" : ""}>{children}</div>
    </section>
  );
}
