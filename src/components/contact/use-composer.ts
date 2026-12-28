import { useTranslations } from "next-intl";
import { useState } from "react";

export const TOPICS = [
  "topicRole",
  "topicFreelance",
  "topicRedesign",
  "topicAi",
  "topicHi",
] as const;
export type Topic = (typeof TOPICS)[number];

/**
 * The contact form's state, for either design: it builds a ready-to-send email and opens it in
 * the visitor's mail app (mailto:). Nothing is sent from this site.
 */
export function useComposer(email: string) {
  const t = useTranslations("Composer");
  const [topic, setTopic] = useState<Topic>(TOPICS[1]);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");

  function compose() {
    const subject = `${t(topic)}${name ? ` — ${name}` : ""}`;
    const body = message || `${t("greeting")}\n\n`;
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  return { topic, setTopic, name, setName, message, setMessage, compose };
}
