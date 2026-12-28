"use client";

import { useTranslations } from "next-intl";
import { useEffect, useId, useRef } from "react";
import { Honeypot, SendStatus } from "@/components/contact/send-status";
import { TOPICS, useComposer } from "@/components/contact/use-composer";
import { LIMITS } from "@/lib/contact-message";
import { gsap, MOTION } from "@/lib/gsap";
import { Sent } from "@/themes/developer-experience/components/inner/sent";
import { world } from "@/themes/developer-experience/world/world";

/** The contact form as a session at a prompt: four questions, each answered on its own line. */
export function Session({ email }: { email: string }) {
  const t = useTranslations("Composer");
  const composer = useComposer(email);
  const { topic, setTopic, name, setName, from, setFrom, message, setMessage, sending } = composer;
  const id = useId();
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const media = gsap.matchMedia(form);
    media.add(MOTION, () => {
      gsap.from(".dx-ask", {
        clipPath: "inset(0 100% 0 0)",
        duration: 0.9,
        ease: "steps(24)",
        stagger: 0.22,
        clearProps: "clipPath",
        scrollTrigger: { trigger: form.current, start: "top 82%" },
      });
    });
    return () => media.revert();
  }, []);

  const sent = composer.status === "sent";

  // Once sent, the form stays underneath, out of reach: the page keeps its height.
  return (
    <div className="dx-session-stage">
      <form
        ref={form}
        className="dx-session"
        inert={sent}
        aria-describedby={`${id}-note`}
        onSubmit={(event) => {
          event.preventDefault();
          world.pulse();
          composer.send(event.currentTarget);
        }}
      >
        <fieldset className="dx-ask">
          <legend>{t("topic")}</legend>
          <div className="dx-options">
            {TOPICS.map((option) => (
              <label key={option} data-on={option === topic || undefined}>
                <input
                  type="radio"
                  name="topic"
                  value={option}
                  checked={option === topic}
                  onChange={() => setTopic(option)}
                  className="sr-only"
                />
                {t(option)}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="dx-ask">
          <label htmlFor={`${id}-name`}>
            {t("name")} <small>{t("optional")}</small>
          </label>
          <input
            id={`${id}-name`}
            name="name"
            maxLength={LIMITS.name}
            value={name}
            onChange={(event) => setName(event.target.value)}
            autoComplete="name"
            placeholder={t("namePlaceholder")}
          />
        </div>
        <div className="dx-ask">
          <label htmlFor={`${id}-email`}>{t("yourEmail")}</label>
          <input
            id={`${id}-email`}
            name="email"
            type="email"
            required
            maxLength={LIMITS.email}
            value={from}
            onChange={(event) => setFrom(event.target.value)}
            autoComplete="email"
            placeholder={t("emailPlaceholder")}
          />
        </div>
        <div className="dx-ask">
          <label htmlFor={`${id}-message`}>{t("message")}</label>
          <textarea
            id={`${id}-message`}
            name="message"
            required
            maxLength={LIMITS.message}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            rows={4}
            placeholder={t("messagePlaceholder")}
          />
        </div>
        <Honeypot />
        <div className="dx-ask dx-ask-send">
          <button type="submit" disabled={sending} className="dx-go">
            {sending ? t("sending") : t("send")}
          </button>
          <SendStatus
            id={`${id}-note`}
            status={composer.status}
            email={email}
            mailto={composer.mailto}
          />
        </div>
      </form>
      {sent && <Sent to={from} onAgain={composer.again} />}
    </div>
  );
}
