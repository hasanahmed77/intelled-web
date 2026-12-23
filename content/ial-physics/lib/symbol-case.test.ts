import { describe, expect, it } from "vitest";
import { generateQuestion } from "@/features/content/template";
import { loadTemplateFiles } from "../../../scripts/lib/load-content";
import { readableStrings } from "@/features/content/text-style";
import { cap, lowerFirst } from "./common";

const SEEDS = 8;

/** Letters used as symbols: a single letter before a power or before "against" (t², h against t). */
const SYMBOL = /(?<![A-Za-z\\°])([A-Za-z])(²|³| against\b)/g;
/** A single letter after "/" (ρ/A, V/I), stored with the slash after it so the case swap works on the letter. */
const OVER = /\/([A-Za-z])(?![A-Za-z])/g;
const swap = (c: string) => (c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase());

/** A symbol written in one case in one text and the other case elsewhere in the question (h against t² beside H against t², t² beside T²). */
export function caseSlips(texts: string[]): string[] {
  const where = texts.map((t) => new Set([...[...t.matchAll(SYMBOL)].map((m) => m[1] + m[2]), ...[...t.matchAll(OVER)].map((m) => `${m[1]}/`)]));
  const out: string[] = [];
  texts.forEach((t, i) => {
    for (const sym of where[i]) {
      const other = swap(sym[0]) + sym.slice(1);
      if (other === sym) continue;
      const elsewhere = where.some((w, j) => j !== i && w.has(other));
      const sameElsewhere = where.some((w, j) => j !== i && w.has(sym));
      if (elsewhere && !sameElsewhere) out.push(`"${sym}" beside "${other}": ${t.slice(0, 120)}`);
    }
  });
  return out;
}

describe("cap and lowerFirst leave symbols alone", () => {
  it("changes ordinary words only", () => {
    expect(cap("length of the wire")).toBe("Length of the wire");
    expect(cap("h against t²")).toBe("h against t²");
    expect(cap("t² in s²")).toBe("t² in s²");
    expect(cap("ln V against t")).toBe("ln V against t");
    expect(cap("p.d. across the lamp")).toBe("p.d. across the lamp");
    expect(lowerFirst("The resistivity divided by the cross-sectional area, ρ/A")).toBe("the resistivity divided by the cross-sectional area, ρ/A");
    expect(lowerFirst("T² against l")).toBe("T² against l");
    expect(lowerFirst("GM tube")).toBe("GM tube");
    expect(cap("a micrometer screw gauge")).toBe("A micrometer screw gauge");
    expect(cap("a wave on a guitar string")).toBe("A wave on a guitar string");
    expect(cap("a = (v² − u²)/2s")).toBe("a = (v² − u²)/2s");
    expect(cap("sin C = 1/n")).toBe("sin C = 1/n");
  });
  it("finds a symbol whose case changed", () => {
    expect(caseSlips(["H against t²", "h against t", "h² against t"]).length).toBeGreaterThan(0);
    expect(caseSlips(["Plot t² against h.", "T² in s² = 0.248 s²"]).length).toBeGreaterThan(0);
    expect(caseSlips(["The gradient is ρ/A.", "the resistivity divided by the area, ρ/a"]).length).toBeGreaterThan(0);
    expect(caseSlips(["h against t²", "h against t", "E = kQ/r²", "e = 1.60 C"])).toEqual([]);
  });
});

describe("IAL Physics symbols keep their case", async () => {
  const { files } = await loadTemplateFiles("ial-physics");
  it.each(files.map((f) => [f.template.id, f.template] as const))("%s", (_, template) => {
    const problems: string[] = [];
    for (const difficulty of template.difficulties)
      for (let seed = 1; seed <= SEEDS; seed++) {
        let q;
        try {
          q = generateQuestion(template, { seed, difficulty });
        } catch {
          continue;
        }
        problems.push(...caseSlips(readableStrings(q)).map((p) => `${difficulty} seed ${seed}: ${p}`));
      }
    expect([...new Set(problems)].slice(0, 5)).toEqual([]);
  });
});
