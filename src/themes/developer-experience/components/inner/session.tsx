"use client";

import { useTranslations } from "next-intl";
import { useEffect, useId, useRef } from "react";
import { TOPICS, useComposer } from "@/components/contact/use-composer";
import { gsap, MOTION } from "@/lib/gsap";
import { world } from "@/themes/developer-experience/world/world";

/** The contact form as a session at a prompt: three questions, each answered on its own line. */
export function Session({ email }: { email: string }) {
  const t = useTranslations("Composer");
  const { topic, setTopic, name, setName, message, setMessage, compose } = useComposer(email);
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

  return (
    <form
      ref={form}
      className="dx-session"
      aria-describedby={`${id}-note`}
      onSubmit={(event) => {
        event.preventDefault();
        world.pulse();
        compose();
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
          value={name}
          onChange={(event) => setName(event.target.value)}
          autoComplete="name"
          placeholder={t("namePlaceholder")}
        />
      </div>
      <div className="dx-ask">
        <label htmlFor={`${id}-message`}>{t("message")}</label>
        <textarea
          id={`${id}-message`}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          rows={4}
          placeholder={t("messagePlaceholder")}
        />
      </div>
      <div className="dx-ask dx-ask-send">
        <button type="submit" className="dx-go">
          {t("submit")}
        </button>
        <p id={`${id}-note`}>{t("note")}</p>
      </div>
    </form>
  );
}
