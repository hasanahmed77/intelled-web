import { describe, expect, it } from "vitest";
import { generateQuestion } from "@/features/content/template";
import { loadTemplateFiles } from "../../../scripts/lib/load-content";

/**
 * Numbers students read must be written for people: no "4.18e-4" from JavaScript, and powers of ten
 * as LaTeX (\(\times 10^{-4}\)) or Unicode superscripts (10⁻⁴), never a plain-text "10^−4".
 */
const E_NOTATION = /\d(?:\.\d+)?e[-+−]?\d/i;
const CARET = /10\^(?!\{)/;
const SEEDS = 12;

/** Every human-readable string in a generated question: stems, labels, options, feedback, mark schemes, explanations. */
function strings(value: unknown, out: string[] = [], key = ""): string[] {
  if (typeof value === "string") {
    if (!["id", "answer", "kind", "type"].includes(key)) out.push(value);
  } else if (Array.isArray(value)) value.forEach((v) => strings(v, out, key));
  else if (value && typeof value === "object") for (const [k, v] of Object.entries(value)) strings(v, out, k);
  return out;
}

export function badNumbers(text: string): string | null {
  const plain = text.replace(/\\\(.*?\\\)/g, (m) => m.replace(/10\^/g, "10"));
  if (E_NOTATION.test(plain)) return `e-notation: ${plain.match(E_NOTATION)![0]}`;
  if (CARET.test(plain)) return `plain-text power of ten: ${plain.slice(Math.max(0, plain.search(CARET) - 10), plain.search(CARET) + 8)}`;
  return null;
}

describe("badNumbers", () => {
  it("flags e-notation and caret powers, and allows LaTeX and superscripts", () => {
    expect(badNumbers("4.180e-4 K")).toMatch(/e-notation/);
    expect(badNumbers("gradient 3.9E5")).toMatch(/e-notation/);
    expect(badNumbers("4.180 × 10^−4")).toMatch(/power of ten/);
    expect(badNumbers("4.180 \\(\\times 10^{-4}\\) K⁻¹")).toBeNull();
    expect(badNumbers("4.180 × 10⁻⁴ K⁻¹")).toBeNull();
    expect(badNumbers("× \\(10^6\\) ppm")).toBeNull();
    expect(badNumbers("2e⁻ are gained; Fe³⁺ + e⁻ → Fe²⁺")).toBeNull();
  });
});

describe("IAL Chemistry numbers are written for students", async () => {
  const { files } = await loadTemplateFiles("ial-chemistry");
  it.each(files.map((f) => [f.template.id, f.template] as const))("%s", (_, template) => {
    const problems: string[] = [];
    for (const difficulty of template.difficulties)
      for (let seed = 1; seed <= SEEDS; seed++) {
        let q;
        try { q = generateQuestion(template, { seed, difficulty }); } catch { continue; }
        for (const s of strings(q)) {
          const bad = badNumbers(s);
          if (bad) problems.push(`${difficulty} seed ${seed}: ${bad}`);
        }
      }
    expect([...new Set(problems)].slice(0, 5)).toEqual([]);
  });
});

const SF_WORD: Record<string, number> = { two: 2, three: 3, four: 4 };
/** Significant figures shown in a number as written ("85" → 2, "85.0" → 3, "0.0500" → 3; trailing zeros of a whole number count). */
export function shownSf(num: string): number {
  const digits = num.replace(/[−\-+\s ]/g, "").replace(/^0*\.?0*/, "").replace(".", "");
  return digits.length;
}
/** The answer in a part's last A/B mark line, when the part asks for a number of significant figures. */
export function droppedZero(stem: string, markScheme: string[]): string | null {
  const want = /\b(two|three|four) significant figures/.exec(stem)?.[1];
  if (!want) return null;
  const line = [...markScheme].reverse().find((l) => /^[AB]\d/.test(l));
  if (!line) return null;
  const value = line.replace(/^[AB]\d\s*/, "").split("=").pop()!.trim();
  const num = value.match(/^[−\-+]?\d[\d  ]*(?:\.\d+)?/)?.[0];
  if (!num) return null;
  return shownSf(num) < SF_WORD[want] ? `"${line}" for ${want} significant figures` : null;
}

describe("droppedZero", () => {
  it("flags a dropped trailing zero only", () => {
    expect(droppedZero("Give your answer to three significant figures.", ["M1 x", "A1 85 g"])).toMatch(/85 g/);
    expect(droppedZero("Give your answer to three significant figures.", ["A1 85.0 g"])).toBeNull();
    expect(droppedZero("Give your answer to three significant figures.", ["A1 0.0500 mol"])).toBeNull();
    expect(droppedZero("Give your answer to three significant figures.", ["A1 9880 cm³"])).toBeNull();
    expect(droppedZero("Calculate the mass.", ["A1 85 g"])).toBeNull();
    expect(droppedZero("Give your answer to three significant figures.", ["A1 88 ÷ 106 × 100 = 83.0%"])).toBeNull();
    expect(droppedZero("Give your answer to two significant figures.", ["B1 0.04 ÷ 10.0 × 100 = 0.4 %"])).toMatch(/0.4 %/);
  });
});

describe("IAL Chemistry answers keep the significant figures asked for", async () => {
  const { files } = await loadTemplateFiles("ial-chemistry");
  it.each(files.map((f) => [f.template.id, f.template] as const))("%s", (_, template) => {
    const problems: string[] = [];
    for (const difficulty of template.difficulties)
      for (let seed = 1; seed <= SEEDS; seed++) {
        let q;
        try { q = generateQuestion(template, { seed, difficulty }); } catch { continue; }
        for (const part of q.content.parts) {
          const bad = droppedZero(part.stem, part.markScheme);
          if (bad) problems.push(`${difficulty} seed ${seed} (${part.id}): ${bad}`);
        }
      }
    expect([...new Set(problems)].slice(0, 5)).toEqual([]);
  });
});
