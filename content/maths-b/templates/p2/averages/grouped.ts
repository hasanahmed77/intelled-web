// AV4, AV5: grouped frequency tables (pattern catalogue: averages.md).
// Easy: the modal class (B1) and the class containing the median (B1), each given by its two ends.
// Medium: an estimate of the mean (M1 midpoints and Σfm working, M1 ÷ Σf, A1, 3 s.f.), then the class
// containing the median (B1).
// Hard: one frequency is x; the estimate of the mean is given: x (M1 equation, M1, A1), then the
// class containing the median (B1).
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { renderValueTable } from "@/features/content/diagrams/table";

type Params = { w: number; fs: number[]; c: number; j: number };

const CONTEXTS = [
  { what: "the times, \\(t\\) minutes, that some people waited at a clinic", v: "t", items: "people" },
  { what: "the masses, \\(m\\) kg, of some parcels", v: "m", items: "parcels" },
  { what: "the heights, \\(h\\) cm, of some plants", v: "h", items: "plants" },
  { what: "the ages, \\(a\\) years, of the members of a club", v: "a", items: "members" }
];

const three = (value: number) => ({ type: "number" as const, value, accuracy: { kind: "sf" as const, sf: 3 } });
const s3 = (v: number) => (Math.abs(v) >= 100 ? String(Number(v.toPrecision(3))) : Number.isInteger(v) ? String(v) : v.toPrecision(3));

const ordinal = (n: number) => `${n}${n % 100 >= 11 && n % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10] ?? "th"}`;

/** Index of the class holding the median of grouped frequencies (the (n+1)/2-th value). */
function medianClass(fs: number[]): number {
  const n = fs.reduce((s, f) => s + f, 0);
  const pos = (n + 1) / 2;
  let run = 0;
  for (let i = 0; i < fs.length; i++) {
    run += fs[i];
    if (run >= pos) return i;
  }
  return fs.length - 1;
}

export default defineTemplate<Params>({
  id: "mb2-averages-grouped",
  subject: "maths-b",
  paper: 2,
  topic: "averages",
  specRefs: ["10C", "10D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AV4, AV5: modal class, class containing the median, an estimate of the mean, and a missing frequency from the mean",
  pick: (rng) => ({ w: rng.pick([5, 10, 20]), fs: Array.from({ length: 5 }, () => rng.int(2, 25)), c: rng.int(0, CONTEXTS.length - 1), j: rng.int(0, 4) }),
  accept: ({ w, fs, j }, difficulty) => {
    const top = Math.max(...fs);
    if (fs.filter((f) => f === top).length !== 1) return false;
    // the median's position must not sit on a class boundary (n even with the two middle values split)
    const n = fs.reduce((s, f) => s + f, 0);
    let run = 0;
    for (const f of fs) {
      run += f;
      if (run === n / 2) return false;
    }
    if (difficulty === "hard") {
      // the mean, with fs[j] the unknown, must be exact to 2 d.p. and not just a midpoint
      const mids = fs.map((_, i) => w * i + w / 2);
      const fm = fs.reduce((s, f, i) => s + f * mids[i], 0);
      const mean = fm / n;
      return Number.isInteger(Math.round(mean * 1e6) / 1e4) && !mids.includes(mean) && fs[j] >= 3;
    }
    return true;
  },
  build: ({ w, fs, c, j }, difficulty) => {
    const ctx = CONTEXTS[c];
    const lows = fs.map((_, i) => w * i);
    const mids = lows.map((l) => l + w / 2);
    const cls = (i: number) => `${lows[i]} < ${ctx.v} ≤ ${lows[i] + w}`;
    const n = fs.reduce((s, f) => s + f, 0);
    const fm = fs.reduce((s, f, i) => s + f * mids[i], 0);
    const mean = fm / n;
    const mc = medianClass(fs);
    const modal = fs.indexOf(Math.max(...fs));
    const shown: Array<number | string> = difficulty === "hard" ? fs.map((f, i) => (i === j ? "x" : f)) : fs;
    const svg = renderValueTable({ rows: [{ label: ctx.v, values: fs.map((_, i) => cls(i)) }, { label: "Frequency", values: shown }] });
    const alt = `A grouped frequency table: ${fs.map((_, i) => `${cls(i)}: ${shown[i]}`).join("; ")}.`;
    const classBoxes = (id: string, i: number) => [
      { id: `${id}lo`, label: "from", answer: { type: "number" as const, value: lows[i] } },
      { id: `${id}hi`, label: "to", answer: { type: "number" as const, value: lows[i] + w } }
    ];
    const medianPart = (id: string, label: string): QuestionPart => ({
      id,
      label,
      stem: "Write down the class that contains the median. Give the two ends of the class.",
      boxes: classBoxes("m", mc),
      rule: { kind: "all", marks: 1 },
      markScheme: [`B1 for ${cls(mc)}`],
      explanation: `There are ${n} ${ctx.items}, so the median is ${n % 2 ? `the ${ordinal((n + 1) / 2)} value` : `halfway between the ${ordinal(n / 2)} and ${ordinal(n / 2 + 1)} values`}.\nRunning totals: ${fs.map((_, i) => fs.slice(0, i + 1).reduce((s, f) => s + f, 0)).join(", ")}: it is in ${cls(mc)}`
    });
    const parts: QuestionPart[] = [];
    if (difficulty === "easy") {
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "Write down the modal class. Give the two ends of the class.",
          boxes: classBoxes("o", modal),
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${cls(modal)}`],
          explanation: `The modal class has the highest frequency, ${fs[modal]}: ${cls(modal)}`
        },
        medianPart("b", "(b)")
      );
      return { stem: `The table gives information about ${ctx.what}.`, diagram: { svg, alt }, parts };
    }
    if (difficulty === "medium") {
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "Work out an estimate for the mean. Give your answer to 3 significant figures if it is not exact.",
          boxes: [
            { id: "fm", label: "Working: the sum of frequency × midpoint", answer: { type: "number", value: fm } },
            { id: "mean", label: "Mean:", answer: three(mean), commonErrors: [{ match: three(fs.reduce((s, f, i) => s + f * (lows[i] + w), 0) / n), feedback: "Use the midpoint of each class, not its upper end." }] }
          ],
          rule: { kind: "final", final: "mean", marks: 3, method: [{ box: "fm", marks: 1 }] },
          markScheme: [`M1 for midpoints ${mids.join(", ")} used with the frequencies (\\(\\sum fm = ${fm}\\))`, `M1 for their \\(\\sum fm \\div ${n}\\)`, `A1 for ${s3(mean)}`],
          explanation: `Midpoints: ${mids.join(", ")}\n\\(\\sum fm = ${fs.map((f, i) => `${f} \\times ${mids[i]}`).join(" + ")} = ${fm}\\)\nEstimate of the mean \\(= ${fm} \\div ${n} = ${s3(mean)}\\)`
        },
        medianPart("b", "(b)")
      );
      return { stem: `The table gives information about ${ctx.what}.`, diagram: { svg, alt }, parts };
    }
    const fmOthers = fm - fs[j] * mids[j];
    const nOthers = n - fs[j];
    const meanText = String(Math.round(mean * 100) / 100);
    parts.push(
      {
        id: "a",
        label: "(a)",
        stem: "Find the value of \\(x\\)",
        boxes: [{ id: "x", label: "\\(x =\\)", answer: { type: "number", value: fs[j] } }],
        rule: { kind: "all", marks: 3 },
        markScheme: [`M1 for \\(${fmOthers} + ${mids[j]}x\\) or \\(${nOthers} + x\\)`, `M1 for \\(\\frac{${fmOthers} + ${mids[j]}x}{${nOthers} + x} = ${meanText}\\)`, `A1 for ${fs[j]}`],
        explanation: `\\(\\sum fm = ${fmOthers} + ${mids[j]}x\\) and \\(\\sum f = ${nOthers} + x\\)\n\\(${fmOthers} + ${mids[j]}x = ${meanText}(${nOthers} + x)\\)\n\\(${fmOthers} + ${mids[j]}x = ${Math.round(mean * nOthers * 100) / 100} + ${meanText}x\\)\n\\(${Math.round((mids[j] - mean) * 100) / 100}x = ${Math.round((mean * nOthers - fmOthers) * 100) / 100}\\), so \\(x = ${fs[j]}\\)`
      },
      medianPart("b", "(b)")
    );
    return { stem: `The table gives information about ${ctx.what}.\nAn estimate of the mean is ${meanText}`, diagram: { svg, alt }, parts };
  }
});
