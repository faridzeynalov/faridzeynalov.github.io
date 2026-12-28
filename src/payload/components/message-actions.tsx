"use client";

import { useConfig, useDocumentInfo, useField, useTranslation } from "@payloadcms/ui";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

const copy = {
  az: { reply: "E-poçtla cavab yaz", subject: "Mesajınıza cavab" },
  en: { reply: "Reply by email", subject: "Re: your message" },
  ru: { reply: "Ответить по почте", subject: "Ответ на ваше сообщение" },
} as const;

/** Under a contact message: marks it as read once opened, and a button that starts a reply. */
export function MessageActions() {
  const { config } = useConfig();
  const { i18n } = useTranslation();
  const { id } = useDocumentInfo();
  const router = useRouter();
  const { value: email } = useField<string>({ path: "email" });
  const { value: language } = useField<string>({ path: "language" });
  const { value: read, setValue: setRead } = useField<boolean>({ path: "read" });
  const opened = useRef(false);
  const url = `${config.serverURL ?? ""}${config.routes.api}/contact-messages/${id}`;

  // Only on opening, so the switch can still mark the message as unread again.
  useEffect(() => {
    if (!id || opened.current || typeof read !== "boolean") return;
    opened.current = true;
    if (read) return;
    void fetch(url, {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ read: true }),
    }).then((response) => {
      if (!response.ok) return;
      setRead(true, true);
      // The count in the sidebar.
      router.refresh();
    });
  }, [id, read, router, setRead, url]);

  if (!email) return null;
  const text = copy[i18n.language as keyof typeof copy] ?? copy.en;
  // The subject is for the visitor: in the language they used the site in.
  const { subject } = copy[language as keyof typeof copy] ?? copy.en;
  return (
    <p>
      <a
        href={`mailto:${email}?subject=${encodeURIComponent(subject)}`}
        className="btn btn--style-primary btn--size-medium"
      >
        {text.reply}
      </a>
    </p>
  );
}
