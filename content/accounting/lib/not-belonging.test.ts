import { describe, expect, it } from "vitest";
import controlAccount from "../templates/p1/control-accounts/prepare";
import tradingSection from "../templates/p2/income-statement/trading-section";
import incomeStatement from "../templates/p2/income-statement/with-adjustments";
import manufacturing from "../templates/p2/manufacturing-accounts/manufacturing-account";
import { generateQuestion } from "@/features/content/template";
import { canonicalLayout, checkLayout, layoutMarks } from "@/features/marking/answers/layout";
import type { LayoutSpec } from "@/features/marking/types";

const SEEDS = [0, 1, 2, 3, 4, 5, 6, 7];
const ADDED = 40;

/** The totals an item added to a section runs through, and which way it moves each. */
type Case = { name: string; template: typeof incomeStatement; item: string; section: string; totals: Record<string, 1 | -1> };
const CASES: Case[] = [
  { name: "drawings as an expense", template: incomeStatement, item: "Drawings", section: "exp", totals: { x: 1, n: -1 } },
  { name: "carriage outwards in the trading section", template: tradingSection, item: "Carriage outwards", section: "cos", totals: { s: 1, g: -1 } },
  { name: "cash sales in the control account", template: controlAccount, item: "Cash sales", section: "dr", totals: { cd: 1, bd: 1 } },
  { name: "finished goods in the manufacturing account", template: manufacturing, item: "Opening inventory of finished goods", section: "raw", totals: { u: 1, pc: 1, z: 1 } }
];

/** A right answer with the item added in the section's next blank row, and each total moved to follow it if `follow`. */
function withItem(spec: LayoutSpec, { item, section, totals }: Case, follow: boolean) {
  const lines = new Set(spec.form.sections.flatMap((s) => (s.lines ?? []).map((l) => l.id)));
  const next: Record<string, number> = {};
  const input: Record<string, string> = { ...canonicalLayout(spec) };
  for (const e of spec.entries) {
    const key = lines.has(e.id) ? e.id : `${e.section}.${(next[e.section] = (next[e.section] ?? -1) + 1)}`;
    if (follow && totals[e.id]) input[`${key}.a`] = String(e.values.a + totals[e.id] * ADDED);
  }
  const row = `${section}.${(next[section] ?? -1) + 1}`;
  return { row, input: { ...input, [`${row}.d`]: item, [`${row}.a`]: String(ADDED) } };
}

describe.each(CASES)("$name", (c) => {
  const specs = SEEDS.flatMap((seed) => {
    const parts = generateQuestion(c.template, { seed, difficulty: "hard" }).content.parts;
    return parts.flatMap((p) => p.boxes.map((b) => b.answer)).filter((a): a is LayoutSpec => a.type === "layout" && a.form.sections.some((s) => s.id === c.section));
  });

  it("scores below full marks when the totals follow it, and costs one mark", () => {
    expect(specs.length).toBeGreaterThanOrEqual(SEEDS.length);
    for (const spec of specs) {
      const { row, input } = withItem(spec, c, true);
      const r = checkLayout(spec, input);
      expect(r.score).toBe(layoutMarks(spec) - 1);
      expect(r.layout?.rows[row]).toEqual({ ok: false, note: { kind: "extra" } });
    }
  });

  it("is shown as not belonging when the totals leave it out", () => {
    for (const spec of specs) {
      const { row, input } = withItem(spec, c, false);
      const r = checkLayout(spec, input);
      expect(r).toMatchObject({ correct: false, score: layoutMarks(spec) });
      expect(r.layout?.rows[row].ok).toBe(false);
    }
  });
});
