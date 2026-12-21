// TG3: roots and y-intercept of a transformed cubic given in factorised form (pattern catalogue: transformations-of-graphs.md).
// Spec: 1H Transformations of graphs; 1F factorised cubics.
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { Q, div, exactQ, fracLatex, type Pattern } from "../../../lib/common";

type Rat = [number, number];
/** f(x) = (x − r1)(x − r2)(x − r3); the new curve is y = f(x + a) (easy, hard) or y = f(a x) (medium). */
type Params = { r: [number, number, number]; a: number; kind: "shift" | "stretch" };

const br = (r: number) => (r === 0 ? "x" : `(x ${r < 0 ? "+" : "-"} ${Math.abs(r)})`);
const rl = (r: Rat) => fracLatex(r[0], r[1]);

const pattern: Pattern<Params> = {
  pick(rng, difficulty) {
    const r = rng.shuffle([-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5]).slice(0, 3).sort((x, y) => x - y) as [number, number, number];
    if (difficulty === "medium") return { r, a: rng.pick([-2, 2, 3, 4]), kind: "stretch" };
    return { r, a: rng.pick([-4, -3, -2, -1, 1, 2, 3, 4]), kind: "shift" };
  },
  accept(v, difficulty) {
    // hard: the y-intercept of the new curve is not 0 (a root isn't moved onto the y-axis)
    if (difficulty === "hard") return v.r.every((r) => r !== v.a) && v.r.includes(0) === false;
    return true;
  },
  build(v, difficulty) {
    const fL = v.r.map(br).join("");
    const newEq = v.kind === "shift" ? `f(x ${v.a < 0 ? "-" : "+"} ${Math.abs(v.a)})` : `f(${v.a}x)`;
    const roots: Rat[] = v.r.map((r) => (v.kind === "shift" ? Q(r - v.a) : div(Q(r), Q(v.a))));
    const wrong: Rat[] = v.r.map((r) => (v.kind === "shift" ? Q(r + v.a) : Q(r * v.a)));
    const yInt = v.r.reduce((p, r) => p * (v.a - r), 1); // f(a)
    const parts: QuestionPart[] = [
      {
        id: "a",
        label: "(a)",
        stem: `Write down the solutions of \\(${newEq} = 0\\).`,
        boxes: [{ id: "roots", label: "\\(x =\\)", answer: { type: "set" as const, items: roots.map(exactQ) }, commonErrors: wrong.some((w, i) => w[0] * roots[i][1] !== roots[i][0] * w[1]) ? [{ match: { type: "set" as const, items: wrong.map(exactQ) }, feedback: v.kind === "shift" ? `\\(${newEq} = 0\\) when \\(x ${v.a < 0 ? "-" : "+"} ${Math.abs(v.a)}\\) is a root of \\(f\\), so subtract \\(${v.a}\\) from each root.` : `\\(${newEq} = 0\\) when \\(${v.a}x\\) is a root of \\(f\\), so divide each root by \\(${v.a}\\).` }] : [] }],
        rule: { kind: "all" as const, marks: 2 },
        markScheme: [`2 marks for \\(x = ${roots.map(rl).join(",\\ ")}\\) (B1 B1 on the paper)`],
        explanation: `\\(f(x) = 0\\) at \\(x = ${v.r.join(",\\ ")}\\). \\(${newEq} = 0\\) when ${v.kind === "shift" ? `\\(x ${v.a < 0 ? "-" : "+"} ${Math.abs(v.a)}\\)` : `\\(${v.a}x\\)`} equals one of these, so \\(x = ${roots.map(rl).join(",\\ ")}\\).`
      }
    ];
    if (difficulty === "hard") {
      parts.push({
        id: "b",
        label: "(b)",
        stem: `Find the \\(y\\) coordinate of the point where the curve \\(y = ${newEq}\\) crosses the \\(y\\)-axis.`,
        boxes: [{ id: "y", label: "\\(y =\\)", answer: exactQ(Q(yInt)) }],
        rule: { kind: "all" as const, marks: 2 },
        markScheme: [`2 marks for \\(y = ${yInt}\\) (M1 for \\(f(${v.a})\\), A1)`],
        explanation: `At \\(x = 0\\), \\(y = f(${v.a}) = ${v.r.map((r) => `(${v.a} - ${r < 0 ? `(${r})` : r})`).join("")} = ${yInt}\\).`
      });
    }
    return {
      stem: `\\(f(x) = ${fL}\\)`,
      parts
    };
  }
};

export default defineTemplate<Params>({
  id: "im1-transformations-of-graphs-transformed-cubic",
  subject: "ial-maths",
  paper: 1,
  topic: "transformations-of-graphs",
  specRefs: ["1H"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "TG3: roots and y-intercept of a transformed cubic",
  ...pattern
});
