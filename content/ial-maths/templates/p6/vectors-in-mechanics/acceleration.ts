// VM3: constant acceleration with vectors (pattern catalogue: vectors-in-mechanics.md).
// Spec: 6B Vectors in mechanics.
import { defineTemplate } from "@/features/content/template";
import { expr, gcd, nonZero, type Pattern } from "../../../lib/common";
import { about, HOW_IJ, ij, ijSpec, mag, plain, s3, type V2 } from "../../../lib/mech";
import { neatly } from "../../../lib/neat";

/**
 * easy: acceleration from two velocities, then the size of the force.
 * medium: the velocity at t = 0 and the speed at a later time.
 * hard: v in terms of t, when it is parallel to a vector, and the speed then.
 */
type Params = { u: V2; a: V2; t: number; t2: number; m: number; d: V2; s: number };
const poly = (a: number, b: number) => `${a} ${b < 0 ? "-" : "+"} ${Math.abs(b)}t`;

const pattern: Pattern<Params> = {
  pick: (rng) => ({ u: [nonZero(rng, 1, 12), nonZero(rng, 1, 12)], a: [nonZero(rng, 1, 6), nonZero(rng, 1, 6)], t: rng.int(2, 6), t2: rng.int(1, 4), m: rng.pick([0.5, 2, 3, 4, 5]), d: [nonZero(rng, 1, 4), nonZero(rng, 1, 4)], s: rng.int(1, 5) }),
  accept({ u, a, t, d, s }, difficulty) {
    if (difficulty !== "hard") return u[0] + a[0] * t !== 0 && u[1] + a[1] * t !== 0;
    const v0: V2 = [s * d[0] - a[0] * t, s * d[1] - a[1] * t];
    return gcd(d[0], d[1]) === 1 && v0[0] !== 0 && v0[1] !== 0 && a[0] * d[1] !== a[1] * d[0] && v0.every((x) => Math.abs(x) <= 20);
  },
  build({ u, a, t, t2, m, d, s }, difficulty) {
    const v: V2 = [u[0] + a[0] * t, u[1] + a[1] * t];
    if (difficulty === "easy") {
      return {
        stem: `A particle of mass ${m} kg moves with constant acceleration. Its velocity changes from \\((${ij(u)})\\) m s\\(^{-1}\\) to \\((${ij(v)})\\) m s\\(^{-1}\\) in ${t} seconds.`,
        parts: [
          { id: "a", label: "(a)", stem: `Find the acceleration, in m s\\(^{-2}\\). ${HOW_IJ}`, boxes: [{ id: "a", label: "Acceleration:", answer: ijSpec(a) }], rule: { kind: "all", marks: 2 }, markScheme: [`M1 (on the paper) for \\(\\frac{(${ij(v)}) - (${ij(u)})}{${t}}\\)`, `A1 (2 marks) for \\(${ij(a)}\\)`], explanation: `\\(\\mathbf{a} = \\frac{\\mathbf{v} - \\mathbf{u}}{t} = \\frac{${ij([v[0] - u[0], v[1] - u[1]])}}{${t}} = ${ij(a)}\\).` },
          { id: "b", label: "(b)", stem: "Find the magnitude of the force acting on the particle, to 3 significant figures.", boxes: [{ id: "f", label: "Force (N):", answer: about(m * mag(a)) }], rule: { kind: "all", marks: 3 }, markScheme: [`M1 (on the paper) for \\(\\mathbf{F} = ${m}(${ij(a)})\\)`, `M1 A1 (3 marks) for the magnitude, \\(${s3(m * mag(a))}\\)`], explanation: `\\(|\\mathbf{a}| = \\sqrt{${Math.abs(a[0])}^{2} + ${Math.abs(a[1])}^{2}}\\), so \\(F = ma = ${m}\\sqrt{${a[0] ** 2 + a[1] ** 2}} = ${s3(m * mag(a))}\\) N.` }
        ]
      };
    }
    if (difficulty === "medium") {
      const T = t + t2, w: V2 = [u[0] + a[0] * T, u[1] + a[1] * T];
      return {
        stem: `A particle moves with constant acceleration \\((${ij(a)})\\) m s\\(^{-2}\\). At time \\(t = ${t}\\) seconds its velocity is \\((${ij(v)})\\) m s\\(^{-1}\\).`,
        parts: [
          { id: "a", label: "(a)", stem: `Find its velocity when \\(t = 0\\), in m s\\(^{-1}\\). ${HOW_IJ}`, boxes: [{ id: "u", label: "Velocity:", answer: ijSpec(u), commonErrors: [{ match: ijSpec([v[0] + a[0] * t, v[1] + a[1] * t]), feedback: "You went forwards in time. \\(\\mathbf{u} = \\mathbf{v} - \\mathbf{a}t\\)." }] }], rule: { kind: "all", marks: 2 }, markScheme: [`M1 (on the paper) for \\((${ij(v)}) - ${t}(${ij(a)})\\)`, `A1 (2 marks) for \\(${ij(u)}\\)`], explanation: `\\(\\mathbf{u} = \\mathbf{v} - \\mathbf{a}t = (${ij(v)}) - ${t}(${ij(a)}) = ${ij(u)}\\).` },
          { id: "b", label: "(b)", stem: `Find its speed when \\(t = ${T}\\), to 3 significant figures.`, boxes: [{ id: "s", label: "Speed (m s\\(^{-1}\\)):", answer: about(mag(w)) }], rule: { kind: "all", marks: 3 }, markScheme: [`M1 (on the paper) for the velocity \\(\\mathbf{u} + ${T}\\mathbf{a}\\)`, `M1 A1 (3 marks) for its magnitude, \\(${s3(mag(w))}\\)`], explanation: `The velocity has \\(\\mathbf{i}\\) part \\(${w[0]}\\) and \\(\\mathbf{j}\\) part \\(${w[1]}\\). The speed is \\(\\sqrt{${Math.abs(w[0])}^{2} + ${Math.abs(w[1])}^{2}} = ${s3(mag(w))}\\).` }
        ]
      };
    }
    const v0: V2 = [s * d[0] - a[0] * t, s * d[1] - a[1] * t], V: V2 = [s * d[0], s * d[1]];
    return {
      stem: `At time \\(t = 0\\) a particle has velocity \\((${ij(v0)})\\) m s\\(^{-1}\\). It moves with constant acceleration \\((${ij(a)})\\) m s\\(^{-2}\\).`,
      parts: [
        { id: "a", label: "(a)", stem: "At time \\(t\\) seconds its velocity is \\((x\\mathbf{i} + y\\mathbf{j})\\) m s\\(^{-1}\\). Find \\(x\\) and \\(y\\) in terms of \\(t\\).", boxes: [{ id: "x", label: "\\(x =\\)", answer: expr(`${v0[0]} + (${a[0]})*t`, ["t"]) }, { id: "y", label: "\\(y =\\)", answer: expr(`${v0[1]} + (${a[1]})*t`, ["t"]) }], rule: { kind: "each", marks: { x: 1, y: 1 } }, markScheme: [`B1 (1 mark) for \\(x = ${poly(v0[0], a[0])}\\)`, `B1 (1 mark) for \\(y = ${poly(v0[1], a[1])}\\)`], explanation: `\\(\\mathbf{v} = \\mathbf{u} + \\mathbf{a}t\\) in each direction: \\(x = ${poly(v0[0], a[0])}\\) and \\(y = ${poly(v0[1], a[1])}\\).` },
        { id: "b", label: "(b)", stem: `Find the value of \\(t\\) when the particle is moving in the direction of \\(${ij(d)}\\).`, boxes: [{ id: "t", label: "\\(t =\\)", answer: plain(t) }], rule: { kind: "all", marks: 3 }, markScheme: [`M1 (on the paper) for \\(\\frac{y}{x} = \\frac{${d[1]}}{${d[0]}}\\)`, `M1 A1 (3 marks) for solving to get \\(t = ${t}\\)`], explanation: `The parts of the velocity must be in the ratio \\(${d[0]} : ${d[1]}\\), so \\(${d[0]}(${poly(v0[1], a[1])}) = ${d[1]}(${poly(v0[0], a[0])})\\). The solution is \\(t = ${t}\\). Don't set the parts equal to \\(${d[0]}\\) and \\(${d[1]}\\): only the direction is given.` },
        { id: "c", label: "(c)", stem: "Find the speed at that time, to 3 significant figures.", boxes: [{ id: "s", label: "Speed (m s\\(^{-1}\\)):", answer: about(mag(V)) }], rule: { kind: "all", marks: 2 }, markScheme: [`M1 (on the paper) for \\(${ij(V)}\\)`, `A1 (2 marks) for \\(${s3(mag(V))}\\)`], explanation: `At \\(t = ${t}\\) the velocity is \\(${ij(V)}\\), so the speed is \\(\\sqrt{${Math.abs(V[0])}^{2} + ${Math.abs(V[1])}^{2}} = ${s3(mag(V))}\\).` }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im1-vectors-acceleration",
  subject: "ial-maths", paper: 6, topic: "vectors-in-mechanics", specRefs: ["6B"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "VM3: constant acceleration vectors",
  ...neatly(pattern)
});
