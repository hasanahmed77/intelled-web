// AV4 on Paper 1 (no calculator): grouped frequency tables (pattern catalogue: averages.md).
// Easy: the modal class (B1) and the class containing the median (B1), each given by its two ends.
// Medium: an estimate of the mean, exact (M1 midpoints and Σfm working, M1 ÷ Σf, A1), then the class
// containing the median (B1).
// Hard: one frequency is missing and the total is given: the missing frequency (B1), an estimate of
// the mean (M1 working, M1, A1), and the class containing the median (B1).
// Numbers are chosen so the mean is a whole number or ends in .5 (no calculator).
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { renderValueTable } from "@/features/content/diagrams/table";

type Params = { w: number; fs: number[]; c: number; j: number };

const CONTEXTS = [
  { what: "the times, \\(t\\) seconds, some students took to solve a puzzle", v: "t", items: "students" },
  { what: "the lengths, \\(l\\) cm, of some fish caught in a lake", v: "l", items: "fish" },
  { what: "the distances, \\(d\\) km, some cyclists rode in a day", v: "d", items: "cyclists" },
  { what: "the scores, \\(s\\), of some players in a quiz", v: "s", items: "players" }
];

const ordinal = (n: number) => `${n}${n % 100 >= 11 && n % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10] ?? "th"}`;
const total = (fs: number[]) => fs.reduce((s, f) => s + f, 0);
const sumFm = (fs: number[], w: number) => fs.reduce((s, f, i) => s + f * (w * i + w / 2), 0);

/** Index of the class holding the median of grouped frequencies (the (n+1)/2-th value). */
function medianClass(fs: number[]): number {
  const pos = (total(fs) + 1) / 2;
  let run = 0;
  for (let i = 0; i < fs.length; i++) {
    run += fs[i];
    if (run >= pos) return i;
  }
  return fs.length - 1;
}

export default defineTemplate<Params>({
  id: "mb1-averages-grouped",
  subject: "maths-b",
  paper: 1,
  topic: "averages",
  specRefs: ["10C", "10D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AV4: modal class, class containing the median and an estimate of the mean, without a calculator",
  pick: (rng) => ({ w: rng.pick([10, 20]), fs: Array.from({ length: rng.pick([4, 5]) }, () => rng.int(1, 16)), c: rng.int(0, CONTEXTS.length - 1), j: rng.int(0, 3) }),
  accept: ({ w, fs, j }, difficulty) => {
    const top = Math.max(...fs);
    if (fs.filter((f) => f === top).length !== 1) return false;
    const n = total(fs);
    // the median's position must not sit on a class boundary
    let run = 0;
    for (const f of fs) {
      run += f;
      if (run === n / 2) return false;
    }
    if (difficulty === "easy") return true;
    // a mean a student can work out by hand: whole, or ending in .5, with n at most 50
    const twice = (2 * sumFm(fs, w)) / n;
    return n <= 50 && Number.isInteger(twice) && (difficulty === "medium" || fs[j] >= 2);
  },
  build: ({ w, fs, c, j }, difficulty) => {
    const ctx = CONTEXTS[c];
    const lows = fs.map((_, i) => w * i);
    const mids = lows.map((l) => l + w / 2);
    const cls = (i: number) => `${lows[i]} < ${ctx.v} ≤ ${lows[i] + w}`;
    const n = total(fs);
    const fm = sumFm(fs, w);
    const mean = fm / n;
    const mc = medianClass(fs);
    const modal = fs.indexOf(Math.max(...fs));
    const shown: Array<number | null> = difficulty === "hard" ? fs.map((f, i) => (i === j ? null : f)) : fs;
    const svg = renderValueTable({ rows: [{ label: ctx.v, values: fs.map((_, i) => cls(i)) }, { label: "Frequency", values: shown }] });
    const alt = `A grouped frequency table: ${fs.map((_, i) => `${cls(i)}: ${shown[i] === null ? "blank" : shown[i]}`).join("; ")}.`;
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
      explanation: `There are ${n} ${ctx.items}, so the median is ${n % 2 ? `the ${ordinal((n + 1) / 2)} value` : `halfway between the ${ordinal(n / 2)} and ${ordinal(n / 2 + 1)} values`}.\nRunning totals: ${fs.map((_, i) => total(fs.slice(0, i + 1))).join(", ")}: it is in ${cls(mc)}`
    });
    const meanPart = (id: string, label: string): QuestionPart => ({
      id,
      label,
      stem: "Work out an estimate for the mean.",
      boxes: [
        { id: "fm", label: "Working: the sum of frequency × midpoint", answer: { type: "number", value: fm } },
        { id: "mean", label: "Mean:", answer: { type: "number", value: mean }, commonErrors: [{ match: { type: "number", value: sumFm(fs, w) / n + w / 2 }, feedback: "Use the midpoint of each class, not its upper end." }] }
      ],
      rule: { kind: "final", final: "mean", marks: 3, method: [{ box: "fm", marks: 1 }] },
      markScheme: [`M1 for midpoints ${mids.join(", ")} used with the frequencies (\\(\\sum fm = ${fm}\\))`, `M1 for their \\(\\sum fm \\div ${n}\\)`, `A1 for ${mean}`],
      explanation: `Midpoints: ${mids.join(", ")}\n\\(\\sum fm = ${fs.map((f, i) => `${f} \\times ${mids[i]}`).join(" + ")} = ${fm}\\)\nEstimate of the mean \\(= ${fm} \\div ${n} = ${mean}\\)`
    });
    const stem = `The table gives information about ${ctx.what}.`;
    if (difficulty === "easy") {
      const parts: QuestionPart[] = [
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
      ];
      return { stem, diagram: { svg, alt }, parts };
    }
    if (difficulty === "medium") return { stem, diagram: { svg, alt }, parts: [meanPart("a", "(a)"), medianPart("b", "(b)")] };
    const parts: QuestionPart[] = [
      {
        id: "a",
        label: "(a)",
        stem: `The frequency for ${cls(j)} is missing. Find it.`,
        boxes: [{ id: "f", label: "Frequency:", answer: { type: "number", value: fs[j] } }],
        rule: { kind: "all", marks: 1 },
        markScheme: [`B1 for ${fs[j]}`],
        explanation: `\\(${n} - (${fs.filter((_, i) => i !== j).join(" + ")}) = ${fs[j]}\\)`
      },
      meanPart("b", "(b)"),
      medianPart("c", "(c)")
    ];
    return { stem: `${stem}\nThere are ${n} ${ctx.items} altogether.`, diagram: { svg, alt }, parts };
  }
});
