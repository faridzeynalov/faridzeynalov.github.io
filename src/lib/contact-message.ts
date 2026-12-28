import { hasLocale } from "next-intl";
import { TOPICS, type Topic } from "@/data/contact-topics";
import { routing, type Locale } from "@/i18n/routing";

/** The longest each answer may be, in the form and in the database alike. */
export const LIMITS = { name: 120, email: 254, message: 5000 } as const;

export interface ContactMessageInput {
  topic: Topic;
  name: string | null;
  email: string;
  message: string;
  language: Locale;
}

/** Checks what the contact form sent; null when something is missing, too long or made up. */
export function parseContactMessage(form: FormData): ContactMessageInput | null {
  const text = (key: string) => {
    const value = form.get(key);
    return typeof value === "string" ? value.trim() : "";
  };
  const topic = TOPICS.find((option) => option === text("topic"));
  // One line: the name ends up in the email's subject.
  const name = text("name").replace(/\s+/g, " ");
  const email = text("email");
  const message = text("message");
  const language = text("locale");
  if (!topic || !message) return null;
  if (!/^[^\s@<>,;:"]+@[^\s@<>,;:"]+\.[^\s@<>,;:"]+$/.test(email)) return null;
  if (name.length > LIMITS.name || email.length > LIMITS.email || message.length > LIMITS.message)
    return null;
  return {
    topic,
    name: name || null,
    email,
    message,
    language: hasLocale(routing.locales, language) ? language : routing.defaultLocale,
  };
}
