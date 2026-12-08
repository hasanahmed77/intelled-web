// AM1: simplify using the index laws (pattern catalogue: algebraic-manipulation.md).
// Easy: two one-law parts, B1 each (May 2026 P1 Q23(a)(b)).
// Medium: a power of a monomial, B2 (B1 for two of the three parts) (May 2026 P1R Q17(a), May 2025 P1R Q5).
// Hard: a fraction of monomials with a negative power in the answer, M1 M1 A1 (May 2026 P1 Q23(d)),
// or a fractional power of a monomial, B2 (May 2025 P1 Q8(b)).
// The 2–3 mark answers are in the form k u^m v^n (three boxes, the count rule), so the partial marks work as Pearson's.
import { defineTemplate } from "@/features/content/template";
import type { ExpressionSpec, NumberSpec } from "@/features/marking/types";
import { monoLatex, monoValue } from "../../../lib/algebra";

type Params = { pair: number; kinds: number[]; a: number; b: number; k: number; n: number; s: number; t: number; variant: number };

const PAIRS: [string, string][] = [["x", "y"], ["p", "q"], ["c", "d"], ["s", "t"], ["u", "v"], ["g", "h"]];

const num = (value: number): NumberSpec => ({ type: "number", value });
const expr = (value: string, vars: string[]): ExpressionSpec => ({ type: "expression", value, variables: vars, form: "simplified" });

/** Three boxes for k u^m v^n and Pearson's partial marks for two of three (and one of three) parts. */
function formBoxes(k: number, u: string, m: number, v: string, n: number, wrongK?: { value: number; feedback: string }) {
  return [
    { id: "k", label: "\\(k\\), the number", answer: num(k), commonErrors: wrongK ? [{ match: num(wrongK.value), feedback: wrongK.feedback }] : [] },
    { id: "m", label: `\\(m\\), the power of \\(${u}\\)`, answer: num(m) },
    { id: "n", label: `\\(n\\), the power of \\(${v}\\)`, answer: num(n) }
  ];
}

export default defineTemplate<Params>({
  id: "mb1-algebraic-manipulation-index-laws",
  subject: "maths-b",
  paper: 1,
  topic: "algebraic-manipulation",
  specRefs: ["3A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AM1: simplify products, quotients and powers of algebraic terms with the index laws",
  pick: (rng) => ({
    pair: rng.int(0, PAIRS.length - 1),
    kinds: [rng.int(0, 3), rng.int(0, 3)],
    a: rng.int(2, 9),
    b: rng.int(2, 9),
    k: rng.int(2, 5),
    n: rng.int(2, 3),
    s: rng.int(1, 6),
    t: rng.int(1, 6),
    variant: rng.int(0, 1)
  }),
  accept: ({ kinds, a, b, k, n, s, t }, difficulty) => {
    if (difficulty === "easy") return kinds[0] !== kinds[1] && a !== b && (a + s) % 8 !== (b + t) % 8;
    if (difficulty === "medium") return k ** n <= 125 && k * n !== k ** n && s !== t;
    return s !== t && a !== b;
  },
  build: ({ pair, kinds, a, b, k, n, s, t, variant }, difficulty) => {
    const [u, v] = PAIRS[pair];

    if (difficulty === "easy") {
      const part = (id: string, label: string, kind: number, a: number, b: number) => {
        if (kind === 0) {
          return {
            id, label, stem: `Simplify \\(${u}^{${a}} \\times ${u}^{${b}}\\)`,
            boxes: [{ id: "ans", label: "Simplified", answer: expr(`${u}^${a + b}`, [u]), commonErrors: [{ match: expr(`${u}^${a * b}`, [u]), feedback: `When you multiply powers of the same letter, add the powers: ${a} + ${b}.` }] }],
            rule: { kind: "all" as const, marks: 1 }, markScheme: [`B1 for \\(${u}^{${a + b}}\\)`],
            explanation: `Multiplying: add the powers. \\(${u}^{${a}} \\times ${u}^{${b}} = ${u}^{${a} + ${b}} = ${u}^{${a + b}}\\).`
          };
        }
        if (kind === 1) {
          const p = a - b;
          const pow = (e: number) => (e === 1 ? u : `${u}^{${e}}`); // LaTeX, u not u^1
          const ans = p < 0 ? `1/${u}^${-p}` : `${u}^${p}`; // 1/w² is written longer, so w^-2 also counts as simplified
          const recip = p < 0 ? `\\frac{1}{${pow(-p)}}` : "";
          return {
            id, label, stem: `Simplify \\(${u}^{${a}} \\div ${u}^{${b}}\\)`,
            boxes: [{ id: "ans", label: "Simplified", answer: expr(ans, [u]), commonErrors: [{ match: expr(`${u}^${b - a}`, [u]), feedback: `Take the power you divide by away from the first power: ${a} − ${b}.` }] }],
            rule: { kind: "all" as const, marks: 1 }, markScheme: [`B1 for \\(${pow(p)}\\)${p < 0 ? ` or \\(${recip}\\)` : ""}`],
            explanation: `Dividing: subtract the powers. \\(${u}^{${a}} \\div ${u}^{${b}} = ${u}^{${a} - ${b}} = ${p === 1 ? u : `${u}^{${p}}`}\\)${p < 0 ? `, which is \\(${recip}\\)` : ""}.`
          };
        }
        if (kind === 2) {
          return {
            id, label, stem: `Simplify \\((${u}^{${a}})^{${n}}\\)`,
            boxes: [{ id: "ans", label: "Simplified", answer: expr(`${u}^${a * n}`, [u]), commonErrors: a * n === a + n ? [] : [{ match: expr(`${u}^${a + n}`, [u]), feedback: `A power of a power: multiply the powers, ${a} × ${n}.` }] }],
            rule: { kind: "all" as const, marks: 1 }, markScheme: [`B1 for \\(${u}^{${a * n}}\\)`],
            explanation: `A power of a power: multiply the powers. \\((${u}^{${a}})^{${n}} = ${u}^{${a} \\times ${n}} = ${u}^{${a * n}}\\).`
          };
        }
        return {
          id, label, stem: `Simplify \\(${b}${u}^{0}\\)`,
          boxes: [{ id: "ans", label: "Simplified", answer: num(b), commonErrors: [{ match: num(0), feedback: `Any number (except 0) to the power 0 is 1, so \\(${u}^0 = 1\\).` }, { match: num(1), feedback: `Only \\(${u}^0\\) is 1. The ${b} in front stays: \\(${b} \\times 1\\).` }] }],
          rule: { kind: "all" as const, marks: 1 }, markScheme: [`B1 for ${b}`],
          explanation: `\\(${u}^0 = 1\\), so \\(${b}${u}^0 = ${b} \\times 1 = ${b}\\).`
        };
      };
      return { stem: "", parts: [part("a", "(a)", kinds[0], a, b), part("b", "(b)", kinds[1], 2 + ((a + s) % 8), 2 + ((b + t) % 8))] };
    }

    if (difficulty === "medium") {
      // (k u^s v^t)^n
      const K = k ** n;
      return {
        stem: `Simplify fully \\((${monoLatex(k, [[u, s], [v, t]])})^{${n}}\\)`,
        parts: [
          {
            id: "a",
            label: "",
            stem: `Give your answer in the form \\(k${u}^{m}${v}^{n}\\).`,
            boxes: formBoxes(K, u, s * n, v, t * n, { value: k * n, feedback: `Raise the number to the power too: \\(${k}^{${n}} = ${K}\\), not \\(${k} \\times ${n}\\).` }),
            rule: { kind: "count", marks: 2, partial: [{ minCorrect: 2, marks: 1 }] },
            markScheme: [`B2 for \\(${monoLatex(K, [[u, s * n], [v, t * n]])}\\)`, `B1 for two of \\(${K}\\), \\(${u}^{${s * n}}\\) and \\(${v}^{${t * n}}\\) correct`],
            explanation: `Raise each part to the power ${n}: \\(${k}^{${n}} = ${K}\\), \\((${monoLatex(1, [[u, s]])})^{${n}} = ${u}^{${s * n}}\\) and \\((${monoLatex(1, [[v, t]])})^{${n}} = ${v}^{${t * n}}\\).\nSo the answer is \\(${monoLatex(K, [[u, s * n], [v, t * n]])}\\).`
          }
        ]
      };
    }

    if (variant === 0) {
      // (k u^s v^t)^2 ÷ (j u^a v^b), the answer has a negative power of v
      const j = [2, 3, 4, 6][(k + n) % 4];
      const top = (k * j) ** 1; // number in the bracket is a multiple of j so the answer is whole
      const K = (top * top) / j;
      const m = 2 * s - (s + a % 3); // power of u in the answer
      const bPow = 2 * t + 1 + (b % 3); // dividing by v^(2t + 1..3) leaves v^-1..-3
      const ansN = 2 * t - bPow;
      const uDiv = s + (a % 3);
      return {
        stem: `Simplify fully \\(\\frac{(${monoLatex(top, [[u, s], [v, t]])})^{2}}{${monoLatex(j, [[u, uDiv], [v, bPow]])}}\\)`,
        parts: [
          {
            id: "a",
            label: "",
            stem: `Give your answer in the form \\(k${u}^{m}${v}^{n}\\), where \\(k\\), \\(m\\) and \\(n\\) are integers.`,
            boxes: formBoxes(K, u, m, v, ansN, { value: (top * 2) / j, feedback: `Square the number in the bracket first: \\(${top}^2 = ${top * top}\\), then divide by ${j}.` }),
            rule: { kind: "count", marks: 3, partial: [{ minCorrect: 2, marks: 2 }, { minCorrect: 1, marks: 1 }] },
            markScheme: [
              `M1 for one of \\(k = ${K}\\), \\(m = ${m}\\), \\(n = ${ansN}\\)`,
              `M1 for two of them`,
              `A1 for \\(${monoLatex(K, [[u, m], [v, ansN]])}\\)`
            ],
            explanation:
              `Square the top: \\((${monoLatex(top, [[u, s], [v, t]])})^{2} = ${monoLatex(top * top, [[u, 2 * s], [v, 2 * t]])}\\).\n` +
              `Divide: \\(${top * top} \\div ${j} = ${K}\\), \\(${u}^{${2 * s} - ${uDiv}} = ${u}^{${m}}\\), \\(${v}^{${2 * t} - ${bPow}} = ${v}^{${ansN}}\\).\n` +
              `So the answer is \\(${monoLatex(K, [[u, m], [v, ansN]])}\\).`
          }
        ]
      };
    }

    // (r^q u^(q s) v^(q t))^(p/q): a fractional power of a monomial with a perfect power for its number
    const q = n; // 2 or 3
    const p = q === 2 ? 3 : 2;
    const r = q === 2 ? [2, 3, 4, 5][k - 2] : [2, 3, 4, 5][k - 2] - (k === 5 ? 1 : 0);
    const inside = r ** q;
    const K = r ** p;
    const ms = q * s;
    const mt = q * t;
    return {
      stem: `Simplify fully \\((${monoLatex(inside, [[u, ms], [v, mt]])})^{\\frac{${p}}{${q}}}\\)`,
      parts: [
        {
          id: "a",
          label: "",
          stem: `Give your answer in the form \\(k${u}^{m}${v}^{n}\\).`,
          boxes: formBoxes(K, u, s * p, v, t * p, { value: r, feedback: `A power of \\(\\frac{${p}}{${q}}\\) means take the ${q === 2 ? "square" : "cube"} root, then raise that to the power ${p}: \\(${inside}^{\\frac{${p}}{${q}}} = ${r}^{${p}} = ${K}\\).` }),
          rule: { kind: "count", marks: 2, partial: [{ minCorrect: 2, marks: 1 }] },
          markScheme: [`B2 for \\(${monoLatex(K, [[u, s * p], [v, t * p]])}\\)`, `B1 for two of \\(${K}\\), \\(${u}^{${s * p}}\\) and \\(${v}^{${t * p}}\\) correct`],
          explanation:
            `\\(${inside}^{\\frac{${p}}{${q}}} = (${q === 2 ? `\\sqrt{${inside}}` : `\\sqrt[3]{${inside}}`})^{${p}} = ${r}^{${p}} = ${K}\\).\n` +
            `For the letters, multiply the powers by \\(\\frac{${p}}{${q}}\\): \\(${ms} \\times \\frac{${p}}{${q}} = ${s * p}\\) and \\(${mt} \\times \\frac{${p}}{${q}} = ${t * p}\\).\n` +
            `So the answer is \\(${monoLatex(K, [[u, s * p], [v, t * p]])}\\).`
        }
      ]
    };
  }
});
