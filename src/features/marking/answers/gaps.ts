import { wrong, type CheckResult, type GapsSpec } from "@/features/marking/types";

/**
 * Choosing words for a sentence (M-15): each gap is filled from a fixed word list, which
 * several gaps may share; a word may fill more than one gap. Marked gap by gap (`regions`),
 * so the `regions` rule gives a mark per gap or Pearson's bands.
 */

/** A gap in the text: [[id]]. */
export const GAP = /\[\[([a-z0-9]+(?:-[a-z0-9]+)*)\]\]/g;

/** The text split into plain pieces and gap ids, in order. */
export function gapPieces(text: string): Array<{ text: string } | { gap: string }> {
  const out: Array<{ text: string } | { gap: string }> = [];
  let at = 0;
  for (const m of text.matchAll(GAP)) {
    if (m.index! > at) out.push({ text: text.slice(at, m.index) });
    out.push({ gap: m[1] });
    at = m.index! + m[0].length;
  }
  if (at < text.length) out.push({ text: text.slice(at) });
  return out;
}

const norm = (s: string) => s.normalize("NFKC").toLowerCase().replace(/\s+/g, " ").trim();

export function validateGaps(spec: GapsSpec): string[] {
  const problems: string[] = [];
  const inText = [...spec.text.matchAll(GAP)].map((m) => m[1]);
  const ids = spec.gaps.map((g) => g.id);
  if (spec.gaps.length === 0) problems.push("needs at least one gap");
  if (new Set(ids).size !== ids.length) problems.push("gap ids must be different");
  if (new Set(inText).size !== inText.length) problems.push("each gap may appear in the text only once");
  for (const id of ids) if (!inText.includes(id)) problems.push(`gap ${id} isn't in the text as [[${id}]]`);
  for (const id of inText) if (!ids.includes(id)) problems.push(`the text has [[${id}]] but there is no such gap`);
  if (/\[\[|\]\]/.test(spec.text.replace(GAP, ""))) problems.push("gap markers look like [[id]], with id lowercase words joined by -");
  for (const [name, list] of Object.entries(spec.words)) {
    if (list.length < 2) problems.push(`word list ${name} needs at least two words`);
    if (new Set(list.map(norm)).size !== list.length) problems.push(`word list ${name} has a word twice`);
  }
  for (const gap of spec.gaps) {
    const list = spec.words[gap.words];
    if (!list) {
      problems.push(`gap ${gap.id} uses word list ${gap.words}, which doesn't exist`);
      continue;
    }
    if (gap.answer.length === 0) problems.push(`gap ${gap.id} needs an answer`);
    for (const a of gap.answer) if (!list.some((w) => norm(w) === norm(a))) problems.push(`gap ${gap.id}'s answer "${a}" isn't in list ${gap.words}`);
  }
  return problems;
}

/** Input: gap id → the word chosen. */
export function checkGaps(spec: GapsSpec, input: Record<string, string>): CheckResult {
  const regions: Record<string, boolean> = {};
  let anyGiven = false;
  for (const gap of spec.gaps) {
    const given = norm(input[gap.id] ?? "");
    if (given) anyGiven = true;
    regions[gap.id] = given !== "" && gap.answer.some((a) => norm(a) === given);
  }
  if (Object.values(regions).every(Boolean)) return { correct: true, regions };
  return { ...wrong(anyGiven ? "wrong" : "empty"), regions };
}

export function canonicalGaps(spec: GapsSpec): Record<string, string> {
  return Object.fromEntries(spec.gaps.map((g) => [g.id, g.answer[0]]));
}
