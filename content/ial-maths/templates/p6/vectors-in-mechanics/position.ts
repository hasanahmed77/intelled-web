// VM2: position vectors with constant velocity (pattern catalogue: vectors-in-mechanics.md).
// Spec: 6B Vectors in mechanics.
import { defineTemplate } from "@/features/content/template";
import { dp, expr, nonZero, type Pattern } from "../../../lib/common";
import { about, deg, HOW_IJ, ij, ijSpec, mag, neatTo, plain, s3, type V2 } from "../../../lib/mech";
import { neatly } from "../../../lib/neat";
import { tidy } from "../../../lib/stats";

/**
 * easy: position after t hours, then the distance from O.
 * medium: velocity from two positions, the speed and the bearing.
 * hard: the vector between two ships, when one is due north or east of the other, and how far apart.
 */
type Params = { r: V2; v: V2; w: V2; t: number; north: boolean; far: number; ctx: number };
const MOVERS = [["ship", "harbour"], ["yacht", "lighthouse"], ["drone", "control tower"], ["fishing boat", "port"], ["hovercraft", "marina"]];
const poly = (a: number, b: number) => `${a} ${b < 0 ? "-" : "+"} ${Math.abs(b)}t`;

const pattern: Pattern<Params> = {
  pick: (rng) => ({ r: [nonZero(rng, 1, 12), nonZero(rng, 1, 12)], v: [nonZero(rng, 1, 12), nonZero(rng, 1, 12)], w: [nonZero(rng, 1, 12), nonZero(rng, 1, 12)], t: rng.int(2, 5), north: rng.bool(), far: nonZero(rng, 2, 15), ctx: rng.int(0, 4) }),
  accept({ v, w, r, t, north, far }, difficulty) {
    if (difficulty === "easy") return r[0] + v[0] * t !== 0 && r[1] + v[1] * t !== 0;
    if (difficulty === "medium") { const b = deg(Math.atan2(v[0], v[1])); return Math.abs(v[0]) !== Math.abs(v[1]) && Math.abs((Math.abs(b) % 1) - 0.5) > 0.1; }
    const i = north ? 0 : 1, rel: V2 = [w[0] - v[0], w[1] - v[1]];
    return rel[i] !== 0 && rel[1 - i] !== 0 && neatTo(rel[i] * t, 0) && Math.abs(rel[0]) <= 12 && far - rel[1 - i] * t !== 0;
  },
  build({ r, v, w, t, north, far, ctx }, difficulty) {
    const [who, where] = MOVERS[ctx], axes = "\\(\\mathbf{i}\\) and \\(\\mathbf{j}\\) are unit vectors due east and due north.", at = (a: V2, b: V2, k: number): V2 => [a[0] + b[0] * k, a[1] + b[1] * k];
    if (difficulty === "easy") {
      const P = at(r, v, t);
      return {
        stem: `${axes} At noon a ${who} is at the point with position vector \\((${ij(r)})\\) km, relative to a ${where} at \\(O\\). It moves with constant velocity \\((${ij(v)})\\) km h\\(^{-1}\\).`,
        parts: [
          { id: "a", label: "(a)", stem: `Find its position vector ${t} hours after noon. ${HOW_IJ}`, boxes: [{ id: "p", label: "Position (km):", answer: ijSpec(P) }], rule: { kind: "all", marks: 2 }, markScheme: [`M1 (on the paper) for \\((${ij(r)}) + ${t}(${ij(v)})\\)`, `A1 (2 marks) for \\(${ij(P)}\\)`], explanation: `\\(\\mathbf{r} = \\mathbf{r}_{0} + \\mathbf{v}t = (${ij(r)}) + ${t}(${ij(v)}) = ${ij(P)}\\).` },
          { id: "b", label: "(b)", stem: `Find its distance from the ${where} at that time, to 3 significant figures.`, boxes: [{ id: "d", label: "Distance (km):", answer: about(mag(P)) }], rule: { kind: "all", marks: 2 }, markScheme: [`M1 (on the paper) for \\(\\sqrt{${Math.abs(P[0])}^{2} + ${Math.abs(P[1])}^{2}}\\)`, `A1 (2 marks) for \\(${s3(mag(P))}\\)`], explanation: `The distance from \\(O\\) is \\(\\sqrt{${Math.abs(P[0])}^{2} + ${Math.abs(P[1])}^{2}} = ${s3(mag(P))}\\) km.` }
        ]
      };
    }
    if (difficulty === "medium") {
      const P = at(r, v, t), b = (deg(Math.atan2(v[0], v[1])) + 360) % 360, acute = deg(Math.atan(Math.abs(v[0] / v[1])));
      const wrong = (deg(Math.atan2(v[1], v[0])) + 360) % 360;
      const how = v[0] > 0 ? (v[1] > 0 ? `${acute.toFixed(1)}` : `180 - ${acute.toFixed(1)}`) : v[1] > 0 ? `360 - ${acute.toFixed(1)}` : `180 + ${acute.toFixed(1)}`;
      return {
        stem: `${axes} A ${who} moves with constant velocity. At 9 am its position vector is \\((${ij(r)})\\) km, and at ${9 + t} ${9 + t < 12 ? "am" : 9 + t === 12 ? "noon" : ""} it is \\((${ij(P)})\\) km.`.replace(/(\d+) {2}it/, (_, h: string) => `${Number(h) - 12} pm it`).replace("12 noon", "noon"),
        parts: [
          { id: "a", label: "(a)", stem: `Find its velocity, in km h\\(^{-1}\\). ${HOW_IJ}`, boxes: [{ id: "v", label: "Velocity:", answer: ijSpec(v) }], rule: { kind: "all", marks: 2 }, markScheme: [`M1 (on the paper) for the change in position divided by \\(${t}\\)`, `A1 (2 marks) for \\(${ij(v)}\\)`], explanation: `The position changes by \\(${ij([P[0] - r[0], P[1] - r[1]])}\\) in ${t} hours, so the velocity is \\(${ij(v)}\\).` },
          { id: "b", label: "(b)", stem: "Find its speed, to 3 significant figures, and the bearing on which it is moving, to the nearest degree.", boxes: [{ id: "s", label: "Speed (km h\\(^{-1}\\)):", answer: about(mag(v)) }, { id: "b", label: "Bearing (degrees):", answer: dp(b, 0), commonErrors: Math.abs(wrong - b) > 2 ? [{ match: dp(wrong, 0), feedback: "A bearing is measured clockwise from north, not from east." }] : [] }], rule: { kind: "each", marks: { s: 2, b: 2 } }, markScheme: [`M1 A1 (2 marks) for \\(${s3(mag(v))}\\)`, `M1 A1 (2 marks) for \\(${how.includes("-") || how.includes("+") ? `${how} = ` : ""}${b.toFixed(0).padStart(3, "0")}°\\)`], explanation: `The speed is \\(\\sqrt{${Math.abs(v[0])}^{2} + ${Math.abs(v[1])}^{2}} = ${s3(mag(v))}\\). The angle with the north–south line is \\(\\tan^{-1}\\frac{${Math.abs(v[0])}}{${Math.abs(v[1])}} = ${acute.toFixed(1)}°\\), and it moves ${v[1] > 0 ? "north" : "south"} and ${v[0] > 0 ? "east" : "west"}. Measured clockwise from north, the bearing is \\(${b.toFixed(0).padStart(3, "0")}°\\).` }
        ]
      };
    }
    // hard: relative position B - A = rel0 + rel t, zero component at t
    const i = north ? 0 : 1, rel: V2 = [w[0] - v[0], w[1] - v[1]], rel0: V2 = [0, 0];
    rel0[i] = -rel[i] * t; rel0[1 - i] = far - rel[1 - i] * t;
    const s: V2 = [r[0] + rel0[0], r[1] + rel0[1]], dir = north ? (far > 0 ? "north" : "south") : far > 0 ? "east" : "west";
    return {
      stem: `${axes} At noon, ship \\(A\\) is at the point with position vector \\((${ij(r)})\\) km and ship \\(B\\) is at \\((${ij(s)})\\) km. Their constant velocities are \\((${ij(v)})\\) km h\\(^{-1}\\) for \\(A\\) and \\((${ij(w)})\\) km h\\(^{-1}\\) for \\(B\\).`,
      parts: [
        { id: "a", label: "(a)", stem: "At \\(t\\) hours after noon, \\(\\overrightarrow{AB} = (x\\mathbf{i} + y\\mathbf{j})\\) km. Find \\(x\\) and \\(y\\) in terms of \\(t\\).", boxes: [{ id: "x", label: "\\(x =\\)", answer: expr(`${rel0[0]} + (${rel[0]})*t`, ["t"]) }, { id: "y", label: "\\(y =\\)", answer: expr(`${rel0[1]} + (${rel[1]})*t`, ["t"]) }], rule: { kind: "each", marks: { x: 2, y: 1 } as Record<string, number> }, markScheme: [`M1 A1 (2 marks) for \\(x = ${poly(rel0[0], rel[0])}\\)`, `A1 (1 mark) for \\(y = ${poly(rel0[1], rel[1])}\\)`], explanation: `Find both position vectors at time \\(t\\) and subtract \\(A\\) from \\(B\\). \\(x = (${s[0]} ${w[0] < 0 ? "-" : "+"} ${Math.abs(w[0])}t) - (${r[0]} ${v[0] < 0 ? "-" : "+"} ${Math.abs(v[0])}t) = ${poly(rel0[0], rel[0])}\\), and in the same way \\(y = ${poly(rel0[1], rel[1])}\\).` },
        { id: "b", label: "(b)", stem: `Find the value of \\(t\\) when \\(B\\) is due ${dir} of \\(A\\), and the distance between the ships at that time.`, boxes: [{ id: "t", label: "\\(t =\\)", answer: plain(t) }, { id: "d", label: "Distance (km):", answer: plain(Math.abs(far)) }], rule: { kind: "each", marks: { t: 2, d: 2 } as Record<string, number> }, markScheme: [`M1 A1 (2 marks) for \\(${north ? "x" : "y"} = 0\\), giving \\(t = ${t}\\)`, `M1 A1 (2 marks) for \\(|${north ? "y" : "x"}| = ${Math.abs(far)}\\)`], explanation: `\\(B\\) is due ${dir} of \\(A\\) when \\(${north ? "x" : "y"} = 0\\): \\(${poly(rel0[i], rel[i])} = 0\\), so \\(t = ${t}\\). Then \\(${north ? "y" : "x"} = ${tidy(far)}\\), so they are ${Math.abs(far)} km apart.` }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im1-vectors-position",
  subject: "ial-maths", paper: 6, topic: "vectors-in-mechanics", specRefs: ["6B"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "VM2: position vectors with constant velocity",
  ...neatly(pattern)
});
