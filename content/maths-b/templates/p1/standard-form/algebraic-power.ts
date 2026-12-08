// SF4: standard form with an algebraic power (pattern catalogue: standard-form.md).
// c = a × 10^(kn); a power of c in standard form, in terms of n (May 2025 P1R Q19(b): M1 M1 A1).
// The answer is two boxes, the number in front and the power, so 0.5 × 10^(-4n) can't pass as standard form.
// Medium: c² or √c with no adjustment (2 marks). Hard: c², c⁻¹ or c^(-1/2) where the number in front
// leaves 1 to 10, so the power changes by 1 (3 marks).
import { defineTemplate } from "@/features/content/template";
import type { ExpressionSpec } from "@/features/marking/types";
import { tidy } from "../../../lib/standard-form";

type Params = { kind: number; a: number; k: number; neg: number };

type Kind = { power: string; latex: string; f: (a: number) => number; p: (k: number) => number; as: number[]; even?: boolean };

/** Which power of c is asked, the values of a that give exact answers, and what it does to the power of 10. */
const KINDS: Record<"medium" | "hard", Kind[]> = {
  medium: [
    { power: "2", latex: "c^{2}", f: (a) => a * a, p: (k) => 2 * k, as: [1.1, 1.2, 1.5, 2, 2.5, 3] },
    { power: "1/2", latex: "c^{\\frac{1}{2}}", f: Math.sqrt, p: (k) => k / 2, as: [1.44, 2.25, 4, 6.25, 9], even: true }
  ],
  hard: [
    { power: "2", latex: "c^{2}", f: (a) => a * a, p: (k) => 2 * k, as: [3.5, 4, 5, 6, 7, 8, 9] },
    { power: "-1", latex: "c^{-1}", f: (a) => 1 / a, p: (k) => -k, as: [2, 4, 5, 8, 1.25, 1.6, 2.5] },
    { power: "-1/2", latex: "c^{-\\frac{1}{2}}", f: (a) => 1 / Math.sqrt(a), p: (k) => -k / 2, as: [4, 6.25, 2.56], even: true }
  ]
};

/** "8n", "-4n", "6n + 1", "-4n - 1" (LaTeX, for inside \( \)). */
function pow(k: number, shift = 0): string {
  const kn = k === 1 ? "n" : k === -1 ? "-n" : `${k}n`;
  return shift === 0 ? kn : `${kn} ${shift > 0 ? "+" : "-"} ${Math.abs(shift)}`;
}

/** The power as a student would type it: "4n - 1", "-2n". */
const expr = (k: number, shift = 0): ExpressionSpec => ({ type: "expression", value: pow(k, shift).replace(/ /g, ""), variables: ["n"] });

export default defineTemplate<Params>({
  id: "mb1-standard-form-algebraic-power",
  subject: "maths-b",
  paper: 1,
  topic: "standard-form",
  specRefs: ["1K"],
  difficulties: ["medium", "hard"],
  status: "approved",
  modelledOn: "SF4: c = a × 10^(kn); a power of c in standard form, in terms of n",
  pick: (rng) => ({ kind: rng.int(0, 2), a: rng.int(0, 6), k: rng.int(2, 6), neg: rng.int(0, 1) }),
  accept: ({ kind, a, k }, difficulty) => {
    const kinds = KINDS[difficulty as "medium" | "hard"];
    if (kind >= kinds.length || a >= kinds[kind].as.length) return false;
    return !kinds[kind].even || k % 2 === 0;
  },
  build: ({ kind, a: ai, k: kAbs, neg }, difficulty) => {
    const K = KINDS[difficulty as "medium" | "hard"][kind];
    const a = K.as[ai];
    const k = neg ? -kAbs : kAbs;
    const raw = tidy(K.f(a)); // number in front before adjusting
    const shift = raw >= 10 ? 1 : raw < 1 ? -1 : 0;
    const mant = tidy(raw / 10 ** shift);
    const p = K.p(k);
    const hard = difficulty === "hard";
    const marks = hard ? 3 : 2;
    const rawLatex = `${raw} \\times 10^{${pow(p)}}`;
    const ansLatex = `${mant} \\times 10^{${pow(p, shift)}}`;

    const mantErrors = [];
    if (shift !== 0) {
      mantErrors.push({
        match: { type: "number" as const, value: raw },
        feedback: `\\(${raw}\\) is ${raw >= 10 ? "10 or more" : "less than 1"}, so this isn't standard form. Write \\(${raw} = ${mant} \\times 10^{${shift}}\\) and change the power.`
      });
    }
    if (K.power === "2" && tidy(2 * a) !== mant) {
      mantErrors.push({ match: { type: "number" as const, value: tidy(2 * a) }, feedback: `Square ${a}, don't double it: \\(${a}^2 = ${raw}\\).` });
    }
    if (K.power === "-1/2" && tidy(Math.sqrt(a)) !== mant) {
      mantErrors.push({ match: { type: "number" as const, value: tidy(Math.sqrt(a)) }, feedback: `The negative power means 1 over the answer: \\(c^{-\\frac{1}{2}} = \\frac{1}{\\sqrt{c}}\\).` });
    }
    const powErrors = [];
    if (shift !== 0) {
      powErrors.push({ match: expr(p, 0), feedback: `The number in front changed from \\(${raw}\\) to \\(${mant}\\), so the power must change by ${shift > 0 ? "+1" : "−1"}.` });
    }
    if (K.power === "2") powErrors.push({ match: expr(k, 2), feedback: `\\((10^{${pow(k)}})^2 = 10^{${pow(2 * k)}}\\): multiply the powers, don't add 2.` });
    if (K.power.startsWith("-")) powErrors.push({ match: expr(-p, shift), feedback: `The negative power of \\(c\\) changes the sign of the power of 10.` });

    const why =
      K.power === "2"
        ? `\\(c^2 = ${a}^2 \\times (10^{${pow(k)}})^2 = ${raw} \\times 10^{${pow(p)}}\\).`
        : K.power === "1/2"
          ? `\\(c^{\\frac{1}{2}} = \\sqrt{${a}} \\times 10^{${pow(k)} \\div 2} = ${raw} \\times 10^{${pow(p)}}\\).`
          : K.power === "-1"
            ? `\\(c^{-1} = \\frac{1}{${a} \\times 10^{${pow(k)}}} = \\frac{1}{${a}} \\times 10^{${pow(-k)}} = ${raw} \\times 10^{${pow(p)}}\\).`
            : `\\(c^{-\\frac{1}{2}} = \\frac{1}{\\sqrt{${a} \\times 10^{${pow(k)}}}} = \\frac{1}{${tidy(Math.sqrt(a))} \\times 10^{${pow(k / 2)}}} = ${raw} \\times 10^{${pow(p)}}\\).`;

    return {
      stem: `Here \\(n\\) stands for a whole number, and \\(c = ${a} \\times 10^{${pow(k)}}\\).`,
      parts: [
        {
          id: "a",
          label: "",
          stem: `Write \\(${K.latex}\\) as \\(a \\times 10^{m}\\), with \\(1 \\leqslant a < 10\\). The power \\(m\\) will involve \\(n\\).`,
          boxes: [
            { id: "work", label: `\\(${K.latex}\\) in any form`, answer: { type: "expression", value: `${raw} × 10^(${pow(p).replace(/ /g, "")})`, variables: ["n"] } },
            { id: "mant", label: "\\(a\\), the number in front", answer: { type: "number", value: mant }, commonErrors: mantErrors },
            { id: "pow", label: "\\(m\\), the power of 10 (in terms of \\(n\\))", answer: expr(p, shift), commonErrors: powErrors }
          ],
          rule: { kind: "final", final: ["mant", "pow"], marks, method: [{ box: "work", marks: marks - 1 }] },
          markScheme: [
            `${hard ? "M1 M1" : "M1"} for a correct value in any form, e.g. \\(${rawLatex}\\)`,
            `A1 for \\(${ansLatex}\\) (both the number in front and the power)`
          ],
          explanation: why + (shift !== 0 ? `\n\\(${raw} = ${mant} \\times 10^{${shift}}\\), so in standard form \\(${K.latex} = ${ansLatex}\\).` : ` This is in standard form.`)
        }
      ]
    };
  }
});
