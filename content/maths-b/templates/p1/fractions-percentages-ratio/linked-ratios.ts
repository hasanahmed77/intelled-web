// FP3: ratios linked through a shared term (pattern catalogue: fractions-percentages-ratio.md).
// Easy: combine A : B and B : C into A : B : C (M1 a common value for B, A1).
// Medium: one amount given, find another (M1 common value, M1 one part, A1).
// Hard: three ratios chained to find a fourth in simplest form (M1 one linked fraction, M1
// another, A1), as in Nov 2024 P1 (fraction or ratio approach both shown in the explanation).
import { defineTemplate } from "@/features/content/template";
import { fractionValueSpec, gcd, improperLatex, lcm, ratioText, simplifyRatio } from "../../../lib/fractions";

type Params = { variant: "combine" | "amount" | "chain"; r1: [number, number]; r2: [number, number]; r3: [number, number]; context: number; amount: number };

const CONTEXTS = [
  { items: ["students who walk", "students who cycle", "students who come by bus"], short: ["walk", "cycle", "bus"], place: "At a school" },
  { items: ["red pens", "blue pens", "green pens"], short: ["red", "blue", "green"], place: "In a box of pens" },
  { items: ["adults", "children", "teenagers"], short: ["adults", "children", "teenagers"], place: "At a concert" },
  { items: ["oak trees", "pine trees", "birch trees"], short: ["oak", "pine", "birch"], place: "In a forest" }
];

/** C : D from A : B = r1, A : D = r3, B : C = r2: C/D = (C/B)(B/A)(A/D). */
const chainCD = (r1: [number, number], r2: [number, number], r3: [number, number]) => simplifyRatio([r2[1] * r1[1] * r3[0], r2[0] * r1[0] * r3[1]]);

const coprime = ([a, b]: [number, number]) => gcd(a, b) === 1 && a !== b;

export default defineTemplate<Params>({
  id: "mb1-fractions-percentages-ratio-linked-ratios",
  subject: "maths-b",
  paper: 1,
  topic: "fractions-percentages-ratio",
  specRefs: ["1H"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "FP3: ratios linked through a shared term; combine, use an amount, or chain three ratios",
  pick: (rng, difficulty) => {
    const r = (): [number, number] => [rng.int(1, 9), rng.int(1, 9)];
    const variant = difficulty === "easy" ? "combine" : difficulty === "medium" ? "amount" : "chain";
    return { variant, r1: r(), r2: r(), r3: r(), context: rng.int(0, CONTEXTS.length - 1), amount: rng.int(2, 30) };
  },
  accept: ({ variant, r1, r2, r3 }) => {
    if (!coprime(r1) || !coprime(r2)) return false;
    const L = lcm(r1[1], r2[0]);
    if (variant === "combine") {
      // Easy: one shared value is a multiple of the other, and it needs scaling
      return r1[1] !== r2[0] && (r1[1] % r2[0] === 0 || r2[0] % r1[1] === 0) && L <= 30;
    }
    if (variant === "amount") return r1[1] !== r2[0] && r1[1] % r2[0] !== 0 && r2[0] % r1[1] !== 0 && L <= 36;
    // chain: A:B = r1, A:D = r3, B:C = r2; C:D needs every step
    if (!coprime(r3) || r1[0] === r3[0]) return false;
    const [c, d] = chainCD(r1, r2, r3);
    return c !== d && c <= 150 && d <= 150 && c > 1 && d > 1;
  },
  build: ({ variant, r1, r2, r3, context, amount }) => {
    const L = lcm(r1[1], r2[0]);
    const k1 = L / r1[1];
    const k2 = L / r2[0];
    const combined = simplifyRatio([r1[0] * k1, L, r2[1] * k2]);

    if (variant === "combine") {
      return {
        stem: "",
        parts: [
          {
            id: "a",
            label: "",
            stem: `\\(A : B = ${r1[0]} : ${r1[1]}\\) and \\(B : C = ${r2[0]} : ${r2[1]}\\)\nFind \\(A : B : C\\). Give your answer in its simplest form.`,
            boxes: [
              { id: "b", label: "The value for \\(B\\) in both ratios (lowest common multiple)", answer: { type: "number", value: L } },
              { id: "x", label: "\\(A\\)", answer: { type: "number", value: combined[0] } },
              { id: "y", label: "\\(B\\)", answer: { type: "number", value: combined[1] } },
              { id: "z", label: "\\(C\\)", answer: { type: "number", value: combined[2] } }
            ],
            rule: { kind: "final", final: ["x", "y", "z"], marks: 2, method: [{ box: "b", marks: 1 }] },
            markScheme: [`M1 for making \\(B\\) the same in both: \\(${ratioText([r1[0] * k1, L])}\\) and \\(${ratioText([L, r2[1] * k2])}\\)`, `A1 for \\(${ratioText(combined)}\\)`],
            explanation: `\\(B\\) is ${r1[1]} in the first ratio and ${r2[0]} in the second. Make both ${L}: \\(A : B = ${ratioText([r1[0] * k1, L])}\\) and \\(B : C = ${ratioText([L, r2[1] * k2])}\\).\nSo \\(A : B : C = ${ratioText([r1[0] * k1, L, r2[1] * k2])}\\)${ratioText(combined) !== ratioText([r1[0] * k1, L, r2[1] * k2]) ? ` \\(= ${ratioText(combined)}\\)` : ""}.`
          }
        ]
      };
    }

    if (variant === "amount") {
      const ctx = CONTEXTS[context];
      const full = [r1[0] * k1, L, r2[1] * k2];
      const g = full.reduce((a, x) => gcd(a, x), 0);
      const parts = full.map((x) => x / g);
      const each = amount;
      const values = parts.map((x) => x * each);
      return {
        stem: "",
        parts: [
          {
            id: "a",
            label: "",
            stem:
              `${ctx.place}, the ratio of ${ctx.items[0]} to ${ctx.items[1]} is \\(${ratioText(r1)}\\) and the ratio of ${ctx.items[1]} to ${ctx.items[2]} is \\(${ratioText(r2)}\\).\n` +
              `There are ${values[2]} ${ctx.items[2]}.\nWork out the number of ${ctx.items[0]}.`,
            boxes: [
              { id: "b", label: `The number for ${ctx.short[1]} in both ratios (lowest common multiple)`, answer: { type: "number", value: L } },
              { id: "part", label: "One part of the combined ratio", answer: { type: "number", value: each } },
              {
                id: "answer",
                label: `Number of ${ctx.items[0]}`,
                answer: { type: "number", value: values[0] },
                commonErrors: [{ match: { type: "number" as const, value: (values[2] / r2[1]) * r1[0] }, feedback: `The ${ctx.short[1]} numbers in the two ratios (${r1[1]} and ${r2[0]}) aren't the same, so make them equal before using ${values[2]}.` }].filter(
                  (e) => Math.abs(e.match.value - values[0]) > 1e-9
                )
              }
            ],
            rule: { kind: "final", final: "answer", marks: 3, method: [{ box: "b", marks: 1 }, { box: "part", marks: 1 }] },
            markScheme: [
              `M1 for a combined ratio: ${ctx.short.join(" : ")} \\(= ${ratioText(full)}\\)${g > 1 ? ` \\(= ${ratioText(parts)}\\)` : ""}`,
              `M1 for one part: \\(${values[2]} \\div ${parts[2]} = ${each}\\)`,
              `A1 for ${values[0]} cao`
            ],
            explanation:
              `Make the ${ctx.short[1]} numbers the same (${L}): ${ctx.short[0]} : ${ctx.short[1]} \\(= ${ratioText([full[0], L])}\\) and ${ctx.short[1]} : ${ctx.short[2]} \\(= ${ratioText([L, full[2]])}\\).\n` +
              `So ${ctx.short.join(" : ")} \\(= ${ratioText(full)}\\)${g > 1 ? ` \\(= ${ratioText(parts)}\\)` : ""}. ${values[2]} ${ctx.items[2]} are ${parts[2]} parts, so one part is ${each}.\n` +
              `Number of ${ctx.items[0]}: \\(${parts[0]} \\times ${each} = ${values[0]}\\).`
          }
        ]
      };
    }

    // chain: A:B = r1, A:D = r3, B:C = r2 → C:D
    const [c, d] = chainCD(r1, r2, r3);
    // B/D = (B/A)(A/D); C/D = (C/B)(B/D)
    const [bdTop, bdBottom] = simplifyRatio([r1[1] * r3[0], r1[0] * r3[1]]);
    return {
      stem: "",
      parts: [
        {
          id: "a",
          label: "",
          stem: `\\(A\\), \\(B\\), \\(C\\) and \\(D\\) are positive numbers with\n\\(A : B = ${r1[0]} : ${r1[1]}\\)\n\\(A : D = ${r3[0]} : ${r3[1]}\\)\n\\(B : C = ${r2[0]} : ${r2[1]}\\)\nFind \\(C : D\\). Give your answer in its simplest form.`,
          boxes: [
            { id: "bd", label: "\\(\\frac{B}{D}\\) as a fraction", answer: fractionValueSpec(bdTop, bdBottom) },
            { id: "cd", label: "\\(\\frac{C}{D}\\) as a fraction", answer: fractionValueSpec(c, d) },
            { id: "x", label: "\\(C\\)", answer: { type: "number", value: c } },
            { id: "y", label: "\\(D\\)", answer: { type: "number", value: d } }
          ],
          rule: { kind: "final", final: ["x", "y"], marks: 3, method: [{ box: "bd", marks: 1 }, { box: "cd", marks: 1 }] },
          markScheme: [
            `M1 for linking two of the ratios, e.g. \\(\\frac{B}{D} = \\frac{B}{A} \\times \\frac{A}{D} = ${improperLatex(r1[1], r1[0])} \\times ${improperLatex(r3[0], r3[1])}\\) (or \\(B : D = ${ratioText([bdTop, bdBottom])}\\))`,
            `M1 for \\(\\frac{C}{D} = \\frac{C}{B} \\times \\frac{B}{D} = ${improperLatex(r2[1], r2[0])} \\times ${improperLatex(bdTop, bdBottom)}\\)`,
            `A1 for \\(C : D = ${c} : ${d}\\)`
          ],
          explanation:
            `Link the ratios through \\(A\\) and \\(B\\). \\(\\frac{B}{D} = \\frac{B}{A} \\times \\frac{A}{D} = ${improperLatex(r1[1], r1[0])} \\times ${improperLatex(r3[0], r3[1])} = ${improperLatex(bdTop, bdBottom)}\\).\n` +
            `\\(\\frac{C}{D} = \\frac{C}{B} \\times \\frac{B}{D} = ${improperLatex(r2[1], r2[0])} \\times ${improperLatex(bdTop, bdBottom)} = ${improperLatex(r2[1] * bdTop, r2[0] * bdBottom)}\\)` +
            `${r2[1] * bdTop !== c || r2[0] * bdBottom !== d ? ` \\(= ${improperLatex(c, d)}\\)` : ""}, so \\(C : D = ${c} : ${d}\\).`
        }
      ]
    };
  }
});
