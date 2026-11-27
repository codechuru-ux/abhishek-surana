import { Link } from "react-router-dom";

const VARIANTS = {
  primary: "bg-navy text-on-navy hover:bg-navy-deep border border-navy",
  secondary: "bg-surface text-ink border border-line-strong hover:border-ink",
  ghost: "text-ink hover:bg-sunk border border-transparent",
  danger: "bg-surface text-danger border border-line-strong hover:border-danger",
  /* For use on the deep hero/footer band. */
  light: "bg-on-deep text-deep border border-on-deep hover:bg-white",
  outlineLight: "text-on-deep border border-white/30 hover:border-white hover:bg-white/5",
};

const SIZES = {
  md: "min-h-11 px-4 text-sm",
  sm: "min-h-9 px-3 text-xs",
};

export const buttonClass = (variant = "primary", size = "md", extra = "") =>
  `inline-flex items-center justify-center gap-2 rounded-md font-semibold no-underline transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-55 ${VARIANTS[variant]} ${SIZES[size]} ${extra}`;

export default function Button({ variant, size, className = "", to, href, children, ...props }) {
  const cls = buttonClass(variant, size, className);
  if (to)
    return (
      <Link to={to} className={cls} {...props}>
        {children}
      </Link>
    );
  if (href)
    return (
      <a href={href} className={cls} {...props}>
        {children}
      </a>
    );
  return (
    <button type="button" className={cls} {...props}>
      {children}
    </button>
  );
}
