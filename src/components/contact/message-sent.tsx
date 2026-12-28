"use client";

import { useTranslations } from "next-intl";
import { useSentPanel } from "@/components/contact/use-sent-panel";
import { Button } from "@/components/ui/button";

/** In the form's place once the message is sent: a tick that draws itself, and what comes next. */
export function MessageSent({ to, onAgain }: { to: string; onAgain: () => void }) {
  const t = useTranslations("Composer");
  const panel = useSentPanel<HTMLDivElement>();
  return (
    <div ref={panel} className="message-sent flex flex-col items-start self-center [grid-area:1/1]">
      <svg viewBox="0 0 96 96" fill="none" stroke="currentColor" aria-hidden className="size-24">
        <circle cx="48" cy="48" r="46" pathLength="1" />
        <path d="M30 49.5 43 62l24-27" pathLength="1" strokeWidth="2" />
      </svg>
      <h2 tabIndex={-1} className="mt-10 text-4xl leading-tight outline-none md:text-6xl">
        {t("sentTitle")}
      </h2>
      <p className="mt-6 max-w-md text-lg text-fg-muted">
        {t.rich("sentText", {
          email: to,
          strong: (text) => <strong className="font-normal break-words text-fg">{text}</strong>,
        })}
      </p>
      <Button type="button" size="lg" onClick={onAgain} className="mt-10 h-14 px-8 text-base">
        {t("another")}
      </Button>
    </div>
  );
}
