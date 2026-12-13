// AV1, AV2, AV3: averages of discrete data (pattern catalogue: averages.md).
// Easy: a list of numbers: the median (B1), the mode (B1) and the mean (M1 A1).
// Medium: a frequency table: the mean (M1 Σfx working, M1, A1, 3 s.f.) and the median (B1).
// Hard: combined means: two groups' means and sizes give the mean of everyone (M1 totals, M1, A1),
// or a mean before and after more values are added gives the mean of the added values (M1 M1 A1).
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { renderValueTable } from "@/features/content/diagrams/table";

type Params = { xs: number[]; fs: number[]; n1: number; n2: number; m1: number; m2: number; v: number };

const three = (value: number) => ({ type: "number" as const, value, accuracy: { kind: "sf" as const, sf: 3 } });
const s3 = (v: number) => (Math.abs(v) >= 100 ? String(Number(v.toPrecision(3))) : Number.isInteger(v) ? String(v) : v.toPrecision(3));
const ordinal = (n: number) => `${n}${n % 100 >= 11 && n % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10] ?? "th"}`;
const median = (sorted: number[]) => {
  const n = sorted.length;
  return n % 2 ? sorted[(n - 1) / 2] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2;
};

export default defineTemplate<Params>({
  id: "mb1-averages-discrete",
  subject: "maths-b",
  paper: 1,
  topic: "averages",
  specRefs: ["10B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AV1, AV2, AV3: mean, median and mode of a list and of a frequency table, and combined means",
  pick: (rng) => {
    const len = rng.int(7, 11);
    return {
      xs: Array.from({ length: len }, () => rng.int(2, 30)),
      fs: Array.from({ length: 5 }, () => rng.int(1, 12)),
      n1: rng.int(5, 30),
      n2: rng.int(2, 25),
      m1: rng.int(20, 90),
      m2: rng.int(20, 90),
      v: rng.int(0, 1)
    };
  },
  accept: ({ xs, fs, n1, n2, m1, m2, v }, difficulty) => {
    if (difficulty === "easy") {
      // exactly one mode
      const counts = new Map<number, number>();
      xs.forEach((x) => counts.set(x, (counts.get(x) ?? 0) + 1));
      const top = Math.max(...counts.values());
      return top >= 2 && [...counts.values()].filter((c) => c === top).length === 1;
    }
    if (difficulty === "medium") return fs.reduce((s, f) => s + f, 0) >= 15;
    if (m1 === m2) return false;
    if (v === 0) return true;
    // added values: the new mean m2 over n1 + n2 values; the added mean must be positive and different
    const added = ((n1 + n2) * m2 - n1 * m1) / n2;
    return added > 0 && added < 200 && Number.isInteger(added * 100);
  },
  build: ({ xs, fs, n1, n2, m1, m2, v }, difficulty) => {
    const parts: QuestionPart[] = [];
    if (difficulty === "easy") {
      const sorted = [...xs].sort((a, b) => a - b);
      const med = median(sorted);
      const counts = new Map<number, number>();
      xs.forEach((x) => counts.set(x, (counts.get(x) ?? 0) + 1));
      const mode = [...counts.entries()].sort((a, b) => b[1] - a[1])[0][0];
      const sum = xs.reduce((s, x) => s + x, 0);
      const mean = sum / xs.length;
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "Find the median.",
          boxes: [{ id: "med", label: "", answer: { type: "number", value: med } }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${med}`],
          explanation: `In order: ${sorted.join(", ")}\nThe middle ${xs.length % 2 ? "value is" : `values are ${sorted[xs.length / 2 - 1]} and ${sorted[xs.length / 2]}, so the median is`} ${med}`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Write down the mode.",
          boxes: [{ id: "mode", label: "", answer: { type: "number", value: mode } }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${mode}`],
          explanation: `${mode} appears ${counts.get(mode)} times, more than any other number.`
        },
        {
          id: "c",
          label: "(c)",
          stem: "Work out the mean. Give your answer to 3 significant figures if it is not exact.",
          boxes: [{ id: "mean", label: "", answer: three(mean) }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(${sum} \\div ${xs.length}\\)`, `A1 for ${s3(mean)}`],
          explanation: `The total is ${sum}, and there are ${xs.length} numbers: \\(${sum} \\div ${xs.length} = ${s3(mean)}\\)`
        }
      );
      return { stem: `Here are ${xs.length} numbers.\n${xs.join(", ")}`, parts };
    }
    if (difficulty === "medium") {
      const values = [0, 1, 2, 3, 4];
      const n = fs.reduce((s, f) => s + f, 0);
      const fx = values.reduce((s, x, i) => s + x * fs[i], 0);
      const mean = fx / n;
      const expanded = values.flatMap((x, i) => Array(fs[i]).fill(x) as number[]);
      const med = median(expanded);
      const svg = renderValueTable({ rows: [{ label: "Number of pets", values }, { label: "Frequency", values: fs }] });
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "Work out the mean number of pets. Give your answer to 3 significant figures if it is not exact.",
          boxes: [
            { id: "fx", label: "Working: the total number of pets", answer: { type: "number", value: fx } },
            { id: "mean", label: "Mean:", answer: three(mean), commonErrors: [{ match: three(fx / 5), feedback: "Divide by the number of people (the total frequency), not by the number of columns." }] }
          ],
          rule: { kind: "final", final: "mean", marks: 3, method: [{ box: "fx", marks: 1 }] },
          markScheme: [`M1 for \\(\\sum fx = ${fx}\\)`, `M1 for their \\(\\sum fx \\div ${n}\\)`, `A1 for ${s3(mean)}`],
          explanation: `Total pets: \\(${values.map((x, i) => `${x} \\times ${fs[i]}`).join(" + ")} = ${fx}\\)\nPeople: ${n}\nMean \\(= ${fx} \\div ${n} = ${s3(mean)}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Find the median number of pets.",
          boxes: [{ id: "med", label: "", answer: { type: "number", value: med } }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${med}`],
          explanation: `There are ${n} people, so the median is the ${n % 2 ? `${ordinal((n + 1) / 2)} value` : `mean of the ${ordinal(n / 2)} and ${ordinal(n / 2 + 1)} values`}: ${med}`
        }
      );
      return { stem: "The table shows the numbers of pets that some people have.", diagram: { svg, alt: `A table: number of pets 0 to 4 with frequencies ${fs.join(", ")}.` }, parts };
    }
    if (v === 0) {
      const mean = (n1 * m1 + n2 * m2) / (n1 + n2);
      parts.push({
        id: "a",
        label: "",
        stem: "Work out the mean mark of all the students. Give your answer to 3 significant figures if it is not exact.",
        boxes: [
          { id: "t", label: "Working: the total of all the marks", answer: { type: "number", value: n1 * m1 + n2 * m2 } },
          { id: "mean", label: "Mean:", answer: three(mean), commonErrors: Number(s3((m1 + m2) / 2)) !== Number(s3(mean)) ? [{ match: three((m1 + m2) / 2), feedback: "The groups are different sizes, so you can't just average the two means. Find each group's total first." }] : [] }
        ],
        rule: { kind: "final", final: "mean", marks: 3, method: [{ box: "t", marks: 1 }] },
        markScheme: [`M1 for \\(${n1} \\times ${m1}\\) or \\(${n2} \\times ${m2}\\)`, `M1 for \\((${n1 * m1} + ${n2 * m2}) \\div ${n1 + n2}\\)`, `A1 for ${s3(mean)}`],
        explanation: `Totals: \\(${n1} \\times ${m1} = ${n1 * m1}\\) and \\(${n2} \\times ${m2} = ${n2 * m2}\\)\nMean \\(= \\frac{${n1 * m1} + ${n2 * m2}}{${n1 + n2}} = ${s3(mean)}\\)`
      });
      return { stem: `In a test, the ${n1} students in class A had a mean mark of ${m1}\nThe ${n2} students in class B had a mean mark of ${m2}`, parts };
    }
    const added = ((n1 + n2) * m2 - n1 * m1) / n2;
    parts.push({
      id: "a",
      label: "",
      stem: `Work out the mean of the ${n2} new scores.`,
      boxes: [
        { id: "t", label: `Working: the total of all ${n1 + n2} scores`, answer: { type: "number", value: (n1 + n2) * m2 } },
        { id: "mean", label: "Mean:", answer: three(added) }
      ],
      rule: { kind: "final", final: "mean", marks: 3, method: [{ box: "t", marks: 1 }] },
      markScheme: [`M1 for \\(${n1 + n2} \\times ${m2}\\) or \\(${n1} \\times ${m1}\\)`, `M1 for \\((${(n1 + n2) * m2} - ${n1 * m1}) \\div ${n2}\\)`, `A1 for ${s3(added)}`],
      explanation: `Total of the first ${n1}: \\(${n1} \\times ${m1} = ${n1 * m1}\\)\nTotal of all ${n1 + n2}: \\(${n1 + n2} \\times ${m2} = ${(n1 + n2) * m2}\\)\nThe new scores total \\(${(n1 + n2) * m2} - ${n1 * m1} = ${(n1 + n2) * m2 - n1 * m1}\\), so their mean is \\(${(n1 + n2) * m2 - n1 * m1} \\div ${n2} = ${s3(added)}\\)`
    });
    return { stem: `A player's mean score in ${n1} games is ${m1}\nAfter ${n2} more games, the mean score of all ${n1 + n2} games is ${m2}`, parts };
  }
});
