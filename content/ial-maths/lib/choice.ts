// Choice answers for the A Level templates: the first text is the right one; ids are the option's own words.
import type { ChoiceSpec, GapsSpec } from "@/features/marking/types";

const slug = (t: string) => t.toLowerCase().replace(/\\frac/g, " ").replace(/\\ge/g, " at least ").replace(/\\le/g, " at most ").replace(/</g, " less than ").replace(/>/g, " more than ")
  .replace(/=/g, " equals ").replace(/\+/g, " plus ").replace(/ - /g, " minus ").replace(/[\\]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
export const choiceOf = (texts: string[]): ChoiceSpec => ({ type: "choice", options: texts.map((text) => ({ id: slug(text), text })), answer: slug(texts[0]) });

/** Gaps in a short proof that all pick from one word list. */
export const gapsOf = (text: string, words: string[], answers: string[]): GapsSpec => ({
  type: "gaps", text, words: { words }, gaps: answers.map((a, i) => ({ id: `g${i + 1}`, words: "words", answer: [a] }))
});
