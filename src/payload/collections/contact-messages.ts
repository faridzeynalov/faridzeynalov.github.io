import type { CollectionAfterChangeHook, CollectionConfig } from "payload";
import { TOPICS, type Topic } from "@/data/contact-topics";
import { owner } from "@/data/owner";
import { LIMITS } from "@/lib/contact-message";
import { siteUrl } from "@/lib/site";
import { isAdmin } from "@/payload/access";
import { contactEmail } from "@/payload/email";
import { groups, l, toggleField, type Label } from "@/payload/fields";

const topics: Record<Topic, Label> = {
  topicRole: l("İş təklifi", "Full-time role", "Работа в штате"),
  topicFreelance: l("Frilans layihə", "Freelance project", "Фриланс-проект"),
  topicRedesign: l("Saytın yenilənməsi", "Website redesign", "Редизайн сайта"),
  topicAi: l("AI funksiyası", "AI feature", "ИИ-функция"),
  topicHi: l("Sadəcə salam", "Just saying hi", "Просто поздороваться"),
};

/** Emails after this many in an hour are held back, so a flood can't use up Resend's quota. */
const EMAILS_PER_HOUR = 20;

/** Emails me the message. It is already saved, so a failed email only gets logged. */
const notify: CollectionAfterChangeHook = async ({ doc, operation, req }) => {
  if (operation !== "create") return doc;
  try {
    const { totalDocs } = await req.payload.count({
      collection: "contact-messages",
      where: { createdAt: { greater_than: new Date(Date.now() - 3_600_000).toISOString() } },
      req,
    });
    if (totalDocs > EMAILS_PER_HOUR) {
      req.payload.logger.warn({ msg: "Contact email held back: too many this hour" });
      return doc;
    }
    const settings = await req.payload.findGlobal({ slug: "site-settings", depth: 0, req });
    await req.payload.sendEmail({
      to: settings.email || owner.email,
      // "Reply" in the mail app answers the visitor.
      replyTo: doc.email,
      ...contactEmail({
        topic: topics[doc.topic as Topic].az,
        name: doc.name,
        email: doc.email,
        message: doc.message,
        href: `${siteUrl}/admin/collections/contact-messages/${doc.id}`,
      }),
    });
  } catch (error) {
    req.payload.logger.warn({ msg: "Contact email not sent", err: error });
  }
  return doc;
};

/**
 * Messages from the contact page. Only the site itself adds them (components/contact/actions.ts),
 * and what a visitor wrote can't be edited; opening a message marks it as read.
 */
export const ContactMessages: CollectionConfig = {
  slug: "contact-messages",
  labels: {
    singular: l("Mesaj", "Message", "Сообщение"),
    plural: l("Mesajlar", "Messages", "Сообщения"),
  },
  admin: {
    group: groups.inbox,
    useAsTitle: "email",
    defaultColumns: ["email", "name", "topic", "message", "read", "createdAt"],
    listSearchableFields: ["email", "name", "message"],
    description: l(
      "Əlaqə səhifəsindən göndərilən mesajlar.",
      "Messages sent from the contact page.",
      "Сообщения со страницы контактов.",
    ),
  },
  defaultSort: "-createdAt",
  // Nothing here is written by two people at once.
  lockDocuments: false,
  access: { read: isAdmin, create: () => false, update: isAdmin, delete: isAdmin },
  hooks: { afterChange: [notify] },
  fields: [
    {
      type: "row",
      fields: [
        {
          name: "name",
          label: l("Ad", "Name", "Имя"),
          type: "text",
          maxLength: LIMITS.name,
          access: { update: () => false },
        },
        {
          name: "email",
          label: l("E-poçt", "Email", "Почта"),
          type: "email",
          required: true,
          access: { update: () => false },
        },
      ],
    },
    {
      name: "topic",
      label: l("Mövzu", "Topic", "Тема"),
      type: "select",
      required: true,
      options: TOPICS.map((value) => ({ value, label: topics[value] })),
      access: { update: () => false },
    },
    {
      name: "message",
      label: l("Mesaj", "Message", "Сообщение"),
      type: "textarea",
      required: true,
      maxLength: LIMITS.message,
      admin: { rows: 10 },
      access: { update: () => false },
    },
    {
      name: "actions",
      type: "ui",
      admin: {
        disableListColumn: true,
        components: { Field: "/payload/components/message-actions#MessageActions" },
      },
    },
    { ...toggleField("read", l("Oxunub", "Read", "Прочитано"), false), index: true },
    {
      name: "language",
      label: l("Saytın dili", "Site language", "Язык сайта"),
      type: "select",
      options: [
        { value: "az", label: "Azərbaycanca" },
        { value: "en", label: "English" },
        { value: "ru", label: "Русский" },
      ],
      admin: { position: "sidebar" },
      access: { update: () => false },
    },
  ],
};
