"use client";

import { Send } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId } from "react";
import { Magnetic } from "@/components/contact/magnetic";
import { MessageSent } from "@/components/contact/message-sent";
import { Honeypot, SendStatus } from "@/components/contact/send-status";
import { TOPICS, useComposer } from "@/components/contact/use-composer";
import { Button } from "@/components/ui/button";
import { LIMITS } from "@/lib/contact-message";
import { cn } from "@/lib/utils";

/**
 * The contact form. The message goes to the admin panel and to my email (see use-composer.ts).
 */
export function MessageComposer({ email }: { email: string }) {
  const t = useTranslations("Composer");
  const composer = useComposer(email);
  const { topic, setTopic, name, setName, from, setFrom, message, setMessage, sending } = composer;
  const nameId = useId();
  const emailId = useId();
  const messageId = useId();
  const noteId = useId();

  const sent = composer.status === "sent";

  // Once sent, the form stays underneath, out of reach: the page keeps its height.
  return (
    <div
      data-file="message.md"
      className="relative grid rounded-3xl border border-border bg-bg-elevated p-6 md:p-10 classic:rounded-none classic:border-x-0 classic:border-b-0 classic:bg-transparent classic:px-0 md:classic:px-0 dev:pt-14 dev:md:pt-18"
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          composer.send(event.currentTarget);
        }}
        aria-describedby={noteId}
        inert={sent}
        className={cn("[grid-area:1/1]", sent && "invisible")}
      >
        <fieldset>
          <legend className="font-mono text-xs text-fg-subtle uppercase">{t("topic")}</legend>
          <div className="mt-4 flex flex-wrap gap-2">
            {TOPICS.map((option) => {
              const selected = option === topic;
              return (
                <label
                  key={option}
                  className={cn(
                    "relative cursor-pointer rounded-pill border px-4 py-2 text-sm transition-[background-color,border-color,color] duration-300 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring",
                    selected
                      ? "border-transparent bg-fg text-bg"
                      : "border-border text-fg-muted hover:border-border-strong hover:text-fg",
                  )}
                >
                  <input
                    type="radio"
                    name="topic"
                    value={option}
                    checked={selected}
                    onChange={() => setTopic(option)}
                    className="sr-only"
                  />
                  {t(option)}
                </label>
              );
            })}
          </div>
        </fieldset>

        <div className="mt-8">
          <label htmlFor={nameId} className="font-mono text-xs text-fg-subtle uppercase">
            {t("name")} <span className="normal-case">{t("optional")}</span>
          </label>
          <input
            id={nameId}
            name="name"
            maxLength={LIMITS.name}
            value={name}
            onChange={(event) => setName(event.target.value)}
            autoComplete="name"
            className="mt-2 w-full border-b border-border-strong bg-transparent py-3 text-lg outline-none placeholder:text-fg-subtle focus:border-accent"
            placeholder={t("namePlaceholder")}
          />
        </div>

        <div className="mt-8">
          <label htmlFor={emailId} className="font-mono text-xs text-fg-subtle uppercase">
            {t("yourEmail")}
          </label>
          <input
            id={emailId}
            name="email"
            type="email"
            required
            maxLength={LIMITS.email}
            value={from}
            onChange={(event) => setFrom(event.target.value)}
            autoComplete="email"
            className="mt-2 w-full border-b border-border-strong bg-transparent py-3 text-lg outline-none placeholder:text-fg-subtle focus:border-accent"
            placeholder={t("emailPlaceholder")}
          />
        </div>

        <div className="mt-8">
          <label htmlFor={messageId} className="font-mono text-xs text-fg-subtle uppercase">
            {t("message")}
          </label>
          <textarea
            id={messageId}
            name="message"
            required
            maxLength={LIMITS.message}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            rows={5}
            className="mt-2 w-full resize-y border-b border-border-strong bg-transparent py-3 text-lg outline-none placeholder:text-fg-subtle focus:border-accent"
            placeholder={t("messagePlaceholder")}
          />
        </div>

        <Honeypot />
        <div className="mt-10 flex flex-wrap items-center justify-between gap-6">
          <SendStatus
            id={noteId}
            status={composer.status}
            email={email}
            mailto={composer.mailto}
            className="max-w-xs text-sm text-fg-subtle data-[status]:text-fg"
          />
          <Magnetic>
            <Button type="submit" size="lg" disabled={sending} className="h-14 px-8 text-base">
              {sending ? t("sending") : t("send")}
              <Send aria-hidden />
            </Button>
          </Magnetic>
        </div>
      </form>
      {sent && <MessageSent to={from} onAgain={composer.again} />}
    </div>
  );
}
