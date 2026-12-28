import { useTranslations } from "next-intl";
import { useState, useTransition } from "react";
import { sendContactMessage, type SendResult } from "@/components/contact/actions";
import { TOPICS, type Topic } from "@/data/contact-topics";
import { useAppLocale } from "@/i18n/use-app-locale";

export { TOPICS };

/**
 * The contact form's state, for either design. It sends the message to the site, which keeps it in
 * the admin panel and emails it to me; `mailto` is the way out when that fails.
 */
export function useComposer(email: string) {
  const t = useTranslations("Composer");
  const locale = useAppLocale();
  const [topic, setTopic] = useState<Topic>(TOPICS[1]);
  const [name, setName] = useState("");
  const [from, setFrom] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<SendResult | null>(null);
  const [sending, startSending] = useTransition();

  /** Sends the form as it stands: its fields are named after what parseContactMessage reads. */
  function send(form: HTMLFormElement) {
    if (sending) return;
    const data = new FormData(form);
    data.set("locale", locale);
    setStatus(null);
    startSending(async () => {
      const result = await sendContactMessage(data).catch((): SendResult => "error");
      setStatus(result);
      if (result === "sent") setMessage("");
    });
  }

  /** Back to an empty form for another message. */
  const again = () => setStatus(null);

  const subject = `${t(topic)}${name ? ` — ${name}` : ""}`;
  const mailto = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;

  return {
    topic,
    setTopic,
    name,
    setName,
    from,
    setFrom,
    message,
    setMessage,
    status,
    sending,
    send,
    again,
    mailto,
  };
}
