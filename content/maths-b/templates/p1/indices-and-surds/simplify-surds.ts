// IS3: simplify surds, then add or subtract them (pattern catalogue: indices-and-surds.md).
// Easy: two B1 simplifications. Medium: √A ± √B as k√m (M1 both simplified, A1).
// Hard, as Pearson asks it: √A ± √B = √a, find a (M1 both decomposed, M1 k√m, A1 a).
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import type { ExactSpec } from "@/features/marking/types";
import { surdLatex, surdSpec } from "../../../lib/surds";

type Params = { m: number; coefs: number[]; plus: boolean };

const SQUARE_FREE = [2, 3, 5, 6, 7, 10, 11, 13];

/** Radicand pairs used in past papers: never reproduce them. */
const PAST_PAIRS = new Set(["675,108", "700,343", "1176,600"]);

const root = (n: number) => `\\sqrt{${n}}`;
const surd = (k: number, m: number) => surdLatex(0, k, m);

/** √(k²m) = √(k²) × √m = k√m, for the explanation. */
const decompose = (k: number, m: number) => `${root(k * k * m)} = \\sqrt{${k * k} \\times ${m}} = ${surd(k, m)}`;

export default defineTemplate<Params>({
  id: "mb1-indices-and-surds-simplify-surds",
  subject: "maths-b",
  paper: 1,
  topic: "indices-and-surds",
  specRefs: ["1D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "IS3: simplify surds; add or subtract them; Pearson's √A − √B = √a without a calculator",
  pick: (rng, difficulty) => {
    if (difficulty === "easy") {
      // two different surds to simplify
      return { m: 0, coefs: [rng.int(2, 7), rng.pick(SQUARE_FREE), rng.int(2, 7), rng.pick(SQUARE_FREE)], plus: true };
    }
    const m = rng.pick(difficulty === "hard" ? [2, 3, 5, 6, 7] : SQUARE_FREE.slice(0, 6));
    const max = difficulty === "hard" ? 15 : 8;
    // Pearson's hard version is usually a difference
    return { m, coefs: [rng.int(2, max), rng.int(2, max)], plus: rng.bool(difficulty === "hard" ? 0.3 : 0.5) };
  },
  accept: ({ m, coefs, plus }, difficulty) => {
    if (difficulty === "easy") {
      const [k1, m1, k2, m2] = coefs;
      return k1 * k1 * m1 !== k2 * k2 * m2 && k1 * k1 * m1 <= 300 && k2 * k2 * m2 <= 300 && m1 !== m2;
    }
    const [a, b] = coefs;
    const big = Math.max(a, b) ** 2 * m;
    // different surds, a positive answer that isn't just one of them
    const k = plus ? a + b : a - b;
    // hard: k ≥ 3 so n isn't tiny (2√2 = √8)
    if (a === b || k <= (difficulty === "hard" ? 2 : 1) || big > (difficulty === "hard" ? 1250 : 300)) return false;
    if (PAST_PAIRS.has(`${a * a * m},${b * b * m}`)) return false;
    // hard: at least one radicand in the hundreds, so the decomposition takes thought
    return difficulty !== "hard" || (big >= 300 && k * k * m <= 800);
  },
  build: ({ m, coefs, plus }, difficulty) => {
    if (difficulty === "easy") {
      const [k1, m1, k2, m2] = coefs;
      const parts: QuestionPart[] = [
        [k1, m1],
        [k2, m2]
      ].map(([k, r], i) => ({
        id: i === 0 ? "a" : "b",
        label: i === 0 ? "(a)" : "(b)",
        stem: `Simplify \\(${root(k * k * r)}\\).`,
        boxes: [
          {
            id: "answer",
            answer: surdSpec(0, k, r),
            commonErrors: [
              { match: surdSpec(0, k * k, r), feedback: `You took out the square factor ${k * k}, but outside the root it becomes \\(\\sqrt{${k * k}} = ${k}\\).` }
            ]
          }
        ],
        rule: { kind: "all", marks: 1 },
        markScheme: [`B1 for \\(${surd(k, r)}\\) (fully simplified: the number under the root has no square factor)`],
        explanation: `Find the largest square number that divides ${k * k * r}: it's ${k * k}. \\(${decompose(k, r)}\\).`
      }));
      return { stem: "Write each surd in its simplest form, \\(k\\sqrt{m}\\).", parts };
    }

    const [a, b] = coefs;
    const [A, B] = [a * a * m, b * b * m];
    const sign = plus ? "+" : "-";
    const k = plus ? a + b : a - b;
    const expression = `${root(A)} ${sign} ${root(B)}`;
    const working: ExactSpec[] = [surdSpec(0, a, m), surdSpec(0, b, m)];
    const together = plus ? A + B : A - B;
    const naive: ExactSpec = { type: "exact", value: `√${together}` };
    const steps = `\\(${decompose(a, m)}\\) and \\(${decompose(b, m)}\\), so \\(${expression} = ${surd(a, m)} ${sign} ${surd(b, m)} = ${surd(k, m)}\\)`;

    if (difficulty === "medium") {
      return {
        stem: "",
        parts: [
          {
            id: "a",
            label: "",
            stem: `Simplify \\(${expression}\\).\nGive your answer in the form \\(k\\sqrt{${m}}\\), where \\(k\\) is a whole number. Do not use a calculator.`,
            boxes: [
              {
                id: "working",
                label: `Working: \\(${root(A)}\\) and \\(${root(B)}\\) as simplified surds`,
                answer: { type: "tuple", items: working }
              },
              {
                id: "answer",
                answer: surdSpec(0, k, m),
                commonErrors: [{ match: naive, feedback: `\\(${expression}\\) isn't \\(\\sqrt{${A} ${sign} ${B}}\\): simplify each surd first, then collect them like terms.` }]
              }
            ],
            rule: { kind: "final", final: "answer", marks: 2, method: [{ box: "working", marks: 1 }] },
            markScheme: [`M1 for both surds simplified: \\(${surd(a, m)}\\) and \\(${surd(b, m)}\\)`, `A1 for \\(${surd(k, m)}\\) cao`],
            explanation: `${steps}.`
          }
        ]
      };
    }

    // hard: Pearson's √A ± √B = √n
    const n = k * k * m;
    return {
      stem: "",
      parts: [
        {
          id: "a",
          label: "",
          stem: `\\(${expression} = \\sqrt{n}\\), where \\(n\\) is a whole number.\nFind the value of \\(n\\). Do not use a calculator, and show each step of your working.`,
          boxes: [
            {
              id: "working",
              label: `Working: \\(${root(A)}\\) and \\(${root(B)}\\) as simplified surds`,
              answer: { type: "tuple", items: working }
            },
            { id: "combined", label: `Working: \\(${expression}\\) as one surd \\(k\\sqrt{${m}}\\)`, answer: surdSpec(0, k, m) },
            {
              id: "n",
              label: "\\(n =\\)",
              answer: { type: "number", value: n },
              commonErrors: [
                { match: { type: "number" as const, value: together }, feedback: `\\(${expression}\\) isn't \\(\\sqrt{${A} ${sign} ${B}}\\): simplify each surd first.` },
                { match: { type: "number" as const, value: k * m }, feedback: `\\(${surd(k, m)} = \\sqrt{${k}^{2} \\times ${m}}\\): square the ${k} before you put it under the root.` },
                { match: { type: "number" as const, value: k }, feedback: `${k} is the number in front of \\(\\sqrt{${m}}\\). Write \\(${surd(k, m)}\\) as a single square root.` }
              ].filter((e, i, all) => e.match.value !== n && e.match.value > 0 && all.findIndex((o) => o.match.value === e.match.value) === i)
            }
          ],
          rule: {
            kind: "final",
            final: "n",
            marks: 3,
            method: [
              { box: "working", marks: 1 },
              { box: "combined", marks: 1 }
            ]
          },
          markScheme: [
            `M1 for both numbers split with a square factor: \\(\\sqrt{${a * a} \\times ${m}}\\) and \\(\\sqrt{${b * b} \\times ${m}}\\), i.e. \\(${surd(a, m)}\\) and \\(${surd(b, m)}\\)`,
            `M1 for \\(${surd(k, m)}\\)`,
            `A1 for \\(n = ${n}\\) cao`
          ],
          explanation: `${steps}. Then \\(${surd(k, m)} = \\sqrt{${k * k}} \\times \\sqrt{${m}} = \\sqrt{${k * k} \\times ${m}} = \\sqrt{${n}}\\), so \\(n = ${n}\\).`
        }
      ]
    };
  }
});
