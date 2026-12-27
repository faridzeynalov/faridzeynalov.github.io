"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { gsap, MOTION, ScrollTrigger } from "@/lib/gsap";

/**
 * Prose read the way a debugger steps through code: the text is measured into the lines it really
 * breaks into, each gets its number, and scrolling moves the current line down through them.
 */
export function StepText({
  paragraphs,
  className,
  start = "top 62%",
  end = "bottom 48%",
}: {
  paragraphs: string[];
  className?: string;
  start?: string;
  end?: string;
}) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const media = gsap.matchMedia(root);
    media.add(MOTION, () => {
      const element = root.current!;
      const words = gsap.utils.toArray<HTMLElement>(".dx-step-word", element);
      const bar = element.querySelector<HTMLElement>(".dx-step-bar")!;
      const gutter = element.querySelector<HTMLElement>(".dx-step-gutter")!;
      let lines: { top: number; height: number; words: HTMLElement[] }[] = [];
      let current = -2;
      const measure = () => {
        lines = [];
        for (const word of words) {
          const top = word.offsetTop;
          const last = lines.at(-1);
          if (last && Math.abs(last.top - top) < 4) last.words.push(word);
          else lines.push({ top, height: word.offsetHeight, words: [word] });
        }
        gutter.replaceChildren(
          ...lines.map((line, index) => {
            const number = document.createElement("i");
            number.textContent = String(index + 1);
            number.style.top = `${line.top}px`;
            number.style.height = `${line.height}px`;
            return number;
          }),
        );
        current = -2;
      };
      const step = (progress: number) => {
        const next = Math.min(lines.length - 1, Math.floor(progress * lines.length * 1.02) - 1);
        if (next === current) return;
        current = next;
        lines.forEach((line, index) => {
          for (const word of line.words) {
            word.dataset.state = index < next ? "read" : index === next ? "now" : "next";
          }
        });
        const line = lines[Math.max(0, next)];
        bar.style.transform = `translateY(${line.top}px)`;
        bar.style.height = `${line.height}px`;
        bar.style.opacity = next < 0 ? "0" : "1";
      };
      element.dataset.stepping = "";
      measure();
      const trigger = ScrollTrigger.create({
        trigger: element,
        start,
        end,
        onUpdate: (self) => step(self.progress),
        onRefresh: (self) => {
          measure();
          step(self.progress);
        },
      });
      step(trigger.progress);
      return () => {
        delete element.dataset.stepping;
        gutter.replaceChildren();
        for (const word of words) delete word.dataset.state;
      };
    });
    return () => media.revert();
  }, [paragraphs, start, end]);

  return (
    <div ref={root} className={cn("dx-step", className)}>
      <span className="dx-step-gutter" aria-hidden />
      <span className="dx-step-bar" aria-hidden />
      {paragraphs.map((paragraph, index) => (
        <p key={index}>
          {paragraph.split(" ").map((word, i) => (
            <span key={i}>
              <span className="dx-step-word">{word}</span>{" "}
            </span>
          ))}
        </p>
      ))}
    </div>
  );
}
