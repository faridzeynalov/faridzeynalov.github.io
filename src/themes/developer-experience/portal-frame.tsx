import { Choreography } from "@/themes/developer-experience/world/choreography";
import type { Cue } from "@/themes/developer-experience/world/world";
import type { PortalFrameProps } from "@/themes/types";

const cues: Cue[] = [
  {
    scene: "portal",
    at: 0,
    form: "field",
    x: 0.2,
    y: 0.2,
    scale: 1.2,
    rx: 0.5,
    ry: 0.5,
    light: 0.4,
    narrow: { x: 0, light: 0.25 },
  },
];

/** The portal works the same in both designs; here it is set in this one's type and colours. */
export function PortalFrame({
  eyebrow,
  title,
  accent,
  description,
  aside,
  children,
}: PortalFrameProps) {
  return (
    <div className="dx-portal" data-scene="portal">
      <Choreography cues={cues} />
      <header>
        <p className="dx-when">{eyebrow}</p>
        <h1>
          {title} {accent}
        </h1>
        {description && <p>{description}</p>}
        {aside}
      </header>
      {children}
    </div>
  );
}
