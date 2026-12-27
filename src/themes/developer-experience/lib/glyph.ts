/** A small drawing for a project, grown from its address like its 3D form: 7 bars around a ring. */
export function glyph(slug: string) {
  let h = 2166136261;
  for (const letter of slug) h = Math.imul(h ^ letter.codePointAt(0)!, 16777619);
  const bits = h >>> 0;
  const sides = 5 + (bits % 6);
  const twist = ((bits >>> 4) % 60) - 30;
  return Array.from({ length: sides }, (_, i) => {
    const angle = (i / sides) * Math.PI * 2;
    const radius = 7 + ((bits >>> (i * 2 + 3)) & 3) * 1.9;
    const length = 5 + ((bits >>> (i + 7)) & 3) * 2.4;
    return {
      x: +(20 + Math.cos(angle) * radius).toFixed(2),
      y: +(20 + Math.sin(angle) * radius).toFixed(2),
      length,
      turn: +((angle * 180) / Math.PI + twist + 90).toFixed(1),
    };
  });
}
