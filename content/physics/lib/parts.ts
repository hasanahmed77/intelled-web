// Short builders for common Physics question parts: pick one, explain, tick table, match, calculate.
import type { QuestionPart } from "@/features/content/template";
import type { MatchSpec, NumberSpec, TickTableSpec } from "@/features/marking/types";
import { choice, qty, written, type Point } from "./common";

/** An option id made from the option's own words, so it never gives the answer away. */
export const slug = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60).replace(/-$/, "");
export const cap = (t: string) => t[0].toUpperCase() + t.slice(1);

/** Pick one. Wrong options are [text, feedback]. */
export function pickOne(id: string, label: string, stem: string, right: string, wrong: Array<[string, string]>, explanation: string): QuestionPart {
  return {
    id,
    label,
    stem,
    boxes: [{ id: "c", label: "Answer:", answer: choice(slug(right), [{ id: slug(right), text: right }, ...wrong.map(([text, feedback]) => ({ id: slug(text), text, feedback }))]) }],
    rule: { kind: "all", marks: 1 },
    markScheme: [`B1 ${right}`],
    explanation
  };
}

/** Explain or describe: one mark a point, up to `marks`. The model answer states every point. */
export function explain(id: string, label: string, stem: string, points: Point[], marks: number, explanation: string): QuestionPart {
  const words = ["", "one", "two", "three", "four", "five", "six"][marks];
  return {
    id,
    label,
    stem,
    boxes: [{ id: "x", label: "Answer:", answer: written(points, points.map((p) => cap(p.text)).join(". ") + ".") }],
    rule: { kind: "points", box: "x", marks },
    markScheme: [...(marks < points.length ? [`Any ${words} from:`] : []), ...points.map((p) => `B1 ${p.text}`)],
    explanation
  };
}

/** One tick in each row. Rows are [text, column]. Full marks for all, 1 fewer mark for each step down. */
export function tickOne(id: string, label: string, stem: string, columns: string[], rows: Array<[string, string]>, marks: number, explanation: string): QuestionPart {
  const table: TickTableSpec = {
    type: "tick-table",
    mode: "one",
    columns: columns.map((c) => ({ id: slug(c), text: c })),
    rows: rows.map(([text, col], i) => ({ id: `r${i + 1}`, text, ticks: [slug(col)] }))
  };
  const partial = Array.from({ length: marks - 1 }, (_, i) => ({ minCorrect: rows.length - 1 - i, marks: marks - 1 - i }));
  return {
    id,
    label,
    stem,
    boxes: [{ id: "t", label: "Table:", answer: table }],
    rule: { kind: "regions", box: "t", marks, partial },
    markScheme: [`${marks} mark${marks > 1 ? "s" : ""} for all ${rows.length} rows`, ...partial.map((s) => `${s.marks} mark${s.marks > 1 ? "s" : ""} for ${s.minCorrect} rows`), ...rows.map(([t, c]) => `${t.replace(/\.$/, "")}: ${c}`)],
    explanation
  };
}

/** Draw one line from each item on the left. Extra right-hand items are distractors. */
export function matchUp(id: string, label: string, stem: string, pairs: Array<[string, string]>, marks: number, explanation: string, extra: string[] = []): QuestionPart {
  const rights = [...new Set([...pairs.map(([, r]) => r), ...extra])];
  const spec: MatchSpec = {
    type: "match",
    left: pairs.map(([l], i) => ({ id: `l${i + 1}`, text: l })),
    right: rights.map((r) => ({ id: slug(r) || `u${rights.indexOf(r)}`, text: r })),
    answer: Object.fromEntries(pairs.map(([, r], i) => [`l${i + 1}`, slug(r) || `u${rights.indexOf(r)}`]))
  };
  const partial = Array.from({ length: marks - 1 }, (_, i) => ({ minCorrect: pairs.length - 1 - i, marks: marks - 1 - i }));
  return {
    id,
    label,
    stem,
    boxes: [{ id: "m", label: "Match:", answer: spec }],
    rule: { kind: "regions", box: "m", marks, partial },
    markScheme: [`${marks} marks for all ${pairs.length}`, ...partial.map((s) => `${s.marks} mark${s.marks > 1 ? "s" : ""} for ${s.minCorrect}`), ...pairs.map(([l, r]) => `${l}: ${r}`)],
    explanation
  };
}

/** Common errors for a number box, leaving out any that would round to the right answer (or a power of ten of it). */
export function errors(right: number, units: string[], list: Array<[number, string]>) {
  const near = (a: number, b: number) => Math.abs(a - b) <= 0.06 * Math.abs(b);
  return list
    .filter(([v]) => v > 0 && Number.isFinite(v) && ![-6, -3, -2, -1, 0, 1, 2, 3, 6].some((k) => near(v, right * 10 ** k)))
    .map(([v, feedback]) => ({ match: qty(v, units, { sf: 3, pot: false }), feedback }));
}

type Work = { id: string; label: string; answer: NumberSpec; marks: number };

/** A calculation: the final answer earns full marks; a working box earns the method marks on its own. */
export function calc(
  id: string,
  label: string,
  stem: string,
  final: { label: string; answer: NumberSpec; errors?: ReturnType<typeof errors> },
  marks: number,
  markScheme: string[],
  explanation: string,
  work: Work[] = []
): QuestionPart {
  return {
    id,
    label,
    stem,
    boxes: [
      ...work.map((w) => ({ id: w.id, label: w.label, answer: w.answer })),
      { id: "v", label: final.label, answer: final.answer, ...(final.errors?.length ? { commonErrors: final.errors } : {}) }
    ],
    rule: marks === 1 && !work.length ? { kind: "all", marks: 1 } : { kind: "final", final: "v", marks, ...(work.length ? { method: work.map((w) => ({ box: w.id, marks: w.marks })) } : {}) },
    markScheme,
    explanation
  };
}
