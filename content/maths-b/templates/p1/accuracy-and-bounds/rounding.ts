// AB1: round to decimal places or significant figures (pattern catalogue: accuracy-and-bounds.md).
// From the specification (1I); B1 per rounding. The written form is checked (0.0470, not 0.047).
// Easy: an ordinary decimal to d.p. and to s.f.
// Medium: a small decimal (leading zeros) and a large whole number (place-holding zeros) to s.f.
// Hard: a calculation, then its value to d.p. and to s.f. where a trailing zero must be kept.
import { defineTemplate } from "@/features/content/template";
import { roundDp, writeDp, writeSf, writtenSpec } from "../../../lib/bounds";

type Params = { digits: number[]; dp: number; sf: number; small: number; big: number; calc: number };

/** Hard calculations: the value, how to show it in LaTeX, and a near-miss that rounds up to a trailing zero. */
const CALCS = [
  { latex: "\\sqrt{63.9} \\times 1.25", f: () => Math.sqrt(63.9) * 1.25 },
  { latex: "\\frac{48.6}{3.1^2}", f: () => 48.6 / 3.1 ** 2 },
  { latex: "\\frac{7.2 + 13.85}{2.6}", f: () => (7.2 + 13.85) / 2.6 },
  { latex: "2.4^3 - \\sqrt{30}", f: () => 2.4 ** 3 - Math.sqrt(30) },
  { latex: "\\frac{1}{0.37} + 0.9^2", f: () => 1 / 0.37 + 0.81 },
  { latex: "\\sqrt{\\frac{150}{2.3}}", f: () => Math.sqrt(150 / 2.3) },
  { latex: "\\frac{5.6 \\times 8.9}{4.95}", f: () => (5.6 * 8.9) / 4.95 },
  { latex: "\\frac{19.7}{\\sqrt{3.5}}", f: () => 19.7 / Math.sqrt(3.5) },
  { latex: "\\frac{6.3^2 - 4.1}{5.2}", f: () => (6.3 ** 2 - 4.1) / 5.2 },
  { latex: "\\sqrt{12.8^2 + 7.5^2}", f: () => Math.sqrt(12.8 ** 2 + 7.5 ** 2) },
  { latex: "\\frac{3.75}{0.64} - 1.9", f: () => 3.75 / 0.64 - 1.9 },
  { latex: "\\frac{\\sqrt{88}}{1.7 + 0.45}", f: () => Math.sqrt(88) / (1.7 + 0.45) },
  { latex: "4.6 \\times \\sqrt{7.3} - 2.8", f: () => 4.6 * Math.sqrt(7.3) - 2.8 },
  { latex: "\\frac{27.4}{1.15^3}", f: () => 27.4 / 1.15 ** 3 },
  { latex: "\\frac{9.81 \\times 2.4^2}{2}", f: () => (9.81 * 2.4 ** 2) / 2 },
  { latex: "\\sqrt{\\frac{3.9 + 8.25}{0.6}}", f: () => Math.sqrt((3.9 + 8.25) / 0.6) }
];

const ORD = ["", "1", "2", "3", "4"];
const dpWords = (n: number) => `${ORD[n]} decimal place${n === 1 ? "" : "s"}`;
const sfWords = (n: number) => `${ORD[n]} significant figure${n === 1 ? "" : "s"}`;

/** Every rounding answer as a box with its common errors (only the ones that differ from the answer). */
function box(id: string, label: string, written: string, errors: { value: string; feedback: string }[]) {
  const seen = new Set([written]);
  return {
    id,
    label,
    answer: writtenSpec(written),
    commonErrors: errors
      .filter((e) => (seen.has(e.value) ? false : (seen.add(e.value), true)))
      .map((e) => ({ match: writtenSpec(e.value), feedback: e.feedback }))
  };
}

export default defineTemplate<Params>({
  id: "mb1-accuracy-and-bounds-rounding",
  subject: "maths-b",
  paper: 1,
  topic: "accuracy-and-bounds",
  specRefs: ["1I"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AB1 (from the specification): round to decimal places and significant figures, keeping the zeros that count",
  pick: (rng) => ({
    digits: [rng.int(1, 9), ...Array.from({ length: 6 }, () => rng.int(0, 9))],
    dp: rng.int(1, 3),
    sf: rng.int(2, 3),
    small: rng.int(2, 4),
    big: rng.int(5, 7),
    calc: rng.int(0, CALCS.length - 1)
  }),
  accept: ({ digits, dp, sf, small, big, calc }, difficulty) => {
    if (difficulty === "easy") {
      // a number like 37.48261: two whole digits, five decimals; both roundings change it
      const n = Number(`${digits[0]}${digits[1]}.${digits.slice(2).join("")}`);
      return dp <= 2 && digits[6] !== 0 && writeDp(n, dp) !== writeSf(n, sf) && Number(writeSf(n, sf)) !== n;
    }
    if (difficulty === "medium") {
      const s = Number(`0.${"0".repeat(small - 1)}${digits[0]}${digits[1]}${digits[2]}${digits[3]}`);
      const b = Number(`${digits[4] % 9 + 1}${digits.slice(0, big - 1).join("")}`);
      return digits[3] !== 0 && writeSf(s, sf).length > 2 && writeSf(b, sf) !== String(b);
    }
    const v = CALCS[calc].f();
    return v > 1 && writeSf(v, 3) !== writeDp(v, dp);
  },
  build: ({ digits, dp, sf, small, big, calc }, difficulty) => {
    if (difficulty === "easy") {
      const n = Number(`${digits[0]}${digits[1]}.${digits.slice(2).join("")}`);
      const a = writeDp(n, dp);
      const b = writeSf(n, sf);
      const truncDp = (Math.trunc(n * 10 ** dp) / 10 ** dp).toFixed(dp);
      return {
        stem: `Write the number \\(${n}\\)`,
        parts: [
          {
            id: "a",
            label: "",
            stem: `(i) correct to ${dpWords(dp)}\n(ii) correct to ${sfWords(sf)}`,
            boxes: [
              box("dp", `(i) to ${dpWords(dp)}`, a, [{ value: truncDp, feedback: `Look at the next digit: it is 5 or more, so round up.` }]),
              box("sf", `(ii) to ${sfWords(sf)}`, b, [{ value: writeDp(n, sf), feedback: `Significant figures count from the first non-zero digit, not from the decimal point.` }])
            ],
            rule: { kind: "each", marks: { dp: 1, sf: 1 } },
            markScheme: [`B1 for ${a}`, `B1 for ${b}`],
            explanation:
              `(i) Keep ${dp} digit${dp === 1 ? "" : "s"} after the decimal point and look at the next one to decide whether to round up: ${a}.\n` +
              `(ii) Count ${sf} digits from the first non-zero digit (${String(n)[0]}) and look at the next one: ${b}.`
          }
        ]
      };
    }

    if (difficulty === "medium") {
      const s = Number(`0.${"0".repeat(small - 1)}${digits[0]}${digits[1]}${digits[2]}${digits[3]}`);
      const b = Number(`${digits[4] % 9 + 1}${digits.slice(0, big - 1).join("")}`);
      const ws = writeSf(s, sf);
      const wb = writeSf(b, sf);
      const sAsDp = writeDp(s, sf);
      const bTrunc = wb.replace(/0+$/, "") || wb;
      const bGrouped = wb.replace(/\B(?=(\d{3})+$)/g, "\\,");
      const nGrouped = String(b).replace(/\B(?=(\d{3})+$)/g, "\\,");
      return {
        stem: `Write each number correct to ${sfWords(sf)}.`,
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: `\\(${s}\\)`,
            boxes: [
              box("small", `\\(${s}\\) to ${sfWords(sf)}`, ws, [
                ...(/^0\.0*$/.test(sAsDp) ? [] : [{ value: sAsDp, feedback: `The zeros at the start of \\(${s}\\) aren't significant: start counting at the first non-zero digit, ${digits[0]}.` }]),
                { value: String(Number(ws)), feedback: `Keep the zero at the end: ${ws} shows the answer is correct to ${sf} significant figures.` }
              ])
            ],
            rule: { kind: "all", marks: 1 },
            markScheme: [`B1 for ${ws}`],
            explanation: `Leading zeros aren't significant. Count ${sf} figures from the first non-zero digit (${digits[0]}) and look at the next digit: \\(${s}\\) is ${ws} to ${sfWords(sf)}.`
          },
          {
            id: "b",
            label: "(b)",
            stem: `\\(${nGrouped}\\)`,
            boxes: [
              box("big", `\\(${nGrouped}\\) to ${sfWords(sf)}`, wb, [
                { value: bTrunc, feedback: `Keep the place value: the number is still in the ${big === 5 ? "ten thousands" : big === 6 ? "hundred thousands" : "millions"}, so fill the other places with zeros.` }
              ])
            ],
            rule: { kind: "all", marks: 1 },
            markScheme: [`B1 for ${wb}`],
            explanation: `Round to the first ${sf} figures, then put zeros in the other places so the number keeps its size: \\(${bGrouped}\\).`
          }
        ]
      };
    }

    const c = CALCS[calc];
    const v = c.f();
    const a = writeDp(v, dp);
    const b = writeSf(v, 3);
    const display = Number(v.toPrecision(10));
    return {
      stem: `Use your calculator to work out \\(${c.latex}\\)`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: `Write down all the figures on your calculator display.`,
          boxes: [{ id: "display", label: "Calculator display", answer: { type: "number", value: display, accuracy: { kind: "sf", sf: 7 } } }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${display} (at least 7 figures)`],
          explanation: `\\(${c.latex} = ${display}\\ldots\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: `Write your answer to part (a) correct to\n(i) ${dpWords(dp)}\n(ii) ${sfWords(3)}`,
          boxes: [
            box("dp", `(i) to ${dpWords(dp)}`, a, [{ value: String(roundDp(v, dp)), feedback: `Keep the zero${a.endsWith("00") ? "s" : ""} at the end: ${a} shows ${dpWords(dp)}.` }]),
            box("sf", `(ii) to ${sfWords(3)}`, b, [
              { value: String(Number(b)), feedback: `Keep the zero at the end: ${b} has 3 significant figures.` },
              { value: writeDp(v, 3), feedback: `That is 3 decimal places. Significant figures count from the first non-zero digit.` }
            ])
          ],
          rule: { kind: "each", marks: { dp: 1, sf: 1 } },
          markScheme: [`B1 for ${a}`, `B1 for ${b}`],
          explanation: `(i) ${display} to ${dpWords(dp)} is ${a}.\n(ii) Count 3 figures from the first non-zero digit and look at the next: ${b}.`
        }
      ]
    };
  }
});
