export type TokenKind =
  "keyword" | "name" | "call" | "string" | "number" | "comment" | "mark" | "space";

export interface Token {
  text: string;
  kind: TokenKind;
}

const PATTERN =
  /(\/\/.*$)|("[^"]*"|`[^`]*`|'[^']*')|\b(import|from|export|const|let|return|function|for|of|if|new|await|async|type|default|in)\b|(\d+(?:\.\d+)?)|([\p{L}_$][\p{L}\p{N}_$]*)(?=\()|([\p{L}_$][\p{L}\p{N}_$]*)|(\s+)|([^\s\p{L}\p{N}])/gu;
const KINDS: TokenKind[] = [
  "comment",
  "string",
  "keyword",
  "number",
  "call",
  "name",
  "space",
  "mark",
];

/** Splits one line of TypeScript into coloured pieces: enough for the site's own short fragments. */
export function tokenize(line: string): Token[] {
  return [...line.matchAll(PATTERN)].map((match) => ({
    text: match[0],
    kind: KINDS[match.slice(1).findIndex((group) => group !== undefined)],
  }));
}

/**
 * The code the 3D object is made of: every bar of its first form is one word of these lines. They
 * are the function that lays that form out (world/forms.ts), shortened.
 */
export const SOURCE = `import { tokenize } from "../lib/tokens";

// The object is this function, one bar per word.
export function source(count: number) {
  const form = empty(count);
  let i = 0;
  for (let layer = 0; i < count; layer++) {
    const depth = -layer * 0.62;
    for (const [row, line] of lines.entries()) {
      let column = 0;
      for (const { text, kind } of tokenize(line)) {
        if (kind !== "space" && i < count) {
          form.place(i, {
            x: (column + text.length / 2) * CELL,
            y: (lines.length / 2 - row) * LINE,
            z: depth,
            size: [text.length * CELL, 0.09, 0.05],
          });
          form.paint(i, layer === 0 ? kind : "dim");
          i++;
        }
        column += text.length;
      }
    }
  }
  return form;
}`.split("\n");
