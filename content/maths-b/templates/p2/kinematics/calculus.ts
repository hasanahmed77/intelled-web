// K1, K2, K3 on Paper 2 (pattern catalogue: kinematics.md).
// Easy (K1): s = d + qt³ − mt⁴: the acceleration when P changes direction (M1 v, M1 v = 0 for t > 0,
// M1 a = dv/dt, A1 the value; a working box per step), then its distance from O then (B1).
// Medium (K2): s = Bt² − t³ on 0 ≤ t ≤ 2B/3: the times when v > V (M1 v, M1 3-term quadratic,
// A1 the interval), then the range of the acceleration (M1 A1).
// Hard (K3): s = k(3T²t − t³), k > 0 unknown. P is at A when t = t₀, and at rest at B; AB = D.
// Find k (M1 v = 0, M1 the positions, M1 the equation, A1) and the distance OA (B1).
import { defineTemplate, type QuestionPart } from "@/features/content/template";
import { ratText } from "../../../lib/inequalities";
import { reduced, solutionLatex, solutionSpec } from "../../../lib/equations";

type Params = { T: number; m: number; p: number; q: number; t0: number; k: number; d: number };

const PARTICLE = "A particle \\(P\\) moves along a straight line, and \\(O\\) is a fixed point on the line.\nAt time \\(t\\) seconds, the displacement of \\(P\\) from \\(O\\) is \\(s\\) metres, where";
const coef = (n: number) => (n === 1 ? "" : String(n));
const dec = (n: number) => String(Number(n.toFixed(4)));

export default defineTemplate<Params>({
  id: "mb2-kinematics-calculus",
  subject: "maths-b",
  paper: 2,
  topic: "kinematics",
  specRefs: ["4N"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "K1-K3: when a particle changes direction; times when the velocity is above a value; a constant from a distance",
  pick: (rng) => ({ T: rng.int(1, 8), m: rng.int(1, 3), p: rng.int(1, 15), q: rng.int(2, 18), t0: rng.int(1, 5), k: rng.pick([0.5, 1, 1.5, 2, 2.5, 3]), d: rng.int(-20, 20) }),
  accept: ({ T, m, p, q, t0 }, difficulty) => {
    // easy: q = 4mT/3 whole
    if (difficulty === "easy") return (4 * m * T) % 3 === 0;
    // medium: roots p/2 < q/2, B = 3(p + q)/4 whole
    if (difficulty === "medium") return p < q && (p + q) % 4 === 0 && q - p >= 2;
    // hard: A before the turn
    return t0 < T && T >= 2;
  },
  build: ({ T, m, p, q, t0, k, d }, difficulty) => {
    const parts: QuestionPart[] = [];
    let s: string;
    if (difficulty === "easy") {
      // s = Q t³ − m t⁴, v = 3Q t² − 4m t³ = t²(3Q − 4m t): changes direction at t = T = 3Q/(4m)
      const Q = (4 * m * T) / 3;
      const a = 6 * Q * T - 12 * m * T * T;
      s = `${d === 0 ? "" : `${d} + `}${coef(Q)}t^{3} - ${coef(m)}t^{4}`;
      const sT = d + Q * T ** 3 - m * T ** 4;
      parts.push({
        id: "a",
        label: "(a)",
        stem: "\\(P\\) changes direction once for \\(t > 0\\). Find the acceleration of \\(P\\), in m/s², at the instant when it changes direction. Show your working.",
        boxes: [
          { id: "v", label: "Working: \\(v = \\frac{ds}{dt} =\\)", answer: { type: "expression", value: `${3 * Q}*t^2 - ${4 * m}*t^3`, variables: ["t"] } },
          { id: "t", label: "Working: the value of \\(t\\) when \\(P\\) changes direction", answer: { type: "number", value: T } },
          { id: "acc", label: "Working: \\(a = \\frac{dv}{dt} =\\)", answer: { type: "expression", value: `${6 * Q}*t - ${12 * m}*t^2`, variables: ["t"] } },
          { id: "a", label: "Acceleration:", answer: { type: "number", value: a } }
        ],
        rule: { kind: "final", final: "a", marks: 4, method: [{ box: "v", marks: 1 }, { box: "t", marks: 1 }, { box: "acc", marks: 1 }] },
        markScheme: [`M1 for \\(v = ${3 * Q}t^{2} - ${4 * m}t^{3}\\)`, `M1 for \\(v = 0\\) with \\(t > 0\\): \\(t = ${T}\\)`, `M1 for \\(a = ${6 * Q}t - ${12 * m}t^{2}\\)`, `A1 for ${a}`],
        explanation: `\\(v = ${3 * Q}t^{2} - ${4 * m}t^{3} = t^{2}(${3 * Q} - ${4 * m}t)\\)\nP changes direction when \\(v = 0\\) and \\(t > 0\\): \\(t = ${T}\\)\n\\(a = \\frac{dv}{dt} = ${6 * Q}t - ${12 * m}t^{2} = ${6 * Q * T} - ${12 * m * T * T} = ${a}\\)`
      });
      parts.push({
        id: "b",
        label: "(b)",
        stem: "Find the distance of \\(P\\) from \\(O\\) at the instant when it changes direction.",
        boxes: [{ id: "dist", label: "", answer: { type: "number", value: Math.abs(sT), units: ["m"] } }],
        rule: { kind: "all", marks: 1 },
        markScheme: [`B1 for ${Math.abs(sT)}`],
        explanation: `When \\(t = ${T}\\): \\(s = ${sT}\\), so \\(P\\) is ${Math.abs(sT)} m from \\(O\\).`
      });
    } else if (difficulty === "medium") {
      // v = 2Bt − 3t²; v > V ⇔ 3t² − 2Bt + V < 0 ⇔ p/2 < t < q/2, with 2B = 3(p + q)/2, V = 3pq/4
      const B = (3 * (p + q)) / 4;
      const V = (3 * p * q) / 4;
      const end = reduced(2 * B, 3);
      const lo = 2 * B - 3 * q; // a = 2B − 6t at t = q/2
      const hi = 2 * B - 3 * p;
      s = `${B}t^{2} - t^{3}`;
      parts.push(
        {
          id: "a",
          label: "(a)",
          stem: `Find the set of values of \\(t\\) for which the velocity of \\(P\\) is greater than ${dec(V)} m/s.`,
          boxes: [
            { id: "v", label: "Working: \\(v = \\frac{ds}{dt} =\\)", answer: { type: "expression", value: `${2 * B}*t - 3*t^2`, variables: ["t"] } },
            { id: "ts", label: "", answer: { type: "inequality", variable: "t", value: `${ratText(p, 2)} < t < ${ratText(q, 2)}` } }
          ],
          rule: { kind: "final", final: "ts", marks: 4, method: [{ box: "v", marks: 1 }] },
          markScheme: [`M1 for \\(v = ${2 * B}t - 3t^{2}\\)`, `M1 for \\(3t^{2} - ${2 * B}t + ${dec(V)} < 0\\) (a correct 3-term quadratic)`, "M1 for a correct method to find its roots", `A1 for \\(${solutionLatex(...reduced(p, 2))} < t < ${solutionLatex(...reduced(q, 2))}\\)`],
          explanation: `\\(v = ${2 * B}t - 3t^{2} > ${dec(V)}\\), so \\(3t^{2} - ${2 * B}t + ${dec(V)} < 0\\)\nThe roots are \\(t = ${dec(p / 2)}\\) and \\(t = ${dec(q / 2)}\\), and the quadratic is negative between them.\n\\(${dec(p / 2)} < t < ${dec(q / 2)}\\)`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Find the range of values of the acceleration of \\(P\\), in m/s², for these values of \\(t\\).",
          boxes: [{ id: "as", label: "", answer: { type: "inequality", variable: "a", value: `${lo} < a < ${hi}` } }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(a = ${2 * B} - 6t\\) evaluated at either end`, `A1 for \\(${lo} < a < ${hi}\\)`],
          explanation: `\\(a = \\frac{dv}{dt} = ${2 * B} - 6t\\), which decreases as \\(t\\) increases.\nAt \\(t = ${dec(p / 2)}\\): \\(a = ${hi}\\); at \\(t = ${dec(q / 2)}\\): \\(a = ${lo}\\)\n\\(${lo} < a < ${hi}\\)`
        }
      );
      return { stem: `${PARTICLE}\n\\(s = ${s}\\), \\(0 \\leqslant t \\leqslant ${solutionLatex(...end)}\\)`, parts };
    } else {
      // s = k(3T² t − t³): v = k(3T² − 3t²) = 0 at t = T. s_B = 2kT³, s_A = k(3T² t0 − t0³)
      const sA = k * (3 * T * T * t0 - t0 ** 3);
      const D = k * (T - t0) ** 2 * (2 * T + t0);
      s = `k(${3 * T * T}t - t^{3})`;
      const kv = reduced(Math.round(k * 2), 2);
      parts.push({
        id: "a",
        label: "",
        stem: `When \\(t = ${t0}\\), \\(P\\) is at the point \\(A\\). When \\(P\\) is first instantaneously at rest, it is at the point \\(B\\).\nGiven that \\(AB = ${dec(D)}\\) metres, find the distance of \\(P\\) from \\(O\\) when \\(t = ${t0}\\).`,
        boxes: [
          { id: "t", label: "Working: the value of \\(t\\) when \\(P\\) is at \\(B\\)", answer: { type: "number", value: T } },
          { id: "k", label: "Working: \\(k =\\)", answer: solutionSpec(...kv) },
          { id: "oa", label: "\\(OA =\\)", answer: { type: "number", value: Number(sA.toFixed(4)), units: ["m"] } }
        ],
        rule: { kind: "final", final: "oa", marks: 5, method: [{ box: "t", marks: 2 }, { box: "k", marks: 2 }] },
        markScheme: [
          `M1 for \\(v = k(${3 * T * T} - 3t^{2})\\), M1 for \\(v = 0\\): \\(t = ${T}\\)`,
          `M1 for \\(k(${2 * T ** 3}) - k(${3 * T * T * t0 - t0 ** 3}) = ${dec(D)}\\) (oe), A1 for \\(k = ${solutionLatex(...kv)}\\)`,
          `A1 for ${dec(sA)}`
        ],
        explanation: `\\(v = k(${3 * T * T} - 3t^{2}) = 0\\) when \\(t = ${T}\\)\nAt \\(B\\): \\(s = k(${3 * T ** 3} - ${T ** 3}) = ${2 * T ** 3}k\\). At \\(A\\): \\(s = k(${3 * T * T * t0} - ${t0 ** 3}) = ${3 * T * T * t0 - t0 ** 3}k\\)\n\\(${2 * T ** 3}k - ${3 * T * T * t0 - t0 ** 3}k = ${(T - t0) ** 2 * (2 * T + t0)}k = ${dec(D)}\\), so \\(k = ${solutionLatex(...kv)}\\)\n\\(OA = ${3 * T * T * t0 - t0 ** 3} \\times ${solutionLatex(...kv)} = ${dec(sA)}\\) m`
      });
      return { stem: `${PARTICLE}\n\\(s = ${s}\\), \\(t \\geqslant 0\\)\nwhere \\(k\\) is a positive constant.`, parts };
    }
    return { stem: `${PARTICLE}\n\\(s = ${s}\\), \\(t \\geqslant 0\\)`, parts };
  }
});
