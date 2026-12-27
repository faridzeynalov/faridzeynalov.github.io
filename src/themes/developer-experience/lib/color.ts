/**
 * A project's own colour, made to work as light on near-black: colours too dark or too grey for
 * that give way to the theme's lime.
 */
export function litColor(hex: string) {
  const match = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!match) return "#c8f542";
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(match[1].slice(i, i + 2), 16) / 255);
  const [max, min] = [Math.max(r, g, b), Math.min(r, g, b)];
  const chroma = max - min;
  if (chroma < 0.12) return "#c8f542";
  let hue =
    max === r ? ((g - b) / chroma) % 6 : max === g ? (b - r) / chroma + 2 : (r - g) / chroma + 4;
  hue = Math.round((hue * 60 + 360) % 360);
  // Blues look darker than yellows at the same lightness.
  const lightness = hue > 215 && hue < 290 ? 74 : hue > 345 || hue < 20 ? 68 : 64;
  return `hsl(${hue}, 82%, ${lightness}%)`;
}
