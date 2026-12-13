// AV1, AV2, AV3 on Paper 2: averages of discrete data (pattern catalogue: averages.md; spec 10B).
// Easy: a frequency table: the mode (B1), the range (B1) and the mean to 3 s.f. (M1 Σfx working, M1, A1).
// Medium: a frequency table with one frequency k and the mean given: k (M1 Σfx in terms of k, M1
// equation, A1), then the median (B1).
// Hard: (a) the mean of two groups together (M1 totals, M1, A1, 3 s.f.); (b) five whole numbers from
// their mode, median, mean and range (B3 all correct).
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { renderValueTable } from "@/features/content/diagrams/table";

type Params = { x0: number; fs: number[]; j: number; c: number; n1: number; n2: number; m1: number; m2: number; five: number[] };

const CONTEXTS = [
  { what: "the number of goals scored by a football team in each of its matches", x: "Goals", items: "matches" },
  { what: "the number of children in each family in a street", x: "Children", items: "families" },
  { what: "the number of books each student in a class read last month", x: "Books", items: "students" },
  { what: "the score on each throw of a dice", x: "Score", items: "throws" }
];
const GROUPS = [
  { a: "boys", b: "girls", all: "all the students", what: "test mark" },
  { a: "morning visitors", b: "afternoon visitors", all: "all the visitors", what: "time spent in a museum, in minutes" },
  { a: "players in team A", b: "players in team B", all: "all the players", what: "height, in cm" }
];

const three = (value: number) => ({ type: "number" as const, value, accuracy: { kind: "sf" as const, sf: 3 } });
const s3 = (v: number) => (Math.abs(v) >= 100 ? String(Number(v.toPrecision(3))) : Number.isInteger(v * 100) ? String(v) : v.toPrecision(3));
const total = (fs: number[]) => fs.reduce((s, f) => s + f, 0);
const ordinal = (n: number) => `${n}${n % 100 >= 11 && n % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10] ?? "th"}`;

/** The median of a frequency table (values xs with frequencies fs). */
function median(xs: number[], fs: number[]): number {
  const n = total(fs);
  const at = (pos: number) => {
    let run = 0;
    for (let i = 0; i < fs.length; i++) {
      run += fs[i];
      if (run >= pos) return xs[i];
    }
    return xs[xs.length - 1];
  };
  return n % 2 ? at((n + 1) / 2) : (at(n / 2) + at(n / 2 + 1)) / 2;
}

export default defineTemplate<Params>({
  id: "mb2-averages-discrete",
  subject: "maths-b",
  paper: 2,
  topic: "averages",
  specRefs: ["10B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AV1, AV2, AV3: mode, range, mean and median from a frequency table; a missing frequency from the mean; combined means; five numbers from their averages",
  pick: (rng) => {
    // five numbers a < b < c < d = d: mode d, median c
    const a = rng.int(1, 9);
    const b = a + rng.int(1, 5);
    const c = b + rng.int(1, 5);
    const d = c + rng.int(1, 5);
    return {
      x0: rng.int(0, 2),
      fs: Array.from({ length: 6 }, () => rng.int(1, 14)),
      j: rng.int(0, 5),
      c: rng.int(0, CONTEXTS.length - 1),
      n1: rng.int(8, 30),
      n2: rng.int(8, 30),
      m1: rng.int(300, 900) / 10,
      m2: rng.int(300, 900) / 10,
      five: [a, b, c, d, d]
    };
  },
  accept: ({ x0, fs, j, n1, n2, m1, m2, five }, difficulty) => {
    const xs = fs.map((_, i) => x0 + i);
    const top = Math.max(...fs);
    if (fs.filter((f) => f === top).length !== 1) return false;
    const fx = fs.reduce((s, f, i) => s + f * xs[i], 0);
    if (difficulty === "easy") return true;
    if (difficulty === "medium") {
      // the mean, given to 2 d.p. at most, pins down k; k ≥ 2; the median isn't affected by rounding
      const mean = fx / total(fs);
      return fs[j] >= 2 && xs[j] >= 2 && Number.isInteger(Math.round(mean * 1e6) / 1e4) && Math.abs(mean - xs[j]) > 0.3;
    }
    // hard: different group sizes and means, and the five numbers have a whole-number mean
    const both = (n1 * m1 + n2 * m2) / (n1 + n2);
    return n1 !== n2 && Math.abs(both - (m1 + m2) / 2) > 0.01 * both && total(five) % 5 === 0;
  },
  build: ({ x0, fs, j, c, n1, n2, m1, m2, five }, difficulty) => {
    const ctx = CONTEXTS[c];
    const xs = fs.map((_, i) => x0 + i);
    const n = total(fs);
    const fx = fs.reduce((s, f, i) => s + f * xs[i], 0);
    const mean = fx / n;
    const parts: QuestionPart[] = [];
    if (difficulty === "hard") {
      const g = GROUPS[c % GROUPS.length];
      const both = (n1 * m1 + n2 * m2) / (n1 + n2);
      const [a, b, cc, d] = five;
      const fiveMean = total(five) / 5;
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: `Work out the mean ${g.what} of ${g.all}. Give your answer correct to 3 significant figures.`,
          boxes: [
            { id: "sum", label: "Working: the total for everyone", answer: { type: "number", value: Math.round((n1 * m1 + n2 * m2) * 10) / 10 } },
            { id: "mean", label: "Mean:", answer: three(both), commonErrors: [{ match: three((m1 + m2) / 2), feedback: "The groups are different sizes, so you can't just average the two means. Work out each group's total first." }] }
          ],
          rule: { kind: "final", final: "mean", marks: 3, method: [{ box: "sum", marks: 2 }] },
          markScheme: [`M1 for \\(${n1} \\times ${m1}\\) or \\(${n2} \\times ${m2}\\)`, `M1 for \\((${n1} \\times ${m1} + ${n2} \\times ${m2}) \\div ${n1 + n2}\\)`, `A1 for ${s3(both)}`],
          explanation: `Totals: \\(${n1} \\times ${m1} = ${Math.round(n1 * m1 * 10) / 10}\\) and \\(${n2} \\times ${m2} = ${Math.round(n2 * m2 * 10) / 10}\\)\nMean of everyone \\(= \\frac{${Math.round((n1 * m1 + n2 * m2) * 10) / 10}}{${n1 + n2}} = ${s3(both)}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: `Five whole numbers have\na mode of ${d}\na median of ${cc}\na mean of ${fiveMean}\na range of ${d - a}\nFind the five numbers. Write them from smallest to largest.`,
          boxes: five.map((v, i) => ({ id: `n${i + 1}`, label: `${ordinal(i + 1)}:`, answer: { type: "number" as const, value: v } })),
          rule: { kind: "all", marks: 3 },
          markScheme: [`B3 for ${five.join(", ")} (all five correct)`],
          explanation: `The median is the 3rd number: ${cc}. The mode is ${d}, which must appear at least twice, and it is bigger than the median, so the 4th and 5th numbers are ${d}.\nThe range is ${d - a}, so the smallest is \\(${d} - ${d - a} = ${a}\\).\nThe five numbers add up to \\(5 \\times ${fiveMean} = ${total(five)}\\), so the 2nd is \\(${total(five)} - ${a} - ${cc} - ${d} - ${d} = ${b}\\).`
        }
      );
      return { stem: `The mean ${g.what} of ${n1} ${g.a} is ${m1}\nThe mean ${g.what} of ${n2} ${g.b} is ${m2}`, parts };
    }
    const shown: Array<number | string> = difficulty === "medium" ? fs.map((f, i) => (i === j ? "k" : f)) : fs;
    const svg = renderValueTable({ rows: [{ label: ctx.x, values: xs }, { label: "Frequency", values: shown }] });
    const alt = `A frequency table: ${xs.map((x, i) => `${x}: ${shown[i]}`).join("; ")}.`;
    if (difficulty === "easy") {
      const modal = xs[fs.indexOf(Math.max(...fs))];
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "Write down the mode.",
          boxes: [{ id: "mode", label: "", answer: { type: "number", value: modal }, commonErrors: [{ match: { type: "number", value: Math.max(...fs) }, feedback: "That is the highest frequency. The mode is the value that has it." }] }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${modal}`],
          explanation: `The highest frequency is ${Math.max(...fs)}, for ${modal}.`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Work out the range.",
          boxes: [{ id: "range", label: "", answer: { type: "number", value: xs[xs.length - 1] - xs[0] } }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${xs[xs.length - 1] - xs[0]}`],
          explanation: `Largest value − smallest value: \\(${xs[xs.length - 1]} - ${xs[0]} = ${xs[xs.length - 1] - xs[0]}\\)`
        },
        {
          id: "c",
          label: "(c)",
          stem: "Work out the mean. Give your answer correct to 3 significant figures if it is not exact.",
          boxes: [
            { id: "fx", label: "Working: the sum of frequency × value", answer: { type: "number", value: fx } },
            { id: "mean", label: "Mean:", answer: three(mean), commonErrors: [{ match: three(fx / fs.length), feedback: `Divide by the total frequency (${n}), not by the number of columns.` }] }
          ],
          rule: { kind: "final", final: "mean", marks: 3, method: [{ box: "fx", marks: 1 }] },
          markScheme: [`M1 for \\(\\sum fx = ${fx}\\)`, `M1 for their \\(\\sum fx \\div ${n}\\)`, `A1 for ${s3(mean)}`],
          explanation: `\\(\\sum fx = ${fs.map((f, i) => `${f} \\times ${xs[i]}`).join(" + ")} = ${fx}\\)\n\\(\\sum f = ${n}\\)\nMean \\(= ${fx} \\div ${n} = ${s3(mean)}\\)`
        }
      );
      return { stem: `The table shows ${ctx.what}.`, diagram: { svg, alt }, parts };
    }
    const fxOthers = fx - fs[j] * xs[j];
    const nOthers = n - fs[j];
    const meanText = String(Math.round(mean * 100) / 100);
    const med = median(xs, fs);
    parts.push(
      {
        id: "a",
        label: "(a)",
        stem: "Find the value of \\(k\\)",
        boxes: [{ id: "k", label: "\\(k =\\)", answer: { type: "number", value: fs[j] } }],
        rule: { kind: "all", marks: 3 },
        markScheme: [`M1 for \\(${fxOthers} + ${xs[j]}k\\) or \\(${nOthers} + k\\)`, `M1 for \\(\\frac{${fxOthers} + ${xs[j]}k}{${nOthers} + k} = ${meanText}\\)`, `A1 for ${fs[j]}`],
        explanation: `\\(\\sum fx = ${fxOthers} + ${xs[j]}k\\) and \\(\\sum f = ${nOthers} + k\\)\n\\(${fxOthers} + ${xs[j]}k = ${meanText}(${nOthers} + k)\\)\n\\(${fxOthers} + ${xs[j]}k = ${Math.round(mean * nOthers * 100) / 100} + ${meanText}k\\)\n\\(${Math.round((xs[j] - mean) * 100) / 100}k = ${Math.round((mean * nOthers - fxOthers) * 100) / 100}\\), so \\(k = ${fs[j]}\\)`
      },
      {
        id: "b",
        label: "(b)",
        stem: "Find the median.",
        boxes: [{ id: "median", label: "", answer: { type: "number", value: med } }],
        rule: { kind: "all", marks: 1 },
        markScheme: [`B1 for ${med} (ft their \\(k\\))`],
        explanation: `With \\(k = ${fs[j]}\\) there are ${n} ${ctx.items}, so the median is ${n % 2 ? `the ${ordinal((n + 1) / 2)} value` : `halfway between the ${ordinal(n / 2)} and ${ordinal(n / 2 + 1)} values`}.\nRunning totals: ${fs.map((_, i) => total(fs.slice(0, i + 1))).join(", ")}: the median is ${med}.`
      }
    );
    return { stem: `The table shows ${ctx.what}.\nThe mean is ${meanText}`, diagram: { svg, alt }, parts };
  }
});
