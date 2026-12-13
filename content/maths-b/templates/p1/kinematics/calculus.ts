// K1: displacement, velocity and acceleration by differentiating (pattern catalogue: kinematics.md).
// Easy: s = t³ + bt² + ct: (a) v in terms of t (B2), (b) the acceleration at t = T (M1 A1).
// Medium: s a cubic with v = 3(t − r₁)(t − r₂): (a) the times when P is at rest (M1 v, M1 v = 0,
// A1 both), (b) the acceleration at the later time (B1).
// Hard: s = d + pt² − kt³ (t ≥ 0): (a) the time when P is next at rest (M1 A1), (b) its displacement
// then (B1), (c) its acceleration then (B1).
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { polyLatex } from "../../../lib/algebra";

type Params = { b: number; c: number; d: number; T: number; r1: number; r2: number; k: number };

const PARTICLE = "A particle \\(P\\) moves along a straight line, and \\(O\\) is a fixed point on the line.\nAt time \\(t\\) seconds, the displacement of \\(P\\) from \\(O\\) is \\(s\\) metres, where";

export default defineTemplate<Params>({
  id: "mb1-kinematics-calculus",
  subject: "maths-b",
  paper: 1,
  topic: "kinematics",
  specRefs: ["4N"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "K1: velocity and acceleration from a displacement by differentiating; when the particle is at rest",
  pick: (rng) => ({ b: rng.int(-6, 6), c: rng.int(-12, 15), d: rng.int(-9, 9), T: rng.int(1, 6), r1: rng.int(1, 6), r2: rng.int(2, 9), k: rng.int(1, 3) }),
  accept: ({ b, c, d, T, r1, r2, k }, difficulty) => {
    if (difficulty === "easy") return b !== 0 && c !== 0;
    if (difficulty === "medium") return r1 < r2 && k <= 2 && (k * (r1 + r2)) % 2 === 0;
    // hard: p = 3kT/2 must be whole; P starts at s = d (not O)
    return (k * T) % 2 === 0 && d !== 0;
  },
  build: ({ b, c, d, T, r1, r2, k }, difficulty) => {
    const parts: QuestionPart[] = [];
    let s: string;
    if (difficulty === "easy") {
      s = polyLatex([1, b, c, 0], "t");
      const v = polyLatex([3, 2 * b, c], "t");
      const a = 6 * T + 2 * b;
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "Find an expression, in terms of \\(t\\), for the velocity of \\(P\\) in m/s.",
          boxes: [{ id: "v", label: "\\(v =\\)", answer: { type: "expression", value: `3*t^2 + ${2 * b}*t + ${c}`, variables: ["t"] } }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`B2 for \\(v = ${v}\\) (B1 for two terms correct)`],
          explanation: `\\(v = \\frac{ds}{dt} = ${v}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: `Find the acceleration of \\(P\\), in m/s², when \\(t = ${T}\\)`,
          boxes: [{ id: "a", label: "", answer: { type: "number", value: a } }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(\\frac{dv}{dt} = ${polyLatex([6, 2 * b], "t")}\\)`, `A1 for ${a}`],
          explanation: `\\(a = \\frac{dv}{dt} = ${polyLatex([6, 2 * b], "t")}\\)\nWhen \\(t = ${T}\\): \\(a = ${6 * T}${2 * b < 0 ? ` - ${-2 * b}` : ` + ${2 * b}`} = ${a}\\)`
        }
      );
    } else if (difficulty === "medium") {
      // v = 3k(t − r1)(t − r2)
      const B = (-3 * k * (r1 + r2)) / 2;
      const C = 3 * k * r1 * r2;
      s = polyLatex([k, B, C, d], "t");
      const v = polyLatex([3 * k, 2 * B, C], "t");
      const a = 6 * k * r2 + 2 * B;
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "Find the two values of \\(t\\) when \\(P\\) is instantaneously at rest.",
          boxes: [
            { id: "v", label: "Working: \\(v = \\frac{ds}{dt} =\\)", answer: { type: "expression", value: `${3 * k}*t^2 + ${2 * B}*t + ${C}`, variables: ["t"] } },
            { id: "ts", label: "\\(t =\\)", answer: { type: "set", items: [r1, r2].map((r) => ({ type: "number" as const, value: r })) } }
          ],
          rule: { kind: "final", final: "ts", marks: 3, method: [{ box: "v", marks: 1 }] },
          markScheme: [`M1 for \\(v = ${v}\\)`, `M1 for \\(${v} = 0\\) and solving`, `A1 for \\(t = ${r1}\\) and \\(t = ${r2}\\)`],
          explanation: `\\(v = ${v} = ${3 * k}(${polyLatex([1, -(r1 + r2), r1 * r2], "t")}) = ${3 * k}(t - ${r1})(t - ${r2})\\)\nAt rest when \\(v = 0\\): \\(t = ${r1}\\) or \\(t = ${r2}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Find the acceleration of \\(P\\), in m/s², at the later of these times.",
          boxes: [{ id: "a", label: "", answer: { type: "number", value: a } }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${a}`],
          explanation: `\\(a = \\frac{dv}{dt} = ${polyLatex([6 * k, 2 * B], "t")}\\)\nWhen \\(t = ${r2}\\): \\(a = ${a}\\)`
        }
      );
    } else {
      // s = d + p t² − k t³ with p = 3kT/2: v = t(2p − 3kt), at rest again at t = T; a = 2p − 6kt
      const p = (3 * k * T) / 2;
      const kt = k === 1 ? "" : String(k);
      s = `${d} + ${p}t^{2} - ${kt}t^{3}`;
      const s1 = d + p * T * T - k * T ** 3;
      const a1 = 2 * p - 6 * k * T;
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: "\\(P\\) starts from rest when \\(t = 0\\). Find the value of \\(t\\) when \\(P\\) is next instantaneously at rest.",
          boxes: [
            { id: "v", label: "Working: \\(v = \\frac{ds}{dt} =\\)", answer: { type: "expression", value: `${2 * p}*t - ${3 * k}*t^2`, variables: ["t"] } },
            { id: "t", label: "\\(t =\\)", answer: { type: "number", value: T } }
          ],
          rule: { kind: "final", final: "t", marks: 2, method: [{ box: "v", marks: 1 }] },
          markScheme: [`M1 for \\(v = ${2 * p}t - ${3 * k}t^{2}\\) and \\(v = 0\\)`, `A1 for \\(t = ${T}\\)`],
          explanation: `\\(v = ${2 * p}t - ${3 * k}t^{2} = t(${2 * p} - ${3 * k}t) = 0\\)\n\\(t = 0\\) is the start, so \\(t = ${T}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Find the displacement of \\(P\\) from \\(O\\) at this time.",
          boxes: [{ id: "s", label: "\\(s =\\)", answer: { type: "number", value: s1, units: ["m"] } }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${s1}`],
          explanation: `\\(s = ${d} + ${p} \\times ${T}^{2} - ${kt ? `${kt} \\times ` : ""}${T}^{3} = ${s1}\\) m`
        },
        {
          id: "c",
          label: "(c)",
          stem: "Find the acceleration of \\(P\\), in m/s², at this time.",
          boxes: [{ id: "a", label: "", answer: { type: "number", value: a1 } }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${a1}`],
          explanation: `\\(a = \\frac{dv}{dt} = ${2 * p} - ${6 * k}t = ${2 * p} - ${6 * k * T} = ${a1}\\)`
        }
      );
    }
    return { stem: `${PARTICLE}\n\\(s = ${s}\\)${difficulty === "hard" ? ", \\(t \\geqslant 0\\)" : ""}`, parts };
  }
});
