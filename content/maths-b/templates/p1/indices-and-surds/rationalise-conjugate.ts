// IS6: rationalise a two-term denominator and give the answer in a form (pattern
// catalogue: indices-and-surds.md). Marks as Pearson: M1 multiply top and bottom by the
// conjugate (working box: the new denominator), M1 expand the numerator (working box),
// A1 the answer in the form. The "a + √b" version has a fourth mark, B1, for a + b√c first.
import { defineTemplate, type Difficulty } from "@/features/content/template";
import type { ExactSpec } from "@/features/marking/types";
import type { Rng } from "@/shared/lib/rng";
import { rootFormLatex, rootFormSpec, simplifyRoot, surdLatex, surdSpec, surdValue } from "../../../lib/surds";

/**
 * - number: k / (s + t√c)
 * - form:   (P + Q√c) / (s + t√c) = a + b√c
 * - root:   the same, answer as a + √(b²c)
 * - surds:  (√c ∓ √e) / (√c ± √e)
 */
type Variant = "number" | "form" | "root" | "surds";

type Params = { variant: Variant; c: number; s: number; t: number; a: number; b: number; e: number; minusOnTop: boolean };

const SQUARE_FREE = [2, 3, 5, 6, 7, 10, 11, 13];

function pickDenominator(rng: Rng): { s: number; t: number } {
  // Pearson uses both "r − √c" and "r√c − 1"
  if (rng.bool(0.7)) return { s: rng.int(2, 7), t: rng.bool() ? 1 : -1 };
  return { s: rng.bool() ? 1 : -1, t: rng.int(2, 4) };
}

function pick(rng: Rng, difficulty: Difficulty): Params {
  const variant: Variant = difficulty === "easy" ? "number" : difficulty === "medium" ? "form" : rng.bool() ? "root" : "surds";
  const c = rng.pick(SQUARE_FREE);
  const { s, t } = pickDenominator(rng);
  const nonZero = (max: number) => rng.int(1, max) * (rng.bool() ? 1 : -1);
  return {
    variant,
    c,
    s,
    t,
    a: variant === "number" ? 0 : nonZero(9),
    b: variant === "root" ? rng.int(2, 5) : nonZero(variant === "number" ? 6 : 5),
    e: rng.pick(SQUARE_FREE),
    minusOnTop: rng.bool()
  };
}

/** "3√2 − 1" style: the surd leads, so its conjugate flips the whole number (3√2 + 1). */
const surdFirst = ({ s, t }: { s: number; t: number }) => Math.abs(s) === 1 && Math.abs(t) > 1;

/** The conjugate [s′, t′] of s + t√c, as written. */
const conjugateOf = (p: { s: number; t: number }): [number, number] => (surdFirst(p) ? [-p.s, p.t] : [p.s, -p.t]);

/** The denominator after multiplying by the conjugate. */
function d(p: { s: number; t: number; c: number }): number {
  const [cs, ct] = conjugateOf(p);
  return p.s * cs + p.t * ct * p.c;
}

/** s + t√c with the surd first when s is ±1 ("3\sqrt{2} - 1"). */
function binomialLatex(s: number, t: number, c: number): string {
  if (Math.abs(s) !== 1) return surdLatex(s, t, c);
  return `${surdLatex(0, t, c)} ${s < 0 ? "-" : "+"} 1`;
}

/** The numerator: for "number" the whole number k = g·d with answer g(s − t√c); otherwise (a + b√c)(s + t√c). */
function numerator(p: Params): { P: number; Q: number } {
  if (p.variant === "number") return { P: p.b * d(p), Q: 0 };
  return { P: p.a * p.s + p.b * p.t * p.c, Q: p.a * p.t + p.b * p.s };
}

/** The answer a + b√c. */
function answer(p: Params): { a: number; b: number; c: number } {
  const [cs, ct] = conjugateOf(p);
  if (p.variant === "number") return { a: p.b * cs, b: p.b * ct, c: p.c };
  return { a: p.a, b: p.b, c: p.c };
}

/** Surd over surd: (√c − √e)/(√c + √e) (or + over −) = ((c + e) ∓ 2√(ce)) / (c − e). */
function surdsAnswer({ c, e, minusOnTop }: Params) {
  const { k, m } = simplifyRoot(c * e);
  const sign = minusOnTop ? -1 : 1;
  const den = c - e;
  return { top: c + e, middle: sign * 2 * k, m, den, a: (c + e) / den, b: (sign * 2 * k) / den };
}

export default defineTemplate<Params>({
  id: "mb1-indices-and-surds-rationalise-conjugate",
  subject: "maths-b",
  paper: 1,
  topic: "indices-and-surds",
  specRefs: ["1D", "1E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "IS6: rationalise a two-term denominator; answer in the form a + b√c or a + √b",
  pick,
  accept: (p) => {
    if (p.variant === "surds") {
      const r = surdsAnswer(p);
      // a real division: never by 1
      return p.c !== p.e && Math.abs(r.den) <= 2 && r.den !== 1 && Number.isInteger(r.a) && Number.isInteger(r.b) && r.m > 1 && r.a !== 0 && !(p.c === 3 && p.e === 5);
    }
    const den = d(p);
    const { P, Q } = numerator(p);
    const big = p.variant === "number" ? Math.abs(P) <= 60 : Math.abs(P) <= 80 && Math.abs(Q) <= 40;
    // a real division: |d| ≥ 2 (easy may divide by 1 less often), a two-term numerator above easy
    const divides = p.variant === "number" ? Math.abs(den) >= 2 && Math.abs(den) <= 15 : Math.abs(den) >= 2 && Math.abs(den) <= 30;
    // easy: a positive whole number on top
    return big && divides && (p.variant === "number" ? P > 0 : P !== 0 && Q !== 0);
  },
  build: (p) => {
    const { c } = p;

    if (p.variant === "surds") {
      const r = surdsAnswer(p);
      const [topSign, bottomSign] = p.minusOnTop ? ["-", "+"] : ["+", "-"];
      const fraction = `\\frac{\\sqrt{${p.c}} ${topSign} \\sqrt{${p.e}}}{\\sqrt{${p.c}} ${bottomSign} \\sqrt{${p.e}}}`;
      const conjugate = `\\sqrt{${p.c}} ${topSign} \\sqrt{${p.e}}`;
      const numeratorValue = surdValue(r.top, r.middle, r.m);
      return {
        stem: "",
        parts: [
          {
            id: "a",
            label: "",
            stem: `Write \\(${fraction}\\) in the form \\(a + b\\sqrt{${r.m}}\\), where \\(a\\) and \\(b\\) are integers.\nDo not use a calculator, and show your working.`,
            boxes: [
              {
                id: "denominator",
                label: `Working: the denominator after multiplying top and bottom by \\(${conjugate}\\)`,
                answer: { type: "number", value: r.den },
                commonErrors: [{ match: { type: "number" as const, value: p.c + p.e }, feedback: `\\((\\sqrt{${p.c}} + \\sqrt{${p.e}})(\\sqrt{${p.c}} - \\sqrt{${p.e}}) = ${p.c} - ${p.e}\\): the middle terms cancel and the squares subtract.` }]
              },
              { id: "numerator", label: "Working: the numerator, multiplied out and simplified", answer: { type: "exact", value: numeratorValue } },
              {
                id: "answer",
                answer: surdSpec(r.a, r.b, r.m),
                commonErrors: [
                  { match: surdSpec(r.top, r.middle, r.m), feedback: `That's the numerator: divide every term by the denominator, ${r.den}.` },
                  { match: surdSpec(-r.a, -r.b, r.m), feedback: `Check the sign of the denominator: \\(${p.c} - ${p.e} = ${r.den}\\).` }
                ].filter((e, i, all) => e.match.value !== surdValue(r.a, r.b, r.m) && all.findIndex((o) => o.match.value === e.match.value) === i)
              }
            ],
            rule: {
              kind: "final",
              final: "answer",
              marks: 3,
              method: [
                { box: "denominator", marks: 1 },
                { box: "numerator", marks: 1 }
              ]
            },
            markScheme: [
              `M1 for multiplying top and bottom by \\(${conjugate}\\)`,
              `M1 for expanding the numerator and the denominator: \\(\\frac{${surdLatex(r.top, r.middle, r.m)}}{${r.den}}\\)`,
              `A1 for \\(${surdLatex(r.a, r.b, r.m)}\\) cao`
            ],
            explanation: `Multiply the top and the bottom by \\(${conjugate}\\). Bottom: \\((\\sqrt{${p.c}} + \\sqrt{${p.e}})(\\sqrt{${p.c}} - \\sqrt{${p.e}}) = ${p.c} - ${p.e} = ${r.den}\\). Top: \\((${conjugate})^{2} = ${p.c} ${topSign} 2\\sqrt{${p.c * p.e}} + ${p.e} = ${surdLatex(r.top, r.middle, r.m)}\\)${simplifyRoot(p.c * p.e).k > 1 ? `, using \\(\\sqrt{${p.c * p.e}} = ${surdLatex(0, simplifyRoot(p.c * p.e).k, r.m)}\\)` : ""}. Divide each term by ${r.den}: \\(${surdLatex(r.a, r.b, r.m)}\\).`
          }
        ]
      };
    }

    const den = d(p);
    const { P, Q } = numerator(p);
    const ans = answer(p);
    const denominatorLatex = binomialLatex(p.s, p.t, c);
    const [cs, ct] = conjugateOf(p);
    const conjugateLatex = binomialLatex(cs, ct, c);
    const top = p.variant === "number" ? `${P}` : surdLatex(P, Q, c);
    const fraction = `\\frac{${top}}{${denominatorLatex}}`;
    // numerator × conjugate = den × answer
    const [nA, nB] = [den * ans.a, den * ans.b];
    const root = p.variant === "root";
    const formText = root ? `\\(a + \\sqrt{b}\\)` : `\\(a + b\\sqrt{${c}}\\)`;

    const answerSpec: ExactSpec = root ? rootFormSpec(ans.a, ans.b * ans.b * c) : surdSpec(ans.a, ans.b, c);
    const finalErrors = [
      { match: surdSpec(nA, nB, c), feedback: `That's the numerator: divide every term by the denominator, ${den}.` },
      ...(den < 0 ? [{ match: surdSpec(-ans.a, -ans.b, c), feedback: `Check the sign: the denominator is ${den}.` }] : []),
      ...(root ? [{ match: surdSpec(ans.a, ans.b, c), feedback: `Nearly: now write \\(${surdLatex(0, ans.b, c)}\\) as a single root, \\(\\sqrt{${ans.b * ans.b} \\times ${c}}\\).` }] : [])
    ].filter((e, i, all) => e.match.value !== answerSpec.value && all.findIndex((o) => o.match.value === e.match.value) === i);

    const boxes = [
      {
        id: "denominator",
        label: `Working: the denominator after multiplying top and bottom by \\(${conjugateLatex}\\)`,
        answer: { type: "number" as const, value: den },
        commonErrors: [
          {
            match: { type: "number" as const, value: -den + 2 * p.s * cs },
            feedback: `\\((${denominatorLatex})(${conjugateLatex})\\): the surd terms cancel, leaving \\(${p.s * cs} ${p.t * ct * c < 0 ? "-" : "+"} ${Math.abs(p.t * ct * c)} = ${den}\\). Check the signs.`
          }
        ]
      },
      { id: "numerator", label: "Working: the numerator, multiplied out and simplified", answer: { type: "exact" as const, value: surdValue(nA, nB, c) } },
      ...(root ? [{ id: "form", label: `Working: the answer in the form \\(a + b\\sqrt{${c}}\\)`, answer: surdSpec(ans.a, ans.b, c) }] : []),
      { id: "answer", answer: answerSpec, commonErrors: finalErrors }
    ];

    const topTimes = p.variant === "number" ? `${P}(${conjugateLatex})` : `(${top})(${conjugateLatex})`;
    const rootStep = root ? ` Finally \\(${surdLatex(0, ans.b, c)} = \\sqrt{${ans.b * ans.b} \\times ${c}} = \\sqrt{${ans.b * ans.b * c}}\\), so the answer is \\(${rootFormLatex(ans.a, ans.b * ans.b * c)}\\).` : "";
    const finalLatex = root ? rootFormLatex(ans.a, ans.b * ans.b * c) : surdLatex(ans.a, ans.b, c);

    return {
      stem: "",
      parts: [
        {
          id: "a",
          label: "",
          stem: `Write \\(${fraction}\\) in the form ${formText}, where \\(a\\) and \\(b\\) are integers.\nDo not use a calculator, and show your working.`,
          boxes,
          rule: {
            kind: "final",
            final: "answer",
            marks: root ? 4 : 3,
            method: [{ box: "denominator", marks: 1 }, { box: "numerator", marks: 1 }, ...(root ? [{ box: "form", marks: 1 }] : [])]
          },
          markScheme: [
            `M1 for multiplying top and bottom by \\(${conjugateLatex}\\)`,
            `M1 for expanding the numerator and the denominator: \\(\\frac{${surdLatex(nA, nB, c)}}{${den}}\\)`,
            ...(root ? [`A1 for \\(${surdLatex(ans.a, ans.b, c)}\\)`, `B1 for \\(${finalLatex}\\)`] : [`A1 for \\(${finalLatex}\\) cao`])
          ],
          explanation: `Multiply the top and the bottom by \\(${conjugateLatex}\\), so the surds in the denominator cancel. Bottom: \\((${denominatorLatex})(${conjugateLatex}) = ${p.s * cs} ${p.t * ct * c < 0 ? "-" : "+"} ${Math.abs(p.t * ct * c)} = ${den}\\). Top: \\(${topTimes} = ${surdLatex(nA, nB, c)}\\). Divide each term by ${den}: \\(${surdLatex(ans.a, ans.b, c)}\\).${rootStep}`
        }
      ]
    };
  }
});
