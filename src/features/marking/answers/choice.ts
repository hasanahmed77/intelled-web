import { CORRECT, wrong, type CheckResult, type ChoiceOption, type ChoiceSpec } from "@/features/marking/types";

/** Option ids that would give the answer away in the browser. */
const REVEALING_ID = /^(correct|right|answer|true|false|wrong|distractor)/;

/** Problems with a list of options (ids, text or a picture, no repeats). */
export function validateOptions(options: readonly ChoiceOption[], min: number, max: number): string[] {
  const problems: string[] = [];
  if (options.length < min || options.length > max) problems.push(`needs ${min} to ${max} options, has ${options.length}`);
  const ids = options.map((o) => o.id);
  if (new Set(ids).size !== ids.length) problems.push("option ids must be different");
  for (const o of options) {
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(o.id)) problems.push(`option id "${o.id}" must be lowercase words joined by -`);
    else if (REVEALING_ID.test(o.id)) problems.push(`option id "${o.id}" gives the answer away: use the option's own words`);
    if (!o.text?.trim() && !o.svg) problems.push(`option ${o.id} needs text or a picture`);
    if (o.svg && !o.alt?.trim()) problems.push(`option ${o.id}'s picture needs alt text`);
  }
  const texts = options.filter((o) => o.text?.trim() && !o.svg).map((o) => o.text!.trim().toLowerCase());
  if (new Set(texts).size !== texts.length) problems.push("two options have the same text");
  return problems;
}

export function validateChoice(spec: ChoiceSpec): string[] {
  const problems = validateOptions(spec.options, 2, 6);
  if (!spec.options.some((o) => o.id === spec.answer)) problems.push(`the answer ${spec.answer} isn't one of the options`);
  return problems;
}

export function checkChoice(spec: ChoiceSpec, raw: string): CheckResult {
  const picked = raw.trim();
  if (!picked) return wrong("empty");
  if (!spec.options.some((o) => o.id === picked)) return wrong("unreadable");
  return picked === spec.answer ? CORRECT : wrong("wrong");
}

/** The template's note on a wrong option the student picked, if any. */
export function choiceFeedback(spec: ChoiceSpec, raw: string): string | undefined {
  const picked = raw.trim();
  if (picked === spec.answer) return undefined;
  return spec.options.find((o) => o.id === picked)?.feedback;
}
