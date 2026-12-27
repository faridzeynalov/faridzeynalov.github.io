import { tokenize } from "@/themes/developer-experience/lib/tokens";

/** Lines of TypeScript, coloured. */
export function Code({ lines, className }: { lines: string[]; className?: string }) {
  return (
    <code className={className ? `dx-code ${className}` : "dx-code"}>
      {lines.map((line, index) => (
        <span key={index} className="dx-line">
          {tokenize(line).map((token, i) => (
            <span key={i} data-kind={token.kind}>
              {token.text}
            </span>
          ))}
        </span>
      ))}
    </code>
  );
}
