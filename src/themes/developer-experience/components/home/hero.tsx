"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";
import { useProfile } from "@/data/profile";
import { Link } from "@/i18n/navigation";
import { gsap, MOTION } from "@/lib/gsap";
import { Letters } from "@/themes/developer-experience/components/letters";
import { Pulse } from "@/themes/developer-experience/world/choreography";
import { world, type FormId } from "@/themes/developer-experience/world/world";

const FORMS: FormId[] = ["source", "tower", "knot", "graph", "field", "tunnel"];

/**
 * What the 3D object is doing at this moment, as the code that would set it. The numbers are read
 * from the object itself as it is drawn, and the first line can be changed: it is the switch that
 * gives the object another form.
 */
function Readout() {
  const t = useTranslations("Dx");
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const slot = (name: string) => root.current!.querySelector<HTMLElement>(`[data-v="${name}"]`)!;
    const [form, mix, turn, scale] = ["form", "mix", "turn", "scale"].map(slot);
    const write = (element: HTMLElement, text: string) => {
      if (element.textContent !== text) element.textContent = text;
    };
    return world.read((state) => {
      write(form, `"${(state.mix > 0.5 ? state.to : state.from).split(":")[0]}"`);
      write(mix, state.mix.toFixed(2));
      write(turn, ((state.pose.ry * 180) / Math.PI).toFixed(1));
      write(scale, state.pose.scale.toFixed(2));
    });
  }, []);

  function next() {
    const now = world.pick ?? world.want.from;
    world.choose(FORMS[(FORMS.indexOf(now) + 1) % FORMS.length]);
    world.pulse();
  }

  return (
    <div ref={root} className="dx-readout dx-code">
      <button type="button" onClick={next} aria-label={t("changeForm")}>
        <span>object.form</span> = <span data-v="form">&quot;source&quot;</span>
        <i aria-hidden>{t("change")}</i>
      </button>
      <p aria-hidden>
        <span>object.mix</span> = <b data-v="mix">0.00</b>
      </p>
      <p aria-hidden>
        <span>object.turn</span> = <b data-v="turn">0.0</b>
      </p>
      <p aria-hidden>
        <span>object.scale</span> = <b data-v="scale">1.00</b>
      </p>
    </div>
  );
}

/**
 * The opening: a sentence as large as the window allows, set across the object that is made of
 * this page's own code. Letters under the pointer are selected, as they would be in an editor.
 */
export function Hero({ hasWork }: { hasWork: boolean }) {
  const t = useTranslations("Dx");
  const th = useTranslations("Home");
  const profile = useProfile();
  const section = useRef<HTMLElement>(null);
  const lines = [t("headline1"), t("headline2"), t("headline3")];

  useEffect(() => {
    const media = gsap.matchMedia(section);
    media.add(MOTION, () => {
      const timeline = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: section.current,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
          // A form chosen with the switch belongs to the opening; further on the page decides.
          onUpdate: (self) => {
            if (self.progress > 0.12 && self.progress < 0.6 && world.pick) world.choose(null);
          },
        },
      });
      const rows = gsap.utils.toArray<HTMLElement>(".dx-hero-line", section.current!);
      rows.forEach((row, index) => {
        const letters = row.querySelectorAll(".dx-letter");
        // Until it moves: the sentence comes apart letter by letter, each line its own way.
        timeline.to(
          letters,
          {
            yPercent: (i: number) => (index === 1 ? 1 : -1) * (90 + ((i * 53) % 70)),
            xPercent: (i: number) => (i - letters.length / 2) * (index === 2 ? 34 : 16),
            rotate: (i: number) => (index === 2 ? ((i * 37) % 60) - 30 : 0),
            opacity: 0,
            duration: 0.5,
            stagger: { each: 0.018, from: index === 1 ? "end" : "start" },
            ease: "power2.in",
          },
          0.06 + index * 0.05,
        );
      });
      timeline
        .to(".dx-hero-side", { opacity: 0, y: -60, duration: 0.2 }, 0.02)
        .to(".dx-hero-name", { opacity: 0, duration: 0.16 }, 0.1)
        .to({}, { duration: 0.22 });
    });
    return () => media.revert();
  }, []);

  return (
    <section ref={section} data-scene="hero" className="dx-hero" aria-labelledby="dx-hero-title">
      <Pulse />
      <div className="dx-hero-stage">
        <h1 id="dx-hero-title">
          <span className="dx-hero-name">
            {profile.name}
            <small>
              {th("roleFrontend")} / {th("roleCreative")}
            </small>
          </span>
          <span className="sr-only">: {lines.join(" ")}</span>
          <span className="dx-hero-lines" aria-hidden>
            {lines.map((line, index) => (
              <span key={index} className="dx-hero-line">
                <Letters text={line} />
              </span>
            ))}
          </span>
        </h1>
        <div className="dx-hero-side">
          <Readout />
          <div className="dx-hero-intro">
            <p>{th("intro")}</p>
            {hasWork ? (
              <a href="#work" className="dx-go">
                {th("viewWork")}
              </a>
            ) : (
              <Link href="/contact" className="dx-go">
                {th("contactTitle")}
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
