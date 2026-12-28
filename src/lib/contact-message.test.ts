import { describe, expect, it } from "vitest";
import { LIMITS, parseContactMessage } from "@/lib/contact-message";

function form(changes: Record<string, string> = {}) {
  const data = new FormData();
  const answers = {
    topic: "topicFreelance",
    name: " Jane\nDoe ",
    email: " jane@example.com ",
    message: " Hello!\nA project. ",
    locale: "az",
    ...changes,
  };
  for (const [key, value] of Object.entries(answers)) data.set(key, value);
  return data;
}

describe("parseContactMessage", () => {
  it("tidies the answers and keeps the message's lines", () => {
    expect(parseContactMessage(form())).toEqual({
      topic: "topicFreelance",
      name: "Jane Doe",
      email: "jane@example.com",
      message: "Hello!\nA project.",
      language: "az",
    });
  });

  it("does without a name, and falls back to the site's main language", () => {
    expect(parseContactMessage(form({ name: "", locale: "xx" }))).toMatchObject({
      name: null,
      language: "en",
    });
  });

  it.each([
    ["no message", { message: "  " }],
    ["no email", { email: "" }],
    ["an email without a domain", { email: "jane@example" }],
    ["two addresses", { email: "jane@example.com,joe@example.com" }],
    ["an unknown topic", { topic: "topicSpam" }],
    ["a message that is too long", { message: "x".repeat(LIMITS.message + 1) }],
  ])("refuses %s", (_, changes) => {
    expect(parseContactMessage(form(changes))).toBeNull();
  });
});
