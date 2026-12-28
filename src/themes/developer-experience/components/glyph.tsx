import { glyph } from "@/themes/developer-experience/lib/glyph";

export function Glyph({ slug }: { slug: string }) {
  return (
    <svg viewBox="0 0 40 40" className="dx-glyph" aria-hidden>
      {glyph(slug).map((bar, index) => (
        <rect
          key={index}
          x={bar.x - bar.length / 2}
          y={bar.y - 0.9}
          width={bar.length}
          height={1.8}
          transform={`rotate(${bar.turn} ${bar.x} ${bar.y})`}
        />
      ))}
    </svg>
  );
}
