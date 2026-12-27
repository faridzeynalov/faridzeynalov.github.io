import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

export type CharOrder = "start" | "end" | "centre" | "edges" | "scatter";

/** Each letter's place in the queue: which of them moves first gives a name its own gesture. */
function placeOf(index: number, count: number, order: CharOrder) {
  const middle = (count - 1) / 2;
  switch (order) {
    case "end":
      return count - 1 - index;
    case "centre":
      return Math.abs(index - middle) * 1.4;
    case "edges":
      return (middle - Math.abs(index - middle)) * 1.4;
    case "scatter":
      return (index * 7) % Math.max(count, 1);
    default:
      return index;
  }
}

/**
 * Text cut into letters, each carrying its place in the queue as --i. Purely visual: the caller
 * gives the readable text to assistive technology.
 */
export function Chars({
  text,
  order = "start",
  className,
}: {
  text: string;
  order?: CharOrder;
  className?: string;
}) {
  const count = [...text.replaceAll(" ", "")].length;
  let index = 0;
  return (
    <span className={cn("chars", className)} aria-hidden>
      {text.split(" ").map((word, w) => (
        <span key={w} className="chars-word">
          {[...word].map((char, c) => (
            <span
              key={c}
              className="char"
              style={{ "--i": placeOf(index++, count, order) } as CSSProperties}
            >
              {char}
            </span>
          ))}
        </span>
      ))}
    </span>
  );
}
