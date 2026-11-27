const NETWORKS = [
  ["twitter", "X"],
  ["linkedin", "LinkedIn"],
  ["instagram", "Instagram"],
  ["facebook", "Facebook"],
  ["youtube", "YouTube"],
  ["website", "Website"],
];

export default function SocialLinks({ links, className = "" }) {
  const items = NETWORKS.filter(([key]) => links?.[key]);
  if (!items.length) return null;
  return (
    <ul className={`flex flex-wrap gap-x-1 ${className}`} aria-label="Social profiles">
      {items.map(([key, label]) => (
        <li key={key}>
          <a
            href={links[key]}
            target="_blank"
            rel="noopener noreferrer me"
            className="inline-flex min-h-11 items-center px-3 text-sm font-semibold underline decoration-current/30 underline-offset-4 opacity-80 transition-opacity hover:decoration-current hover:opacity-100"
          >
            {label}
          </a>
        </li>
      ))}
    </ul>
  );
}
