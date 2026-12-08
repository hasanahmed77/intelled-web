// IS2: find n in b^n = a product and quotient of powers (pattern catalogue:
// indices-and-surds.md). Written from spec 1C: M1 for a number written as a power of
// the base (working box), A1 for n.
import { defineTemplate, type Difficulty } from "@/features/content/template";
import type { Rng } from "@/shared/lib/rng";
import type { ExactSpec } from "@/features/marking/types";
import { fracLatex, fracValue, reduce } from "../../../lib/surds";

/** n in any exact form (7/2, 3.5 or 3 1/2: Pearson accepts equivalents). */
const nSpec = (top: number, bottom: number): ExactSpec => ({ type: "exact", value: fracValue(top, bottom) });

/**
 * A term, as a power of the base b:
 * - pow:   (b^k)^e, shown as 9^4        → k·e
 * - plain: b^e, shown as 3^5             → e
 * - num:   b^k, shown as 27              → k
 * - root:  √(b^k), shown as √27          → k/2
 * - recip: 1/b^k, shown as 1/9           → −k
 */
type Term = { kind: "pow" | "plain" | "num" | "root" | "recip"; k: number; e: number };

type Params = { b: number; top: Term[]; bottom: Term | null };

const MAX_NUMBER = 250;

function kRange(b: number): number {
  let k = 1;
  while (b ** (k + 1) <= MAX_NUMBER) k += 1;
  return k;
}

function term(rng: Rng, b: number, kind: Term["kind"]): Term {
  const k = rng.int(2, Math.max(2, Math.min(kRange(b), kind === "pow" ? 3 : 5)));
  return { kind, k, e: rng.int(2, kind === "plain" ? 9 : 5) };
}

function pickTerms(rng: Rng, difficulty: Difficulty, b: number): Omit<Params, "b"> {
  if (difficulty === "easy") {
    return { top: rng.shuffle([term(rng, b, "pow"), term(rng, b, rng.pick(["plain", "num"]))]), bottom: null };
  }
  if (difficulty === "medium") {
    return {
      top: rng.shuffle([term(rng, b, "pow"), term(rng, b, rng.pick(["plain", "num"]))]),
      bottom: term(rng, b, rng.pick(["pow", "plain", "num"]))
    };
  }
  const odd = term(rng, b, rng.pick(["root", "recip"]));
  return { top: rng.shuffle([term(rng, b, "pow"), odd]), bottom: term(rng, b, rng.pick(["plain", "num", "pow"])) };
}

/** The term's power of b, doubled (so roots stay whole). */
function twice(t: Term): number {
  switch (t.kind) {
    case "pow":
      return 2 * t.k * t.e;
    case "plain":
      return 2 * t.e;
    case "num":
      return 2 * t.k;
    case "root":
      return t.k;
    case "recip":
      return -2 * t.k;
  }
}

function termLatex(b: number, t: Term): string {
  switch (t.kind) {
    case "pow":
      return `${b ** t.k}^{${t.e}}`;
    case "plain":
      return `${b}^{${t.e}}`;
    case "num":
      return `${b ** t.k}`;
    case "root":
      return `\\sqrt{${b ** t.k}}`;
    case "recip":
      return `\\frac{1}{${b ** t.k}}`;
  }
}

/** The term as a power of b, for the explanation. */
function asPower(b: number, t: Term): string {
  const n = twice(t);
  switch (t.kind) {
    case "pow":
      return `${b ** t.k}^{${t.e}} = (${b}^{${t.k}})^{${t.e}} = ${b}^{${n / 2}}`;
    case "plain":
      return `${b}^{${t.e}}`;
    case "num":
      return `${b ** t.k} = ${b}^{${t.k}}`;
    case "root":
      return `\\sqrt{${b ** t.k}} = (${b}^{${t.k}})^{\\frac{1}{2}} = ${b}^{${fracLatex(n, 2)}}`;
    case "recip":
      return `\\frac{1}{${b ** t.k}} = ${b}^{-${t.k}}`;
  }
}

const doubled = ({ top, bottom }: Omit<Params, "b">) => top.reduce((s, t) => s + twice(t), 0) - (bottom ? twice(bottom) : 0);

export default defineTemplate<Params>({
  id: "mb1-indices-and-surds-find-power",
  subject: "maths-b",
  paper: 1,
  topic: "indices-and-surds",
  specRefs: ["1C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "IS2: find n when b^n equals a product and quotient of powers",
  pick: (rng, difficulty) => {
    const b = rng.pick([2, 3, 5]);
    return { b, ...pickTerms(rng, difficulty, b) };
  },
  accept: (params, difficulty) => {
    const n2 = doubled(params);
    const all = [...params.top, ...(params.bottom ? [params.bottom] : [])];
    const fits = all.every((t) => t.kind === "plain" || params.b ** t.k <= MAX_NUMBER);
    const shown = new Set(all.map((t) => termLatex(params.b, t)));
    // hard answers are fractions or negative; easy and medium are whole and positive
    const shape = difficulty === "hard" ? n2 % 2 !== 0 || n2 < 0 : n2 > 0 && n2 % 2 === 0;
    return fits && shown.size === all.length && n2 !== 0 && Math.abs(n2) <= 60 && shape;
  },
  build: (params) => {
    const { b, top, bottom } = params;
    const n2 = doubled(params);
    const [nTop, nBottom] = reduce(n2, 2);
    const product = top.map((t) => termLatex(b, t)).join(" \\times ");
    const right = bottom ? `\\frac{${product}}{${termLatex(b, bottom)}}` : product;
    const pow = top.find((t) => t.kind === "pow") as Term;
    const k = pow.k * pow.e;

    // mistakes: (b^k)^e read as b^e or b^(k+e); the divisor added instead of subtracted
    const wrongs = [
      { n2: n2 - 2 * k + 2 * pow.e, feedback: `\\(${termLatex(b, pow)}\\) isn't \\(${b}^{${pow.e}}\\): first write ${b ** pow.k} as \\(${b}^{${pow.k}}\\).` },
      { n2: n2 - 2 * k + 2 * (pow.k + pow.e), feedback: `\\((${b}^{${pow.k}})^{${pow.e}}\\): a power of a power multiplies the powers, \\(${pow.k} \\times ${pow.e}\\).` },
      ...(bottom ? [{ n2: n2 + 2 * twice(bottom), feedback: "Dividing subtracts powers: take the bottom's power away, don't add it." }] : [])
    ].filter((w, i, all) => w.n2 !== n2 && all.findIndex((o) => o.n2 === w.n2) === i);

    const steps = [...top, ...(bottom ? [bottom] : [])].map((t) => `\\(${asPower(b, t)}\\)`).join(", ");
    const sum = top.map((t) => fracLatex(twice(t), 2)).join(" + ").replace(/\+ -/g, "- ");
    const total = bottom ? `${sum} - ${twice(bottom) < 0 ? `(${fracLatex(twice(bottom), 2)})` : fracLatex(twice(bottom), 2)}` : sum;

    return {
      stem: "",
      parts: [
        {
          id: "a",
          label: "",
          stem: `\\(${b}^{n} = ${right}\\)\nFind the value of \\(n\\). Do not use a calculator.`,
          boxes: [
            {
              id: "working",
              label: `Working: \\(${termLatex(b, pow)} = ${b}^{k}\\), \\(k =\\)`,
              answer: { type: "number", value: k }
            },
            {
              id: "n",
              label: "\\(n =\\)",
              answer: nSpec(nTop, nBottom),
              commonErrors: wrongs.map((w) => ({ match: nSpec(w.n2, 2), feedback: w.feedback }))
            }
          ],
          rule: { kind: "final", final: "n", marks: 2, method: [{ box: "working", marks: 1 }] },
          markScheme: [
            `M1 for writing the numbers as powers of ${b}, e.g. \\(${termLatex(b, pow)} = ${b}^{${k}}\\)`,
            `A1 for \\(n = ${fracLatex(nTop, nBottom)}\\) oe`
          ],
          explanation: `Write everything as a power of ${b}: ${steps}. Multiplying adds powers and dividing subtracts them: \\(n = ${total} = ${fracLatex(nTop, nBottom)}\\).`
        }
      ]
    };
  }
});
