"use client";

import { useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Pulls its content a little towards the pointer while it's over it, and lets go when it leaves.
 * Only for a fine pointer without reduced motion; elsewhere it's a plain wrapper.
 */
export function Magnetic({
  children,
  className,
  strength = 0.3,
}: {
  children: ReactNode;
  className?: string;
  strength?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const active = () =>
    window.matchMedia("(pointer: fine)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  return (
    <span
      ref={ref}
      className={cn("inline-block transition-transform duration-500 ease-out-expo", className)}
      onPointerMove={(event) => {
        const el = ref.current;
        if (!el || !active()) return;
        const box = el.getBoundingClientRect();
        const x = (event.clientX - (box.left + box.width / 2)) * strength;
        const y = (event.clientY - (box.top + box.height / 2)) * strength;
        el.style.transitionDuration = "150ms";
        el.style.transform = `translate(${x}px, ${y}px)`;
      }}
      onPointerLeave={() => {
        const el = ref.current;
        if (!el) return;
        el.style.transitionDuration = "";
        el.style.transform = "";
      }}
    >
      {children}
    </span>
  );
}
