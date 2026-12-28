"use server";

import config from "@payload-config";
import { getPayload } from "payload";
import { parseContactMessage } from "@/lib/contact-message";

export type SendResult = "sent" | "invalid" | "error";

/**
 * The contact form: saves the message to the admin panel's inbox, which also emails it to me (see
 * payload/collections/contact-messages.ts).
 */
export async function sendContactMessage(form: FormData): Promise<SendResult> {
  // A field people don't see: only bots fill it in. They are told it worked.
  if (form.get("website")) return "sent";
  const data = parseContactMessage(form);
  if (!data) return "invalid";
  try {
    const payload = await getPayload({ config });
    await payload.create({ collection: "contact-messages", data });
    return "sent";
  } catch (error) {
    console.error("Contact message not saved", error);
    return "error";
  }
}
