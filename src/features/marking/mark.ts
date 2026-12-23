import { chemistryItemCount } from "@/features/marking/answers/chemistry";
import { choiceFeedback } from "@/features/marking/answers/choice";
import { checkLayout, layoutMarks, validateLayoutRefs } from "@/features/marking/answers/layout";
import { withUnitFrom } from "@/features/marking/answers/number";
import { canonicalAnswer, checkAnswer } from "@/features/marking/check";
import {
  followThroughSpecs,
  validateFollowThrough,
  type FollowThrough,
  type QuestionContext
} from "@/features/marking/follow-through";
import type { AnswerInput, AnswerSpec, LayoutResult, PointStatus, WrongReason } from "@/features/marking/types";

/** A known wrong answer and what to tell a student who gives it. */
export type CommonError = {
  /** Matched with the same rules as a correct answer, e.g. { type: "number", value: 2 }. */
  match: AnswerSpec;
  feedback: string;
};

export type AnswerBox = {
  id: string;
  /** Shown next to the box, e.g. "x =" or "Gradient". */
  label?: string;
  answer: AnswerSpec;
  commonErrors?: CommonError[];
  /** Also accept an answer that's right for the student's own earlier answers. */
  ft?: FollowThrough;
};

/**
 * How a part's marks are awarded.
 * - all:   every box correct earns `marks`, otherwise 0 (e.g. both coordinates of a point).
 * - each:  each correct box earns its own marks (independent B marks).
 * - final: a correct `final` box earns full marks (as in Pearson mark schemes);
 *          otherwise correct `method` boxes earn their marks, up to marks − 1.
 *          `final` may list several boxes (minutes and seconds): all must be correct.
 * - regions: a box marked item by item (Venn regions, tick-table rows, select ticks,
 *          matching links, ordered stages, gaps in a sentence); all right earns `marks`, otherwise the
 *          first `partial` step whose minimum is met (e.g. B2 for 5–7 of 8). A mark
 *          per item is partial steps n−1 → n−1 marks, … 1 → 1.
 * - count: every box correct earns `marks`, otherwise the first `partial` step
 *          whose minimum number of correct boxes is met ("B1 for 2 of 3 parts correct").
 * - points: a written box; 1 mark per mark-scheme point met, up to `marks`
 *          (Pearson's "any 2 from": a part worth 2 with 4 points).
 * - layout: an accounting layout (M-26), marked entry by entry; `marks` is the total of its own marks.
 *
 * A number box with `pot` that is right apart from a power of ten loses one mark
 * (Pearson's "−1 POT") under all, each and final, instead of all of them.
 */
export type MarkRule =
  | { kind: "all"; marks: number }
  | { kind: "regions"; box: string; marks: number; partial: Array<{ minCorrect: number; marks: number }> }
  | { kind: "count"; marks: number; partial: Array<{ minCorrect: number; marks: number }> }
  | { kind: "points"; box: string; marks: number }
  | { kind: "layout"; box: string; marks: number }
  | { kind: "each"; marks: Record<string, number> }
  | { kind: "final"; final: string | string[]; marks: number; method?: Array<{ box: string; marks: number }> };

export type MarkablePart = {
  id: string;
  boxes: AnswerBox[];
  rule: MarkRule;
};

export type BoxResult = {
  boxId: string;
  correct: boolean;
  reason?: WrongReason;
  /** Per-item results for boxes marked item by item (Venn regions, table rows, links …). */
  regions?: Record<string, boolean>;
  /** Items credited, when not the number of right regions (select: right ticks − wrong ticks). */
  score?: number;
  /** Per-point results for written boxes. */
  points?: Record<string, PointResult>;
  /** Each row of an accounting layout, and what each mark earned. */
  layout?: LayoutResult;
  /** Marked correct by follow-through from an earlier answer. */
  followThrough?: true;
  /** Specific feedback for this box, if any. */
  feedback?: string;
};

/**
 * How a written answer's point was decided: by the rules, by a second opinion
 * (AI, quoting the student's words), or not at all (no second opinion was
 * available, so it scored 0).
 */
export type PointResult = { met: boolean; by: "rules" | "ai" | "unchecked"; quote?: string };

/** Second opinions on written points (any the rules didn't turn down): "<partId>/<boxId>" → point id → verdict. */
export type PointJudgements = Record<string, Record<string, { met: boolean; quote?: string }>>;

export const UNCHECKED_FEEDBACK =
  "Some points in this answer couldn't be checked automatically, so they scored 0. Try the worksheet again later.";

export type PartResult = {
  partId: string;
  awarded: number;
  available: number;
  boxes: BoxResult[];
};

export type QuestionResult = {
  awarded: number;
  available: number;
  parts: PartResult[];
};

/** General feedback when no known mistake matched. "wrong" has none: the worked explanation covers it. */
export const FOLLOW_THROUGH_FEEDBACK = "Marked using your earlier answer (follow-through).";

export const REASON_FEEDBACK: Record<WrongReason, string | null> = {
  empty: "No answer given.",
  unreadable: "This answer couldn't be read. Check brackets and symbols.",
  "not-equation": "This box needs an equation, with an = sign.",
  wrong: null,
  "not-exact": "Give an exact answer: leave surds or π in it rather than a rounded decimal.",
  form: "The value is right, but it isn't in the form the question asks for.",
  "standard-form": "The value is right, but it needs to be written in standard form, a × 10ⁿ with 1 ≤ a < 10.",
  "prime-factors": "The value is right, but it needs to be written as a product of prime numbers, e.g. 2³ × 3².",
  rational: "That number is rational: it can be written as a fraction of two whole numbers. Irrational numbers include square roots of non-square numbers and π.",
  units: "Check the units.",
  "no-unit": "Give the unit with your answer.",
  "unknown-quantity": "Your formula uses a word or symbol that isn't one of the quantities it links.",
  "units-not-quantities": "Write the quantities (such as force or mass), not their units.",
  "power-of-ten":
    "The digits are right but the power of ten isn't: check the prefix (k, M, m, µ …) or the power in standard form. This loses one mark.",
  "unknown-variable": "Your answer uses a letter that isn't in the question.",
  constant: "The integral is right apart from the constant: add + c.",
  count: "Check how many values the answer needs."
};

/** How many items a box is marked on, for the regions rule; null if it isn't marked item by item. */
export function itemCount(spec: AnswerSpec): number | null {
  switch (spec.type) {
    case "venn":
      return Object.keys(spec.regions).length;
    case "tick-table":
      return spec.rows.length;
    case "select":
      return spec.answers.length;
    case "match":
      return spec.left.length;
    case "order":
      return spec.items.length;
    case "gaps":
      return spec.gaps.length;
    case "chem-equation":
    case "word-equation":
      return chemistryItemCount(spec);
    default:
      return null;
  }
}

/** The box ids a `final` rule needs for full marks. */
export function finalBoxes(rule: Extract<MarkRule, { kind: "final" }>): string[] {
  return typeof rule.final === "string" ? [rule.final] : rule.final;
}

export function marksAvailable(rule: MarkRule): number {
  return rule.kind === "each" ? Object.values(rule.marks).reduce((a, b) => a + b, 0) : rule.marks;
}

/** Problems with a part's setup (content errors, caught by content checks before publishing). */
export function validatePart(part: MarkablePart): string[] {
  const errors: string[] = [];
  const ids = part.boxes.map((b) => b.id);
  const has = (id: string) => ids.includes(id);
  if (part.boxes.length === 0) errors.push(`part ${part.id} has no answer boxes`);
  if (new Set(ids).size !== ids.length) errors.push(`part ${part.id} has duplicate box ids`);
  const positive = (n: number) => Number.isInteger(n) && n > 0;

  for (const box of part.boxes) {
    const unitBox = box.answer.type === "number" ? box.answer.unit?.box : undefined;
    if (!unitBox) continue;
    const from = part.boxes.find((b) => b.id === unitBox);
    if (!from) errors.push(`part ${part.id}: box ${box.id} takes its unit from ${unitBox}, which doesn't exist`);
    else if (from.answer.type !== "unit") errors.push(`part ${part.id}: box ${box.id} takes its unit from ${from.id}, which isn't a unit box`);
  }

  const rule = part.rule;
  if (rule.kind === "all") {
    if (!positive(rule.marks)) errors.push(`part ${part.id}: marks must be a positive whole number`);
  } else if (rule.kind === "regions") {
    if (!positive(rule.marks)) errors.push(`part ${part.id}: marks must be a positive whole number`);
    const box = part.boxes.find((b) => b.id === rule.box);
    const total = box ? itemCount(box.answer) : null;
    if (!box) errors.push(`part ${part.id}: regions box ${rule.box} doesn't exist`);
    else if (total === null) errors.push(`part ${part.id}: regions box ${rule.box} isn't marked item by item`);
    if (part.boxes.length !== 1) errors.push(`part ${part.id}: a regions part has exactly one box`);
    let previous = { minCorrect: total ?? 0, marks: rule.marks };
    for (const step of rule.partial) {
      if (!positive(step.marks) || !positive(step.minCorrect)) errors.push(`part ${part.id}: partial steps need positive whole numbers`);
      if (step.minCorrect >= previous.minCorrect || step.marks >= previous.marks) {
        errors.push(`part ${part.id}: partial steps must go down in both regions and marks`);
      }
      previous = step;
    }
  } else if (rule.kind === "count") {
    if (!positive(rule.marks)) errors.push(`part ${part.id}: marks must be a positive whole number`);
    if (part.boxes.length < 2) errors.push(`part ${part.id}: a count part needs at least two boxes`);
    let previous = { minCorrect: part.boxes.length, marks: rule.marks };
    for (const step of rule.partial) {
      if (!positive(step.marks) || !positive(step.minCorrect)) errors.push(`part ${part.id}: partial steps need positive whole numbers`);
      if (step.minCorrect >= previous.minCorrect || step.marks >= previous.marks) {
        errors.push(`part ${part.id}: partial steps must go down in both boxes and marks`);
      }
      previous = step;
    }
  } else if (rule.kind === "points") {
    if (!positive(rule.marks)) errors.push(`part ${part.id}: marks must be a positive whole number`);
    const box = part.boxes.find((b) => b.id === rule.box);
    if (!box) errors.push(`part ${part.id}: points box ${rule.box} doesn't exist`);
    else if (box.answer.type !== "written") errors.push(`part ${part.id}: points box ${rule.box} isn't a written answer`);
    else if (rule.marks > box.answer.points.length) errors.push(`part ${part.id}: ${rule.marks} marks but only ${box.answer.points.length} points`);
    if (part.boxes.length !== 1) errors.push(`part ${part.id}: a points part has exactly one box`);
  } else if (rule.kind === "layout") {
    const box = part.boxes.find((b) => b.id === rule.box);
    if (!box) errors.push(`part ${part.id}: layout box ${rule.box} doesn't exist`);
    else if (box.answer.type !== "layout") errors.push(`part ${part.id}: layout box ${rule.box} isn't an accounting layout`);
    else if (layoutMarks(box.answer) !== rule.marks) errors.push(`part ${part.id}: ${rule.marks} marks, but the layout's add up to ${layoutMarks(box.answer)}`);
    if (part.boxes.length !== 1) errors.push(`part ${part.id}: a layout part has exactly one box`);
  } else if (rule.kind === "each") {
    for (const id of ids) if (!(id in rule.marks)) errors.push(`part ${part.id}: box ${id} has no marks`);
    for (const [id, m] of Object.entries(rule.marks)) {
      if (!has(id)) errors.push(`part ${part.id}: marks for unknown box ${id}`);
      if (!positive(m)) errors.push(`part ${part.id}: box ${id} marks must be a positive whole number`);
    }
  } else {
    if (!positive(rule.marks)) errors.push(`part ${part.id}: marks must be a positive whole number`);
    const finals = finalBoxes(rule);
    if (finals.length === 0) errors.push(`part ${part.id}: no final box`);
    for (const id of finals) if (!has(id)) errors.push(`part ${part.id}: final box ${id} doesn't exist`);
    const method = rule.method ?? [];
    for (const m of method) {
      if (!has(m.box)) errors.push(`part ${part.id}: method box ${m.box} doesn't exist`);
      if (finals.includes(m.box)) errors.push(`part ${part.id}: the final box can't also be a method box`);
      if (!positive(m.marks)) errors.push(`part ${part.id}: method box ${m.box} marks must be a positive whole number`);
      // Method marks may add up to more than marks − 1 ("B1 for a correct numerator or denominator"):
      // markPart caps them at marks − 1, so only the final answer earns full marks.
      else if (m.marks >= rule.marks) errors.push(`part ${part.id}: method box ${m.box} must be worth less than the part's marks`);
    }
    const used = new Set([...finals, ...method.map((m) => m.box)]);
    for (const id of ids) if (!used.has(id)) errors.push(`part ${part.id}: box ${id} earns no marks`);
  }
  return errors;
}

function markWrittenBox(
  box: AnswerBox,
  statuses: Record<string, PointStatus>,
  empty: boolean,
  judgement: Record<string, { met: boolean; quote?: string }> = {}
): BoxResult {
  const points: Record<string, PointResult> = {};
  for (const [id, status] of Object.entries(statuses)) {
    // a second opinion overrules the rules, except on a point they turned down
    if (status !== "not-met" && judgement[id]) points[id] = { met: judgement[id].met, by: "ai", ...(judgement[id].quote ? { quote: judgement[id].quote } : {}) };
    else points[id] = { met: status === "met", by: status === "unsure" ? "unchecked" : "rules" };
  }
  const correct = Object.values(points).every((p) => p.met);
  if (correct) return { boxId: box.id, correct: true, points };
  if (empty) return { boxId: box.id, correct: false, reason: "empty", feedback: REASON_FEEDBACK.empty ?? undefined, points };
  const unchecked = Object.values(points).some((p) => p.by === "unchecked");
  return { boxId: box.id, correct: false, reason: "wrong", ...(unchecked ? { feedback: UNCHECKED_FEEDBACK } : {}), points };
}

function markBox(
  box: AnswerBox,
  input: AnswerInput | undefined,
  ctx?: QuestionContext,
  judgement?: Record<string, { met: boolean; quote?: string }>
): BoxResult {
  // a layout's own figures can follow from earlier parts, so it needs the whole question
  const named = typeof input === "object" && !Array.isArray(input) ? input : undefined;
  const result = box.answer.type === "layout" && named ? checkLayout(box.answer, named, ctx) : checkAnswer(box.answer, input ?? "");
  if (box.answer.type === "written" && result.points) {
    return markWrittenBox(box, result.points, !result.correct && result.reason === "empty", judgement);
  }
  const regions = {
    ...(result.regions ? { regions: result.regions } : {}),
    ...(result.score !== undefined ? { score: result.score } : {}),
    ...(result.layout ? { layout: result.layout } : {})
  };
  if (result.correct) return { boxId: box.id, correct: true, ...regions };

  if (box.ft && ctx && result.reason !== "empty") {
    const specs = followThroughSpecs(box.ft, ctx) ?? [];
    // an own figure may be written the same way as the answer: "1.8 : 1"
    const toOne = box.answer.type === "number" && box.answer.toOne;
    if (specs.some((spec) => checkAnswer(toOne && spec.type === "number" ? { ...spec, toOne } : spec, input ?? "").correct)) {
      return { boxId: box.id, correct: true, followThrough: true, feedback: FOLLOW_THROUGH_FEEDBACK };
    }
  }

  // A known mistake gives the most useful feedback; empty answers can't match one.
  if (result.reason !== "empty") {
    for (const error of box.commonErrors ?? []) {
      if (checkAnswer(error.match, input ?? "").correct) {
        return { boxId: box.id, correct: false, reason: result.reason, feedback: error.feedback, ...regions };
      }
    }
  }
  // the template's note on the wrong option picked
  const note = box.answer.type === "choice" && typeof input === "string" ? choiceFeedback(box.answer, input) : undefined;
  if (note) return { boxId: box.id, correct: false, reason: result.reason, feedback: note, ...regions };
  const general = REASON_FEEDBACK[result.reason];
  return general
    ? { boxId: box.id, correct: false, reason: result.reason, feedback: general, ...regions }
    : { boxId: box.id, correct: false, reason: result.reason, ...regions };
}

export function markPart(
  part: MarkablePart,
  responses: Record<string, AnswerInput | undefined>,
  ctx?: QuestionContext,
  judgements: PointJudgements = {}
): PartResult {
  const inputFor = (box: AnswerBox): AnswerInput | undefined => {
    const given = responses[box.id];
    const unitBox = box.answer.type === "number" ? box.answer.unit : undefined;
    if (!unitBox?.box || typeof given !== "string") return given;
    const unit = responses[unitBox.box];
    return typeof unit === "string" ? withUnitFrom(given, unit, unitBox.accept) : given;
  };
  const boxes = part.boxes.map((box) => markBox(box, inputFor(box), ctx, judgements[`${part.id}/${box.id}`]));
  const correct = (id: string) => boxes.find((b) => b.boxId === id)?.correct === true;
  // right apart from a power of ten: one mark less (Pearson's "−1 POT")
  const pot = (id: string) => boxes.find((b) => b.boxId === id)?.reason === "power-of-ten";
  const rule = part.rule;
  const available = marksAvailable(rule);

  let awarded: number;
  if (rule.kind === "all") {
    awarded = boxes.every((b) => b.correct)
      ? rule.marks
      : boxes.every((b) => b.correct || pot(b.boxId))
        ? rule.marks - 1
        : 0;
  } else if (rule.kind === "regions") {
    const box = boxes.find((b) => b.boxId === rule.box);
    const right = box?.score ?? Object.values(box?.regions ?? {}).filter(Boolean).length;
    awarded = box?.correct ? rule.marks : (rule.partial.find((step) => right >= step.minCorrect)?.marks ?? 0);
  } else if (rule.kind === "count") {
    const right = boxes.filter((b) => b.correct).length;
    awarded = right === boxes.length ? rule.marks : (rule.partial.find((step) => right >= step.minCorrect)?.marks ?? 0);
  } else if (rule.kind === "points") {
    const box = boxes.find((b) => b.boxId === rule.box);
    const met = Object.values(box?.points ?? {}).filter((p) => p.met).length;
    awarded = Math.min(met, rule.marks);
    // "any 2 from 4": full marks is a correct answer even if some points weren't made
    if (box && awarded === rule.marks && !box.correct) {
      box.correct = true;
      delete box.reason;
      delete box.feedback;
    }
  } else if (rule.kind === "layout") {
    awarded = boxes.find((b) => b.boxId === rule.box)?.score ?? 0;
  } else if (rule.kind === "each") {
    awarded = Object.entries(rule.marks).reduce((sum, [id, m]) => sum + (correct(id) ? m : pot(id) ? m - 1 : 0), 0);
  } else if (finalBoxes(rule).every(correct)) {
    awarded = rule.marks;
  } else {
    const method = (rule.method ?? []).reduce((sum, m) => sum + (correct(m.box) ? m.marks : 0), 0);
    const finals = finalBoxes(rule);
    const potMarks = finals.every((id) => correct(id) || pot(id)) ? rule.marks - 1 : 0;
    awarded = Math.max(potMarks, Math.min(method, rule.marks - 1));
  }
  return { partId: part.id, awarded, available, boxes };
}

/** Responses are keyed by "<partId>/<boxId>". */
export function markQuestion(
  parts: MarkablePart[],
  responses: Record<string, AnswerInput | undefined>,
  judgements: PointJudgements = {}
): QuestionResult {
  const ctx: QuestionContext = { specs: new Map(), responses };
  for (const part of parts) for (const box of part.boxes) ctx.specs.set(`${part.id}/${box.id}`, box.answer);
  const results = parts.map((part) => {
    const own: Record<string, AnswerInput | undefined> = {};
    for (const box of part.boxes) own[box.id] = responses[`${part.id}/${box.id}`];
    return markPart(part, own, ctx, judgements);
  });
  return {
    awarded: results.reduce((a, r) => a + r.awarded, 0),
    available: results.reduce((a, r) => a + r.available, 0),
    parts: results
  };
}

/** A layout's own figures may only use boxes earlier in the question, and must come out right from right answers. */
function layoutRefProblems(spec: Extract<AnswerSpec, { type: "layout" }>, earlier: Map<string, AnswerSpec>): string[] {
  const refs = spec.entries.flatMap((e) => Object.values(e.own ?? {}).flatMap((o) => o.terms.map((t) => t.ref))).filter((r) => r.includes("/"));
  const bad = [...new Set(refs)].filter((ref) => {
    const [box, entry] = ref.split("#");
    const from = earlier.get(box);
    return entry === undefined ? from?.type !== "number" : from?.type !== "layout" || !from.entries.some((e) => e.id === entry);
  });
  if (bad.length) return bad.map((ref) => `an own figure follows ${ref}, which isn't an earlier number or layout entry`);
  const responses = Object.fromEntries([...earlier].map(([key, from]) => [key, canonicalAnswer(from)]));
  return validateLayoutRefs(spec, { specs: earlier, responses });
}

/**
 * Question-level content problems: each part's setup, plus follow-through
 * rules, which may only refer to boxes earlier in the question.
 */
export function validateQuestion(parts: MarkablePart[]): string[] {
  const problems: string[] = [];
  const earlier = new Map<string, AnswerSpec>();
  for (const part of parts) {
    problems.push(...validatePart(part));
    for (const box of part.boxes) {
      if (box.ft) {
        for (const p of validateFollowThrough(box.ft, earlier)) problems.push(`part ${part.id} box ${box.id}: ${p}`);
      }
      if (box.answer.type === "layout") {
        for (const p of layoutRefProblems(box.answer, earlier)) problems.push(`part ${part.id} box ${box.id}: ${p}`);
      }
      earlier.set(`${part.id}/${box.id}`, box.answer);
    }
  }
  return problems;
}
