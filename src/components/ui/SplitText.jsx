import { Fragment } from "react";
import { hasDevanagari } from "../../lib/format";

/*
 * Heading text that rises in letter by letter. Screen readers get the plain
 * text. Devanagari is animated word by word so conjuncts stay intact.
 */
export default function SplitText({ text = "", delay = 0, stagger = 35 }) {
  const byWord = hasDevanagari(text);
  const words = text.split(" ");
  let i = 0;
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, w) => (
          <Fragment key={w}>
            {w > 0 && " "}
            <span className="inline-block whitespace-nowrap">
              {(byWord ? [word] : [...word]).map((part, c) => (
                <span
                  key={c}
                  className="split-letter"
                  style={{ animationDelay: `${delay + i++ * stagger}ms` }}
                >
                  {part}
                </span>
              ))}
            </span>
          </Fragment>
        ))}
      </span>
    </>
  );
}
