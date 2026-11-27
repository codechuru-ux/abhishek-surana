import useInView from "../../lib/useInView";

/*
 * Fades and slides its content in, once, when it reaches the screen. `from` is
 * up, left, right, zoom, blur, wipe, left3d, right3d or rise3d (see index.css).
 * Other props (aria-label and so on) go to the element.
 */
export default function Reveal({
  as: Tag = "div",
  from = "up",
  delay = 0,
  className = "",
  children,
  ...rest
}) {
  const [ref, seen] = useInView();
  return (
    <Tag
      ref={ref}
      data-from={from}
      className={`about-reveal ${seen ? "is-in" : ""} ${className}`}
      style={{ "--delay": `${delay}ms` }}
      {...rest}
    >
      {children}
    </Tag>
  );
}
