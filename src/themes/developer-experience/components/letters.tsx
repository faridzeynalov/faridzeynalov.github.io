import type { CSSProperties } from "react";

/** Text split into words and letters for animation; screen readers get `text` elsewhere. */
export function Letters({ text }: { text: string }) {
  let index = 0;
  return (
    <span aria-hidden>
      {text.split(" ").map((word, w) => (
        <span key={w}>
          {w > 0 && " "}
          <span className="dx-word">
            {Array.from(word).map((letter, i) => (
              <span key={i} className="dx-letter" style={{ "--i": index++ } as CSSProperties}>
                {letter}
              </span>
            ))}
          </span>
        </span>
      ))}
    </span>
  );
}
