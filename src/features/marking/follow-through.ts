import { countListed } from "@/features/marking/answers/collections";
import { parseNumber } from "@/features/marking/answers/number";
import { layoutFigure } from "@/features/marking/answers/layout";
import { evalReal, math, parseMath } from "@/features/marking/expr";
import type { Accuracy, AnswerInput, AnswerSpec, NumberSpec, VennSpec } from "@/features/marking/types";

/**
 * Follow-through ("ft") marking: a later answer is also accepted if it's
 * right for the student's own earlier answer. Rules are data (they're stored
 * in answer keys), and refer to earlier boxes as "partId/boxId".
 *
 * - expression:        a formula in the student's earlier numeric answers,
 *                      e.g. { value: "36 - x", inputs: { x: "b/x" } }; an entry of an accounting
 *                      layout is "b/account#balance"
 * - venn-count:        the total in some regions of their Venn diagram
 *                      (elements listed, or the counts written)
 * - venn-probability:  their numerator regions over their denominator regions
 *                      ("all" = every region); accepted exactly or to 2 s.f.
 *
 * No follow-through when an earlier answer it needs is unreadable, or when a
 * count region it needs is blank (blank isn't zero).
 */
export type FollowThrough =
  | { kind: "expression"; value: string; inputs: Record<string, string>; accuracy?: Accuracy }
  | { kind: "venn-count"; from: string; regions: string[] }
  | { kind: "venn-probability"; from: string; numerator: string[]; denominator: string[] | "all" };

/** Everything a follow-through rule can look at: specs and responses by "part/box". */
export type QuestionContext = {
  specs: Map<string, AnswerSpec>;
  responses: Record<string, AnswerInput | undefined>;
};

/** Value of one region of the student's Venn diagram, or null if it can't be used. */
function regionValue(spec: VennSpec, responses: Record<string, string>, region: string): number | null {
  const raw = (responses[region] ?? "").trim();
  const regionSpec = spec.regions[region];
  if (!regionSpec) return null;
  if (regionSpec.type === "set") return countListed(raw);
  if (!raw) return null; // blank count isn't zero
  return parseNumber(raw)?.value ?? null;
}

function vennTotal(ctx: QuestionContext, from: string, regions: string[] | "all"): number | null {
  const spec = ctx.specs.get(from);
  const input = ctx.responses[from];
  if (!spec || spec.type !== "venn" || !input || typeof input !== "object" || Array.isArray(input)) return null;
  const keys = regions === "all" ? Object.keys(spec.regions) : regions;
  let total = 0;
  for (const key of keys) {
    const value = regionValue(spec, input, key);
    if (value === null) return null;
    total += value;
  }
  return total;
}

/**
 * The answer(s) a follow-through rule expects from this student, or null if
 * their earlier answers can't support follow-through.
 */
export function followThroughSpecs(ft: FollowThrough, ctx: QuestionContext): AnswerSpec[] | null {
  if (ft.kind === "venn-count") {
    const total = vennTotal(ctx, ft.from, ft.regions);
    return total === null ? null : [{ type: "number", value: total }];
  }
  if (ft.kind === "venn-probability") {
    const top = vennTotal(ctx, ft.from, ft.numerator);
    const bottom = vennTotal(ctx, ft.from, ft.denominator);
    if (top === null || bottom === null || bottom === 0 || top > bottom) return null;
    return [
      { type: "exact", value: `${top}/${bottom}` },
      { type: "number", value: top / bottom, accuracy: { kind: "sf", sf: 2 } }
    ];
  }
  const scope: Record<string, number> = {};
  for (const [variable, ref] of Object.entries(ft.inputs)) {
    if (ref.includes("#")) {
      const figure = layoutFigure(ref, ctx);
      if (figure === null) return null;
      scope[variable] = figure;
      continue;
    }
    const input = ctx.responses[ref];
    if (typeof input !== "string") return null;
    const value = parseNumber(input)?.value;
    if (value === undefined) return null;
    scope[variable] = value;
  }
  const node = parseMath(ft.value);
  const value = node ? evalReal(node, scope) : null;
  if (value === null) return null;
  const spec: NumberSpec = { type: "number", value, ...(ft.accuracy ? { accuracy: ft.accuracy } : {}) };
  return [spec];
}

/** Content problems with a follow-through rule (refs must be to earlier boxes of the right type). */
export function validateFollowThrough(ft: FollowThrough, earlier: Map<string, AnswerSpec>): string[] {
  const problems: string[] = [];
  const venn = (ref: string, regions: string[] | "all") => {
    const spec = earlier.get(ref);
    if (!spec) return problems.push(`follow-through refers to ${ref}, which isn't an earlier box`);
    if (spec.type !== "venn") return problems.push(`follow-through refers to ${ref}, which isn't a Venn diagram`);
    if (regions !== "all") {
      for (const r of regions) if (!(r in spec.regions)) problems.push(`follow-through region ${r} isn't in ${ref}`);
    }
  };
  if (ft.kind === "venn-count") venn(ft.from, ft.regions);
  else if (ft.kind === "venn-probability") {
    venn(ft.from, ft.numerator);
    venn(ft.from, ft.denominator);
  } else {
    const node = parseMath(ft.value);
    if (!node) problems.push(`follow-through formula "${ft.value}" can't be parsed`);
    for (const [variable, ref] of Object.entries(ft.inputs)) {
      if (!/^[a-zA-Z]$/.test(variable)) problems.push(`follow-through variable ${variable} must be one letter`);
      const [box, entry] = ref.split("#");
      const spec = earlier.get(box);
      if (!spec) problems.push(`follow-through refers to ${ref}, which isn't an earlier box`);
      else if (entry !== undefined) {
        if (spec.type !== "layout" || !spec.entries.some((e) => e.id === entry)) problems.push(`follow-through input ${ref} isn't an entry of a layout`);
      }
      else if (!["number", "exact"].includes(spec.type)) problems.push(`follow-through input ${ref} must be a number answer`);
    }
    if (node) {
      const used = new Set<string>();
      node.traverse((n) => {
        if (n.type === "SymbolNode" && !["pi"].includes((n as unknown as { name: string }).name)) used.add((n as unknown as { name: string }).name);
      });
      for (const name of used) {
        if (!(name in ft.inputs) && !(name in math)) problems.push(`follow-through formula uses ${name}, which isn't an input`);
      }
    }
  }
  return problems;
}
