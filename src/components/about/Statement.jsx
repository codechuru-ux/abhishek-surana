import useInView from "../../lib/useInView";
import { STATEMENT, STATEMENT_HIGHLIGHTS } from "../../data/journey";

/* A large statement that lights up word by word. */
export default function Statement() {
  const [ref, seen] = useInView("0px 0px -20% 0px");
  return (
    <p
      ref={ref}
      className={`about-statement mx-auto mt-20 max-w-4xl px-5 text-center font-serif text-2xl font-bold leading-snug sm:text-4xl md:mt-28 ${seen ? "is-in" : ""}`}
    >
      {STATEMENT.split(" ").map((word, i) => (
        <span
          key={i}
          className={STATEMENT_HIGHLIGHTS.includes(word) ? "is-key" : undefined}
          style={{ "--delay": `${i * 70}ms` }}
        >
          {word}{" "}
        </span>
      ))}
    </p>
  );
}
