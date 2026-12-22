// MT1 + MT2: modulus graphs, equations and an inequality with a line (pattern catalogue: modulus-and-transformations.md).
// Spec: 3C The modulus function.
import { defineTemplate } from "@/features/content/template";
import { Q, exactQ, fracLatex, polyLatex, type Pattern } from "../../../lib/common";

/**
 * easy: solve |bx − c| = k.
 * medium: f(x) = a|x − p| + d: the vertex, the y-intercept, and solve f(x) = k.
 * hard: solve |bx + c| < x + k (an interval with fraction ends).
 */
type Params = { a: number; b: number; c: number; d: number; k: number; p: number };

const qL = (r: [number, number]) => fracLatex(r[0], r[1]);
const qV = (r: [number, number]) => (r[1] === 1 ? `${r[0]}` : `${r[0]}/${r[1]}`);

const pattern: Pattern<Params> = {
  pick(rng) {
    const nz = (m: number) => rng.pick([-1, 1]) * rng.int(1, m);
    return { a: nz(4), b: rng.int(2, 5), c: nz(9), d: nz(8), k: rng.int(1, 12), p: nz(5) };
  },
  accept(v, difficulty) {
    if (difficulty === "medium") return v.a < 0 ? v.k < v.d : v.k > v.d;
    if (difficulty === "hard") return -(v.k + v.c) * (v.b - 1) < (v.k - v.c) * (v.b + 1) && v.c !== v.k;
    return true;
  },
  build(v, difficulty) {
    if (difficulty === "easy") {
      const inner = polyLatex([v.b, -v.c]);
      const roots = [Q(v.c + v.k, v.b), Q(v.c - v.k, v.b)];
      return {
        stem: `Solve \\(|${inner}| = ${v.k}\\).`,
        parts: [{
          id: "a", label: "", stem: "",
          boxes: [{ id: "x", label: "\\(x =\\)", answer: { type: "set", items: roots.map(exactQ) }, commonErrors: [{ match: { type: "set", items: [exactQ(roots[0])] }, feedback: `\\(|u| = ${v.k}\\) means \\(u = ${v.k}\\) or \\(u = -${v.k}\\): there are two solutions.` }] }],
          rule: { kind: "all", marks: 3 },
          markScheme: [`M1 (on the paper) for \\(${inner} = ${v.k}\\) or \\(${inner} = -${v.k}\\)`, `A1 A1 (3 marks) for \\(x = ${qL(roots[0])}\\) and \\(x = ${qL(roots[1])}\\)`],
          explanation: `\\(${inner} = ${v.k}\\) gives \\(x = ${qL(roots[0])}\\); \\(${inner} = -${v.k}\\) gives \\(x = ${qL(roots[1])}\\).`
        }]
      };
    }
    if (difficulty === "medium") {
      const aL = v.a === 1 ? "" : v.a === -1 ? "-" : `${v.a}`;
      const fL = `${aL}|${polyLatex([1, -v.p])}| ${v.d < 0 ? "-" : "+"} ${Math.abs(v.d)}`;
      const yInt = v.a * Math.abs(v.p) + v.d;
      const h = Q(v.k - v.d, v.a); // |x − p| = h > 0
      const roots = [[v.p * h[1] - h[0], h[1]], [v.p * h[1] + h[0], h[1]]].map(([n, dd]) => Q(n, dd));
      return {
        stem: `The graph of \\(y = f(x)\\), where \\(f(x) = ${fL}\\), has a vertex at \\(V\\).`,
        parts: [
          {
            id: "a", label: "(a)", stem: "Write down the coordinates of \\(V\\) and of the point where the graph crosses the \\(y\\)-axis.",
            boxes: [
              { id: "v", label: "\\(V =\\)", answer: { type: "tuple", items: [exactQ(Q(v.p)), exactQ(Q(v.d))] } },
              { id: "y", label: "\\(y\\)-intercept:", answer: { type: "tuple", items: [exactQ(Q(0)), exactQ(Q(yInt))] } }
            ],
            rule: { kind: "each", marks: { v: 2, y: 1 } },
            markScheme: [`B1 B1 (2 marks) for \\(V(${v.p}, ${v.d})\\)`, `B1 (1 mark) for \\((0, ${yInt})\\)`],
            explanation: `The modulus is 0 when \\(x = ${v.p}\\), giving the vertex \\((${v.p}, ${v.d})\\). At \\(x = 0\\): \\(y = ${aL}|${-v.p}| ${v.d < 0 ? "-" : "+"} ${Math.abs(v.d)} = ${yInt}\\).`
          },
          {
            id: "b", label: "(b)", stem: `Solve \\(f(x) = ${v.k}\\).`,
            boxes: [{ id: "x", label: "\\(x =\\)", answer: { type: "set", items: roots.map(exactQ) } }],
            rule: { kind: "all", marks: 3 },
            markScheme: [`M1 (on the paper) for \\(|${polyLatex([1, -v.p])}| = ${qL(h)}\\)`, `A1 A1 (3 marks) for \\(x = ${qL(roots[0])}\\) and \\(x = ${qL(roots[1])}\\)`],
            explanation: `${v.a === 1 ? "" : `\\(${aL}|${polyLatex([1, -v.p])}| = ${v.k - v.d}\\), so `}\\(|${polyLatex([1, -v.p])}| = ${qL(h)}\\) and \\(x = ${v.p} \\pm ${qL(h)}\\): \\(x = ${qL(roots[0])}\\) or \\(x = ${qL(roots[1])}\\).`
          }
        ]
      };
    }
    const lo = Q(-(v.k + v.c), v.b + 1), hi = Q(v.k - v.c, v.b - 1);
    const inner = polyLatex([v.b, v.c]);
    return {
      stem: `Solve \\(|${inner}| < x + ${v.k}\\).`,
      parts: [{
        id: "a", label: "", stem: "",
        boxes: [{ id: "x", label: "Set of values:", answer: { type: "inequality", variable: "x", value: `${qV(lo)} < x < ${qV(hi)}` } }],
        rule: { kind: "all", marks: 4 },
        markScheme: [`M1 (on the paper) for \\(${inner} = x + ${v.k}\\): \\(x = ${qL(hi)}\\)`, `M1 (on the paper) for \\(-(${inner}) = x + ${v.k}\\): \\(x = ${qL(lo)}\\)`, `M1 A1 (4 marks) for \\(${qL(lo)} < x < ${qL(hi)}\\)`],
        explanation: `The V-shaped graph of \\(y = |${inner}|\\) is below the line \\(y = x + ${v.k}\\) between the two crossing points. \\(${inner} = x + ${v.k}\\) gives \\(x = ${qL(hi)}\\), and \\(-(${inner}) = x + ${v.k}\\) gives \\(x = ${qL(lo)}\\). So \\(${qL(lo)} < x < ${qL(hi)}\\).`
      }]
    };
  }
};

export default defineTemplate<Params>({
  id: "im3-modulus-equations",
  subject: "ial-maths",
  paper: 3,
  topic: "modulus-and-transformations",
  specRefs: ["3C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MT1 + MT2: modulus graphs, equations and an inequality",
  ...pattern
});
