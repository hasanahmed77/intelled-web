// SQ2: two facts about a sector give simultaneous equations in r and θ (pattern catalogue: simultaneous-equations.md).
// Spec: 1D Simultaneous equations (1.6); the sector formulas come from 1K.
import { defineTemplate } from "@/features/content/template";
import type { ExactSpec } from "@/features/marking/types";
import { Q, div, exactQ, fracLatex, mul, polyLatex, type Pattern } from "../../../lib/common";

type Rat = [number, number];
/**
 * Perimeter P = 2r + rθ, area A = ½r²θ, so r² − (P/2)r + A = 0.
 * Rational roots: r1 > r2 (θ < 2 picks r1). Surd (hard): P = 4t, r = t ± √(t² − A).
 */
type Params = { kind: "rational"; r1: Rat; r2: Rat } | { kind: "surd"; t: number; A: number; big: boolean };

const rl = (r: Rat) => fracLatex(r[0], r[1]);
const half = (r: Rat) => mul(r, Q(1, 2));
function facts(v: Params): { P: Rat; A: Rat } {
  if (v.kind === "surd") return { P: Q(4 * v.t), A: Q(v.A) };
  return { P: mul(Q(2), [v.r1[0] * v.r2[1] + v.r2[0] * v.r1[1], v.r1[1] * v.r2[1]]), A: mul(v.r1, v.r2) };
}
const gcdI = (a: number, b: number): number => (b === 0 ? a : gcdI(b, a % b));
function simplifySurd(n: number): [number, number] {
  let out = 1, rest = n;
  for (let f = 2; f * f <= rest; f++) while (rest % (f * f) === 0) { out *= f; rest /= f * f; }
  return [out, rest];
}

const pattern: Pattern<Params> = {
  pick(rng, difficulty) {
    if (difficulty === "easy") {
      const [a, b] = rng.shuffle([2, 3, 4, 5, 6, 7, 8, 9, 10, 12]).slice(0, 2).sort((x, y) => y - x);
      return { kind: "rational", r1: Q(a), r2: Q(b) };
    }
    if (difficulty === "medium") {
      const a = rng.int(3, 12);
      const b = Q(rng.pick([3, 5, 7, 9, 11, 13]), 2);
      return a > b[0] / b[1] ? { kind: "rational", r1: Q(a), r2: b } : { kind: "rational", r1: b, r2: Q(a) };
    }
    // A divides 4t, so θ = 4t(t − √d)/A − 2 has integer parts
    const t = rng.int(3, 16);
    const divisors = Array.from({ length: 4 * t }, (_, i) => i + 1).filter((a) => (4 * t) % a === 0 && a > 1 && a < t * t);
    return { kind: "surd", t, A: rng.pick(divisors), big: rng.bool() };
  },
  accept(v) {
    if (v.kind === "rational") {
      const theta = div(mul(Q(2), v.r2), v.r1); // the chosen θ, < 2
      const other = div(mul(Q(2), v.r1), v.r2);
      return theta[0] / theta[1] > 0.3 && other[0] / other[1] < 2 * Math.PI && theta[1] <= 12;
    }
    const d = v.t * v.t - v.A;
    const [, r] = simplifySurd(d);
    if (r === 1) return false; // not a surd
    // θ = 4t(t − √d)/A − 2 has integer parts because A divides 4t
    // the chosen root's θ is positive (the other root may not make a sector; the condition excludes it anyway)
    const theta = (4 * v.t) / (v.t + (v.big ? 1 : -1) * Math.sqrt(d)) - 2;
    return theta > 0.1 && theta < 2 * Math.PI;
  },
  build(v) {
    const { P, A } = facts(v);
    // integer form: L r² − (P/2)L r + A L = 0
    const L = (half(P)[1] * A[1]) / gcdI(half(P)[1], A[1]);
    const quadL = `${polyLatex([L, -(half(P)[0] * L) / half(P)[1], (A[0] * L) / A[1]], "r")} = 0`;
    const quadV = `r^2 - (${half(P)[0]}/${half(P)[1]})*r + (${A[0]}/${A[1]}) = 0`;
    let r: ExactSpec, theta: ExactSpec, rL: string, thetaL: string, otherR: ExactSpec, rootsL: string;
    if (v.kind === "rational") {
      const th = div(mul(Q(2), v.r2), v.r1);
      r = exactQ(v.r1);
      theta = exactQ(th);
      otherR = exactQ(v.r2);
      rL = rl(v.r1);
      thetaL = rl(th);
      rootsL = `r = ${rl(v.r1)}\\) or \\(r = ${rl(v.r2)}`;
    } else {
      const d = v.t * v.t - v.A;
      const [q, s] = simplifySurd(d);
      const surd = `${q === 1 ? "" : q}\\sqrt{${s}}`;
      const a = (4 * v.t * v.t) / v.A - 2;
      const b = (4 * v.t * q) / v.A;
      const sg = v.big ? 1 : -1; // r = t ± q√s, θ = a ∓ b√s
      r = { type: "exact", value: `${v.t} + ${sg * q}*sqrt(${s})`, form: "a+b√c" };
      otherR = { type: "exact", value: `${v.t} + ${-sg * q}*sqrt(${s})` };
      theta = { type: "exact", value: `${a} + ${-sg * b}*sqrt(${s})`, form: "a+b√c" };
      rL = `${v.t} ${v.big ? "+" : "-"} ${surd}`;
      thetaL = `${a} ${v.big ? "-" : "+"} ${b === 1 ? "" : b}\\sqrt{${s}}`;
      rootsL = `r = ${v.t} \\pm ${surd}`;
    }
    const chooser = v.kind === "rational" ? "Given that \\(\\theta < 2\\)" : `Given that \\(r ${v.big ? ">" : "<"} ${v.t}\\)`;
    const form = v.kind === "surd" ? ", each in the form \\(a + b\\sqrt{c}\\) where \\(a\\), \\(b\\) and \\(c\\) are integers" : "";
    return {
      stem: `A sector of a circle has radius \\(r\\) cm and angle \\(\\theta\\) radians.\nIts perimeter is \\(${rl(P)}\\) cm and its area is \\(${rl(A)}\\) cm\\(^{2}\\).`,
      parts: [
        {
          id: "a",
          label: "",
          stem: `${chooser}, find the exact values of \\(r\\) and \\(\\theta\\)${form}.`,
          boxes: [
            { id: "quad", label: "Quadratic equation in \\(r\\):", answer: { type: "equation", value: quadV, variables: ["r"] } },
            { id: "r", label: "\\(r =\\)", answer: r, commonErrors: [{ match: otherR, feedback: `This root is a solution of the equations, but it doesn't satisfy the condition: check \\(${v.kind === "rational" ? "\\theta < 2" : `r ${v.big ? ">" : "<"} ${v.t}`}\\).` }] },
            { id: "theta", label: "\\(\\theta =\\)", answer: theta }
          ],
          rule: { kind: "final", final: ["r", "theta"], marks: 6, method: [{ box: "quad", marks: 3 }] },
          markScheme: [
            `B1 B1 M1 (3 marks) for \\(2r + r\\theta = ${rl(P)}\\) and \\(\\frac{1}{2}r^{2}\\theta = ${rl(A)}\\), eliminating \\(\\theta\\) to reach \\(${quadL}\\)`,
            `A1 A1 (6 in all) for \\(r = ${rL}\\) and \\(\\theta = ${thetaL}\\)`
          ],
          explanation: `Perimeter: \\(2r + r\\theta = ${rl(P)}\\), so \\(r\\theta = ${rl(P)} - 2r\\). Area: \\(\\frac{1}{2}r^{2}\\theta = \\frac{1}{2}r(r\\theta) = \\frac{1}{2}r(${rl(P)} - 2r) = ${rl(A)}\\), which rearranges to \\(${quadL}\\), so \\(${rootsL}\\). ${chooser} we take \\(r = ${rL}\\), and \\(\\theta = \\frac{${rl(P)}}{r} - 2 = ${thetaL}\\).`
        }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im1-simultaneous-equations-sector",
  subject: "ial-maths",
  paper: 1,
  topic: "simultaneous-equations",
  specRefs: ["1D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "SQ2: simultaneous equations from a sector's perimeter and area",
  ...pattern
});
