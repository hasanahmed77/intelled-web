// VM1: resultant forces and F = ma in vector form (pattern catalogue: vectors-in-mechanics.md).
// Spec: 6B Vectors in mechanics.
import { defineTemplate } from "@/features/content/template";
import { dp, gcd, nonZero, type Pattern } from "../../../lib/common";
import { about, deg, HOW_IJ, ij, ijSpec, mag, neatTo, plain, s3, type V2 } from "../../../lib/mech";
import { neatly } from "../../../lib/neat";
import { tidy } from "../../../lib/stats";
import { safe1dp } from "../../../lib/trig";

/**
 * easy: the resultant of two forces, its magnitude and its angle with i.
 * medium: the acceleration, then the speed after t seconds from rest.
 * hard: an unknown constant from the direction of the resultant, then the acceleration.
 */
type Params = { p: V2; q: V2; m: number; t: number; d: V2; s: number; c: number };

const pattern: Pattern<Params> = {
  pick: (rng) => ({ p: [nonZero(rng, 1, 9), nonZero(rng, 1, 9)], q: [nonZero(rng, 1, 9), nonZero(rng, 1, 9)], m: rng.pick([0.5, 2, 2.5, 4, 5]), t: rng.int(2, 6), d: [nonZero(rng, 1, 4), nonZero(rng, 1, 4)], s: nonZero(rng, 2, 4), c: nonZero(rng, 2, 7) }),
  accept({ p, q, m, d, s, c }, difficulty) {
    const R: V2 = [p[0] + q[0], p[1] + q[1]];
    if (difficulty === "hard") return gcd(d[0], d[1]) === 1 && d[1] !== 2 * d[0] && s * d[0] - c !== 0 && s * d[1] - 2 * c !== 0 && Math.abs(s * d[1] - 2 * c) < 20 && s > 0;
    if (R[0] === 0 || R[1] === 0 || Math.abs(R[0]) === Math.abs(R[1])) return false;
    return difficulty === "easy" ? safe1dp([deg(Math.atan(Math.abs(R[1] / R[0])))]) : R.every((x) => neatTo(x / m, 1));
  },
  build({ p, q, m, t, d, s, c }, difficulty) {
    const R: V2 = [p[0] + q[0], p[1] + q[1]];
    if (difficulty === "easy") {
      const th = deg(Math.atan(Math.abs(R[1] / R[0])));
      return {
        stem: `Two forces, \\((${ij(p)})\\) N and \\((${ij(q)})\\) N, act on a particle. Their resultant is \\(\\mathbf{R}\\) N.`,
        parts: [
          { id: "a", label: "(a)", stem: `Find \\(\\mathbf{R}\\). ${HOW_IJ}`, boxes: [{ id: "r", label: "\\(\\mathbf{R} =\\)", answer: ijSpec(R) }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 (1 mark) for \\(${ij(R)}\\)`], explanation: `Add the \\(\\mathbf{i}\\) parts and the \\(\\mathbf{j}\\) parts: \\(\\mathbf{R} = ${ij(R)}\\).` },
          { id: "b", label: "(b)", stem: "Find the magnitude of \\(\\mathbf{R}\\), to 3 significant figures, and the acute angle between \\(\\mathbf{R}\\) and the line of the vector \\(\\mathbf{i}\\), in degrees to 1 decimal place.", boxes: [{ id: "m", label: "Magnitude (N):", answer: about(mag(R)) }, { id: "t", label: "Angle (degrees):", answer: dp(th, 1), commonErrors: [{ match: dp(90 - th, 1), feedback: "That is the angle with \\(\\mathbf{j}\\). For \\(\\mathbf{i}\\), \\(\\tan\\) is the \\(\\mathbf{j}\\) part over the \\(\\mathbf{i}\\) part." }] }], rule: { kind: "each", marks: { m: 2, t: 2 } }, markScheme: [`M1 A1 (2 marks) for \\(\\sqrt{${Math.abs(R[0])}^{2} + ${Math.abs(R[1])}^{2}} = ${s3(mag(R))}\\)`, `M1 A1 (2 marks) for \\(\\tan\\theta = \\frac{${Math.abs(R[1])}}{${Math.abs(R[0])}}\\), \\(\\theta = ${th.toFixed(1)}\\)`], explanation: `By Pythagoras, \\(|\\mathbf{R}| = \\sqrt{${Math.abs(R[0])}^{2} + ${Math.abs(R[1])}^{2}} = ${s3(mag(R))}\\). In the right-angled triangle, \\(\\tan\\theta = \\frac{${Math.abs(R[1])}}{${Math.abs(R[0])}}\\), so \\(\\theta = ${th.toFixed(1)}°\\).` }
        ]
      };
    }
    if (difficulty === "medium") {
      const a: V2 = [tidy(R[0] / m), tidy(R[1] / m)], v = mag(a) * t;
      return {
        stem: `A particle of mass ${m} kg is at rest. At time \\(t = 0\\), the forces \\((${ij(p)})\\) N and \\((${ij(q)})\\) N start to act on it. No other forces act.`,
        parts: [
          { id: "a", label: "(a)", stem: `Find the acceleration of the particle, in m s\\(^{-2}\\). ${HOW_IJ}`, boxes: [{ id: "r", label: "Resultant force (N):", answer: ijSpec(R) }, { id: "a", label: "Acceleration:", answer: ijSpec(a) }], rule: { kind: "final", final: "a", marks: 3, method: [{ box: "r", marks: 1 }] }, markScheme: [`M1 (1 mark) for the resultant \\(${ij(R)}\\)`, `M1 A1 (3 in all) for \\(\\mathbf{F} = m\\mathbf{a}\\), giving \\(${ij(a)}\\)`], explanation: `The resultant force is \\(${ij(R)}\\). \\(\\mathbf{F} = m\\mathbf{a}\\), so divide by \\(${m}\\): \\(\\mathbf{a} = ${ij(a)}\\).` },
          { id: "b", label: "(b)", stem: `Find the speed of the particle when \\(t = ${t}\\), to 3 significant figures.`, boxes: [{ id: "v", label: "Speed (m s\\(^{-1}\\)):", answer: about(v), commonErrors: [{ match: about((Math.abs(a[0]) + Math.abs(a[1])) * t), feedback: "Use Pythagoras to find the size of a vector. Don't add its parts." }] }], rule: { kind: "all", marks: 3 }, markScheme: [`M1 (on the paper) for \\(\\mathbf{v} = ${t}\\mathbf{a}\\)`, `M1 A1 (3 marks) for the magnitude, \\(${s3(v)}\\)`], explanation: `It starts from rest, so \\(\\mathbf{v} = ${t}(${ij(a)}) = ${ij([tidy(a[0] * t), tidy(a[1] * t)])}\\). The speed is \\(\\sqrt{${Math.abs(tidy(a[0] * t))}^{2} + ${Math.abs(tidy(a[1] * t))}^{2}} = ${s3(v)}\\) m s\\(^{-1}\\).` }
        ]
      };
    }
    // hard: (c i + x j) + (y i + 2c j) = s d, c unknown
    const x = s * d[1] - 2 * c, y = s * d[0] - c, F: V2 = [s * d[0], s * d[1]], k = d[1] - 2 * d[0];
    const two = (n: number) => `${n < 0 ? "-" : "+"} ${Math.abs(n)}`, u = tidy(mag(F) / m);
    return {
      stem: `Two forces, \\((p\\mathbf{i} ${two(x)}\\mathbf{j})\\) N and \\((${y}\\mathbf{i} + 2p\\mathbf{j})\\) N, act on a particle of mass ${m} kg. \\(p\\) is a constant. The resultant force acts in the direction of the vector \\(${ij(d)}\\).`,
      parts: [
        { id: "a", label: "(a)", stem: "Find the value of \\(p\\).", boxes: [{ id: "p", label: "\\(p =\\)", answer: plain(c) }], rule: { kind: "all", marks: 4 }, markScheme: [`M1 A1 (on the paper) for the resultant \\((p ${two(y)})\\mathbf{i} + (2p ${two(x)})\\mathbf{j}\\)`, `M1 (on the paper) for \\(\\frac{2p ${two(x)}}{p ${two(y)}} = \\frac{${d[1]}}{${d[0]}}\\)`, `A1 (4 marks) for \\(p = ${c}\\)`], explanation: `The resultant is \\((p ${two(y)})\\mathbf{i} + (2p ${two(x)})\\mathbf{j}\\). It is a multiple of \\(${ij(d)}\\), so its parts are in the same ratio: \\(${d[0]}(2p ${two(x)}) = ${d[1]}(p ${two(y)})\\). This gives \\(${-k}p = ${-k * c}\\), so \\(p = ${c}\\).` },
        { id: "b", label: "(b)", stem: `Find the resultant force, and the magnitude of the acceleration to 3 significant figures. ${HOW_IJ}`, boxes: [{ id: "f", label: "Resultant force (N):", answer: ijSpec(F) }, { id: "a", label: "Magnitude (m s\\(^{-2}\\)):", answer: about(u) }], rule: { kind: "final", final: "a", marks: 3, method: [{ box: "f", marks: 1 }] }, markScheme: [`B1 (1 mark) for the resultant \\(${ij(F)}\\)`, `M1 A1 (3 in all) for \\(\\frac{\\sqrt{${Math.abs(F[0])}^{2} + ${Math.abs(F[1])}^{2}}}{${m}} = ${s3(u)}\\)`], explanation: `With \\(p = ${c}\\) the resultant is \\(${ij(F)}\\), with magnitude \\(${s3(mag(F))}\\) N. Divide by the mass: \\(${s3(u)}\\) m s\\(^{-2}\\).` }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im1-vectors-resultant",
  subject: "ial-maths", paper: 6, topic: "vectors-in-mechanics", specRefs: ["6B"],
  difficulties: ["easy", "medium", "hard"], status: "draft",
  modelledOn: "VM1: resultant forces and F = ma in vector form",
  ...neatly(pattern)
});
