// PB3: tree diagrams (pattern catalogue: probability.md).
// Spec: 5G Independence, tree diagrams and conditional probability.
import { defineTemplate } from "@/features/content/template";
import { Q, add, mul, type Pattern } from "../../../lib/common";
import { clearSf, prob, probL, tidy } from "../../../lib/stats";

/**
 * easy: two stages with replacement: both the same, and at least one.
 * medium: a machine and a fault: the total probability, then the reverse conditional.
 * hard: without replacement with an unknown count: a quadratic in n, then a conditional probability.
 */
type Params = { r: number; n: number; p: number; f: number; g: number; ctx: number; kind: number };

const BAGS = [["bag", "beads", "red", "blue"], ["box", "pens", "black", "green"], ["drawer", "socks", "white", "grey"], ["jar", "sweets", "yellow", "orange"]] as const;
const SPLIT = [
  { a: "A factory has two machines, \\(A\\) and \\(B\\).", x: "of its parts come from machine", bad: "are faulty", one: "A part is chosen at random", is: "is faulty", from: "it came from machine \\(A\\)" },
  { a: "A shop buys phones from two makers, \\(A\\) and \\(B\\).", x: "of the phones come from maker", bad: "are returned", one: "A phone is chosen at random", is: "is returned", from: "it came from maker \\(A\\)" },
  { a: "A school has two buses, \\(A\\) and \\(B\\).", x: "of the pupils travel on bus", bad: "are late", one: "A pupil is chosen at random", is: "is late", from: "they travelled on bus \\(A\\)" },
  { a: "A farm sells eggs from two barns, \\(A\\) and \\(B\\).", x: "of the eggs come from barn", bad: "are cracked", one: "An egg is chosen at random", is: "is cracked", from: "it came from barn \\(A\\)" }
];

const pattern: Pattern<Params> = {
  pick: (rng) => ({ r: rng.int(3, 9), n: rng.int(8, 20), p: 5 * rng.int(5, 15), f: rng.int(1, 12), g: rng.int(1, 12), ctx: rng.int(0, 3), kind: rng.int(0, 1) }),
  accept({ r, n, p, f, g }, difficulty) {
    if (difficulty === "easy") return r < n - 1 && 2 * r !== n && n <= 12 && clearSf((r * r + (n - r) ** 2) / (n * n), 3) && clearSf(1 - ((n - r) / n) ** 2, 3);
    if (difficulty === "medium") return f !== g && p !== 50 && clearSf((p * f) / (p * f + (100 - p) * g), 3) && clearSf((p * f + (100 - p) * g) / 10000, 3);
    return r < n - 2 && clearSf((2 * (n - r)) / (2 * (n - r) + r - 1), 3) && Q(r * (r - 1), n * (n - 1))[0] <= 14 && Q(r * (r - 1), n * (n - 1))[1] <= 95;
  },
  build(v, difficulty) {
    const { r, n, p, f, g } = v;
    if (difficulty === "easy") {
      const [where, what, c1, c2] = BAGS[v.ctx], w = n - r, one = what.slice(0, -1);
      const same = Q(r * r + w * w, n * n), least = Q(n * n - w * w, n * n), first = Q(r, n);
      return {
        stem: `A ${where} contains ${r} ${c1} ${what} and ${w} ${c2} ${what}. A ${one} is taken at random, its colour is written down and it is put back. Then a second ${one} is taken at random.`,
        parts: [
          { id: "a", label: "(a)", stem: `Find the probability that both ${what} are the same colour.`, boxes: [{ id: "s", label: "Probability:", answer: prob(same) }], rule: { kind: "all", marks: 3 }, markScheme: [`M1 (on the paper) for \\(\\left(\\frac{${r}}{${n}}\\right)^{2}\\) or \\(\\left(\\frac{${w}}{${n}}\\right)^{2}\\)`, "M1 (on the paper) for adding the two", `A1 (3 marks) for \\(${probL(same)}\\)`], explanation: `On a tree diagram, the branches are \\(\\frac{${r}}{${n}}\\) and \\(\\frac{${w}}{${n}}\\) both times. Multiply along the branches and add: \\(\\left(\\frac{${r}}{${n}}\\right)^{2} + \\left(\\frac{${w}}{${n}}\\right)^{2} = ${probL(same)}\\).` },
          { id: "b", label: "(b)", stem: `Find the probability that at least one ${one} is ${c1}.`, boxes: [{ id: "l", label: "Probability:", answer: prob(least), commonErrors: [{ match: prob(first), feedback: "That is the probability for the first one only. Use 1 minus the probability of none." }] }], rule: { kind: "all", marks: 2 }, markScheme: [`M1 (on the paper) for \\(1 - \\left(\\frac{${w}}{${n}}\\right)^{2}\\)`, `A1 (2 marks) for \\(${probL(least)}\\)`], explanation: `"At least one" is the opposite of "none": \\(1 - \\left(\\frac{${w}}{${n}}\\right)^{2} = ${probL(least)}\\).` }
        ]
      };
    }
    if (difficulty === "medium") {
      const s = SPLIT[v.ctx], T = Q(p * f + (100 - p) * g, 10000), C = Q(p * f, p * f + (100 - p) * g), pc = (x: number) => tidy(x / 100);
      return {
        stem: `${s.a} ${p}% ${s.x} \\(A\\), and the rest from \\(B\\). ${f}% of those from \\(A\\) and ${g}% of those from \\(B\\) ${s.bad}. ${s.one}.`.replace("and the rest from \\(B\\)", v.ctx === 2 ? "and the rest on bus \\(B\\)" : "and the rest from \\(B\\)").replace("those from \\(A\\) and", v.ctx === 2 ? "those on bus \\(A\\) and" : "those from \\(A\\) and").replace("those from \\(B\\)", v.ctx === 2 ? "those on bus \\(B\\)" : "those from \\(B\\)"),
        parts: [
          { id: "a", label: "(a)", stem: `Find the probability that ${v.ctx === 2 ? "the pupil" : "it"} ${s.is}.`, boxes: [{ id: "t", label: "Probability:", answer: prob(T) }], rule: { kind: "all", marks: 3 }, markScheme: [`M1 M1 (on the paper) for \\(${pc(p)} \\times ${pc(f)} + ${pc(100 - p)} \\times ${pc(g)}\\)`, `A1 (3 marks) for \\(${tidy(T[0] / T[1])}\\)`], explanation: `Draw a tree: first \\(A\\) or \\(B\\), then whether it ${s.is}. Multiply along the branches and add: \\(${pc(p)} \\times ${pc(f)} + ${pc(100 - p)} \\times ${pc(g)} = ${tidy(T[0] / T[1])}\\).` },
          { id: "b", label: "(b)", stem: `Given that ${v.ctx === 2 ? "the pupil" : "it"} ${s.is}, find the probability that ${s.from}. Give a fraction, or a decimal to 3 significant figures.`, boxes: [{ id: "c", label: "Probability:", answer: prob(C) }], rule: { kind: "all", marks: 2 }, markScheme: [`M1 (on the paper) for \\(\\frac{${pc(p)} \\times ${pc(f)}}{${tidy(T[0] / T[1])}}\\)`, `A1 (2 marks) for \\(${probL(C)}\\)`], explanation: `Divide the \\(A\\) branch by the total from part (a): \\(\\frac{${pc(p)} \\times ${pc(f)}}{${tidy(T[0] / T[1])}} = ${probL(C)}\\).` }
        ]
      };
    }
    const [where, what, c1] = BAGS[v.ctx], both = Q(r * (r - 1), n * (n - 1)), N = n * (n - 1), w = n - r;
    // P(exactly one c1 | at least one c1)
    const oneR = Q(2 * r * w, N), least = add(oneR, both), C = mul(oneR, Q(least[1], least[0])), one = what.slice(0, -1);
    return {
      stem: `A ${where} contains \\(n\\) ${what}, and ${r} of them are ${c1}. Two ${what} are taken at random, without replacement. The probability that both are ${c1} is \\(\\frac{${both[0]}}{${both[1]}}\\).`,
      parts: [
        { id: "a", label: "(a)", stem: `This leads to an equation \\(n^{2} - n = k\\). Find the value of \\(k\\).`, boxes: [{ id: "k", label: "\\(k =\\)", answer: { type: "number", value: N } }], rule: { kind: "all", marks: 3 }, markScheme: [`M1 A1 (on the paper) for \\(\\frac{${r}}{n} \\times \\frac{${r - 1}}{n - 1} = \\frac{${both[0]}}{${both[1]}}\\)`, `A1 (3 marks) for \\(n^{2} - n = ${N}\\)`], explanation: `The second ${one} is taken from \\(n - 1\\), with ${r - 1} ${c1} left. So \\(\\frac{${r}}{n} \\times \\frac{${r - 1}}{n - 1} = \\frac{${both[0]}}{${both[1]}}\\), which gives \\(n(n - 1) = \\frac{${r * (r - 1)} \\times ${both[1]}}{${both[0]}} = ${N}\\).` },
        { id: "b", label: "(b)", stem: "Find the value of \\(n\\).", boxes: [{ id: "n", label: "\\(n =\\)", answer: { type: "number", value: n }, commonErrors: [{ match: { type: "number", value: 1 - n }, feedback: "A number of objects can't be negative. Take the positive solution." }] }], rule: { kind: "all", marks: 2 }, markScheme: [`M1 (on the paper) for \\((n - ${n})(n + ${n - 1}) = 0\\)`, `A1 (2 marks) for \\(n = ${n}\\) only`], explanation: `\\(n^{2} - n - ${N} = 0\\) factorises as \\((n - ${n})(n + ${n - 1}) = 0\\). \\(n\\) is positive, so \\(n = ${n}\\).` },
        { id: "c", label: "(c)", stem: `Given that at least one ${one} is ${c1}, find the probability that exactly one is ${c1}. Give a fraction, or a decimal to 3 significant figures.`, boxes: [{ id: "c", label: "Probability:", answer: prob(C) }], rule: { kind: "all", marks: 3 }, markScheme: [`M1 (on the paper) for \\(2 \\times \\frac{${r}}{${n}} \\times \\frac{${w}}{${n - 1}}\\)`, `M1 (on the paper) for dividing by \\(1 - \\frac{${w}}{${n}} \\times \\frac{${w - 1}}{${n - 1}}\\)`, `A1 (3 marks) for \\(\\frac{${C[0]}}{${C[1]}}\\)`], explanation: `\\(P(\\text{exactly one}) = 2 \\times \\frac{${r}}{${n}} \\times \\frac{${w}}{${n - 1}} = \\frac{${oneR[0]}}{${oneR[1]}}\\). \\(P(\\text{at least one}) = 1 - \\frac{${w}}{${n}} \\times \\frac{${w - 1}}{${n - 1}} = \\frac{${least[0]}}{${least[1]}}\\). Divide: \\(\\frac{${C[0]}}{${C[1]}}\\).` }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "is1-probability-trees",
  subject: "ial-maths", paper: 5, topic: "probability", specRefs: ["5G"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "PB3: tree diagrams, with and without replacement",
  ...pattern
});
