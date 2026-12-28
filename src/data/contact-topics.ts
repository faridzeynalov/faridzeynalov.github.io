/** What a message from the contact form can be about; each is a key of the "Composer" texts. */
export const TOPICS = [
  "topicRole",
  "topicFreelance",
  "topicRedesign",
  "topicAi",
  "topicHi",
] as const;
export type Topic = (typeof TOPICS)[number];
