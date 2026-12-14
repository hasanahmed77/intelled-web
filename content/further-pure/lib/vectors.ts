// Vectors (pattern catalogue: content/further-pure/analysis/patterns/vectors.md).
import type { QuestionContent } from "@/features/content/template";
import type { ExpressionSpec, NumberSpec } from "@/features/marking/types";
import type { Pattern } from "./logs";
import { add, div, isZero, latex, mul, neg, Q, sub, text, type Q as Rat } from "./rational";
import { surd } from "./trig-identities";

/** x·u + y·v as LaTeX (bold letters) and as marking text. */
export function comboL(x: Rat, y: Rat, u = "a", v = "b"): string {
  let out = "";
  for (const [k, s] of [
    [x, u],
    [y, v]
  ] as Array<[Rat, string]>) {
    if (isZero(k)) continue;
    const a: Rat = [Math.abs(k[0]), k[1]];
    const c = a[0] === 1 && a[1] === 1 ? "" : latex(a);
    out += `${out ? (k[0] < 0 ? " - " : " + ") : k[0] < 0 ? "-" : ""}${c}\\mathbf{${s}}`;
  }
  return out || "\\mathbf{0}";
}
export function comboT(x: Rat, y: Rat, u = "a", v = "b"): string {
  return `(${text(x)})*${u} + (${text(y)})*${v}`;
}
const vec = (x: Rat, y: Rat, u = "a", v = "b"): ExpressionSpec => ({ type: "expression", value: comboT(x, y, u, v), variables: [u, v] });
const num = (n: number): NumberSpec => ({ type: "number", value: n });
const frac = (r: Rat) => ({ type: "exact" as const, value: text(r), simplestFraction: true, decimalOk: true });
const arrow = (s: string) => `\\overrightarrow{${s}}`;
const RATIOS: Array<[number, number]> = [
  [1, 2],
  [2, 1],
  [1, 3],
  [3, 1],
  [2, 3],
  [3, 2],
  [3, 4],
  [1, 4],
  [2, 5],
  [3, 5]
];

// ---------------------------------------------------------------------------
// VE1 · Express a vector in terms of a and b
// ---------------------------------------------------------------------------

/**
 * easy:   OA = p a, OB = q b: AB (or BA)
 * medium: C on AB with AC : CB = m : n: OC
 * hard:   trapezium OACB with BC = k a: AC, then OM with AM : MC = m : n
 */
type VE1 = { p: number; q: number; m: number; n: number; k: number; back: boolean };

export const ve1: Pattern<VE1> = {
  pick(rng) {
    const [m, n] = rng.pick(RATIOS);
    return { p: rng.int(1, 5), q: rng.int(1, 5), m, n, k: rng.int(2, 4), back: rng.bool() };
  },
  accept: () => true,
  build(v, difficulty): QuestionContent {
    const P = Q(v.p);
    const Qb = Q(v.q);
    if (difficulty === "easy") {
      const [x, y] = v.back ? [P, neg(Qb)] : [neg(P), Qb];
      const name = v.back ? "BA" : "AB";
      return {
        stem: `\\(${arrow("OA")} = ${comboL(P, Q(0))}\\) and \\(${arrow("OB")} = ${comboL(Q(0), Qb)}\\).`,
        parts: [
          {
            id: "a",
            label: "",
            stem: `Find \\(${arrow(name)}\\) in terms of \\(\\mathbf{a}\\) and \\(\\mathbf{b}\\).`,
            boxes: [{ id: "v", label: `\\(${arrow(name)} =\\)`, answer: vec(x, y), commonErrors: [{ match: vec(neg(x), neg(y)), feedback: `\\(${arrow(name)} = ${arrow(`O${name[1]}`)} - ${arrow(`O${name[0]}`)}\\): end point minus start point.` }] }],
            rule: { kind: "all", marks: 1 },
            markScheme: [`B1 for \\(${comboL(x, y)}\\)`],
            explanation: `\\(${arrow(name)} = ${arrow(`${name[0]}O`)} + ${arrow(`O${name[1]}`)} = ${comboL(x, y)}\\).`
          }
        ]
      };
    }
    if (difficulty === "medium") {
      const t = Q(v.m, v.m + v.n);
      const x = mul(sub(Q(1), t), P);
      const y = mul(t, Qb);
      return {
        stem: `\\(OAB\\) is a triangle with \\(${arrow("OA")} = ${comboL(P, Q(0))}\\) and \\(${arrow("OB")} = ${comboL(Q(0), Qb)}\\). The point \\(C\\) lies on \\(AB\\) with \\(AC : CB = ${v.m} : ${v.n}\\).`,
        parts: [
          {
            id: "a",
            label: "",
            stem: `Find \\(${arrow("OC")}\\) in terms of \\(\\mathbf{a}\\) and \\(\\mathbf{b}\\), simplifying your answer.`,
            boxes: [
              { id: "ab", label: `\\(${arrow("AB")} =\\)`, answer: vec(neg(P), Qb) },
              { id: "oc", label: `\\(${arrow("OC")} =\\)`, answer: vec(x, y), commonErrors: [{ match: vec(sub(P, mul(Q(v.m, v.n), P)), mul(Q(v.m, v.n), Qb)), feedback: `\\(AC\\) is \\(\\frac{${v.m}}{${v.m + v.n}}\\) of \\(AB\\), not \\(\\frac{${v.m}}{${v.n}}\\).` }] }
            ],
            rule: { kind: "final", final: "oc", marks: 3, method: [{ box: "ab", marks: 1 }] },
            markScheme: [`B1 for \\(${arrow("AB")} = ${comboL(neg(P), Qb)}\\)`, `M1 for \\(${arrow("OA")} + \\frac{${v.m}}{${v.m + v.n}}${arrow("AB")}\\)`, `A1 for \\(${comboL(x, y)}\\)`],
            explanation: `\\(${arrow("OC")} = ${arrow("OA")} + \\frac{${v.m}}{${v.m + v.n}}${arrow("AB")} = ${comboL(P, Q(0))} + \\frac{${v.m}}{${v.m + v.n}}(${comboL(neg(P), Qb)}) = ${comboL(x, y)}\\).`
          }
        ]
      };
    }
    // hard: OA = a, OB = b, BC = k a; AC = b + (k − 1) a; OM = a + t·AC
    const k = Q(v.k);
    const acx = sub(k, Q(1));
    const t = Q(v.m, v.m + v.n);
    const x = add(Q(1), mul(t, acx));
    const y = t;
    return {
      stem: `\\(OACB\\) is a trapezium with \\(${arrow("OA")} = \\mathbf{a}\\), \\(${arrow("OB")} = \\mathbf{b}\\) and \\(${arrow("BC")} = ${v.k}\\mathbf{a}\\). The point \\(M\\) lies on \\(AC\\) with \\(AM : MC = ${v.m} : ${v.n}\\).`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: `Find \\(${arrow("AC")}\\) in terms of \\(\\mathbf{a}\\) and \\(\\mathbf{b}\\).`,
          boxes: [{ id: "ac", label: `\\(${arrow("AC")} =\\)`, answer: vec(acx, Q(1)) }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(${arrow("AO")} + ${arrow("OB")} + ${arrow("BC")}\\)`, `A1 for \\(${comboL(acx, Q(1))}\\)`],
          explanation: `\\(${arrow("AC")} = -\\mathbf{a} + \\mathbf{b} + ${v.k}\\mathbf{a} = ${comboL(acx, Q(1))}\\).`
        },
        {
          id: "b",
          label: "(b)",
          stem: `Find \\(${arrow("OM")}\\) in terms of \\(\\mathbf{a}\\) and \\(\\mathbf{b}\\), simplifying your answer.`,
          boxes: [{ id: "om", label: `\\(${arrow("OM")} =\\)`, answer: vec(x, y) }],
          rule: { kind: "all", marks: 2 },
          markScheme: [`M1 for \\(\\mathbf{a} + \\frac{${v.m}}{${v.m + v.n}}${arrow("AC")}\\) (ft their \\(${arrow("AC")}\\))`, `A1 for \\(${comboL(x, y)}\\)`],
          explanation: `\\(${arrow("OM")} = \\mathbf{a} + \\frac{${v.m}}{${v.m + v.n}}(${comboL(acx, Q(1))}) = ${comboL(x, y)}\\).`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// VE2 · Magnitudes and unit vectors (i, j components)
// ---------------------------------------------------------------------------

/**
 * easy:   |p i + q j| exactly
 * medium: the unit vector in the direction of p i + q j (|v| whole)
 * hard:   OA, OB with an unknown k; |AB| given → k (sign condition picks one root)
 */
type VE2 = { p: number; q: number; s: number; r: number; x0: number; y0: number; sign: number };
const PYTH: Array<[number, number, number]> = [
  [3, 4, 5],
  [5, 12, 13],
  [6, 8, 10],
  [8, 15, 17],
  [7, 24, 25],
  [9, 12, 15],
  [12, 16, 20]
];
const ij = (x: number, y: number) => comboL(Q(x), Q(y), "i", "j");

export const ve2: Pattern<VE2> = {
  pick(rng, difficulty) {
    if (difficulty === "medium" || difficulty === "hard") {
      const [a, b, c] = rng.pick(PYTH);
      const swap = rng.bool();
      return { p: (swap ? b : a) * (rng.bool() ? 1 : -1), q: (swap ? a : b) * (rng.bool() ? 1 : -1), s: c, r: 0, x0: rng.int(-5, 5), y0: rng.int(-5, 5), sign: rng.bool() ? 1 : -1 };
    }
    return { p: rng.int(-9, 9), q: rng.int(-9, 9), s: 0, r: 0, x0: 0, y0: 0, sign: 1 };
  },
  accept(v, difficulty) {
    if (difficulty === "easy") {
      const D = v.p * v.p + v.q * v.q;
      return v.p !== 0 && v.q !== 0 && !Number.isInteger(Math.sqrt(D));
    }
    return difficulty !== "hard" || (v.y0 + v.q !== 0 && v.x0 !== 0);
  },
  build(v, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const D = v.p * v.p + v.q * v.q;
      const sq = surd(D);
      return {
        stem: `\\(\\mathbf{v} = ${ij(v.p, v.q)}\\).`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "Find the exact value of \\(|\\mathbf{v}|\\), simplifying your answer.",
            boxes: [{ id: "mag", label: "\\(|\\mathbf{v}| =\\)", answer: { type: "exact", value: sq.m === 1 ? `${sq.k}` : `${sq.k === 1 ? "" : `${sq.k}*`}sqrt(${sq.m})`, simplestSurd: true }, commonErrors: sq.k > 1 ? [{ match: { type: "exact", value: `sqrt(${D})`, simplestSurd: true }, feedback: `Simplify the surd: \\(\\sqrt{${D}} = ${sq.l}\\).` }] : [] }],
            rule: { kind: "all", marks: 2 },
            markScheme: [`M1 for \\(\\sqrt{(${v.p})^{2} + (${v.q})^{2}}\\)`, `A1 for \\(${sq.l}\\)`],
            explanation: `\\(|\\mathbf{v}| = \\sqrt{${v.p * v.p} + ${v.q * v.q}} = \\sqrt{${D}} = ${sq.l}\\).`
          }
        ]
      };
    }
    if (difficulty === "medium") {
      const ux = Q(v.p, v.s);
      const uy = Q(v.q, v.s);
      return {
        stem: `\\(\\mathbf{v} = ${ij(v.p, v.q)}\\).`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "Find the unit vector in the direction of \\(\\mathbf{v}\\).",
            boxes: [
              { id: "mag", label: "\\(|\\mathbf{v}| =\\)", answer: num(v.s) },
              { id: "u", label: "Unit vector:", answer: vec(ux, uy, "i", "j"), commonErrors: [{ match: vec(Q(v.p), Q(v.q), "i", "j"), feedback: "Divide \\(\\mathbf{v}\\) by its magnitude." }] }
            ],
            rule: { kind: "final", final: "u", marks: 3, method: [{ box: "mag", marks: 1 }] },
            markScheme: [`M1 for \\(|\\mathbf{v}| = ${v.s}\\)`, "M1 for dividing \\(\\mathbf{v}\\) by its magnitude", `A1 for \\(${comboL(ux, uy, "i", "j")}\\)`],
            explanation: `\\(|\\mathbf{v}| = \\sqrt{${v.p * v.p} + ${v.q * v.q}} = ${v.s}\\). The unit vector is \\(\\frac{1}{${v.s}}(${ij(v.p, v.q)}) = ${comboL(ux, uy, "i", "j")}\\).`
          }
        ]
      };
    }
    // hard: A = (x0, y0); B = (k, y0 + q) with k − x0 = ±p; |AB| = s
    const k1 = v.x0 + Math.abs(v.p);
    const k2 = v.x0 - Math.abs(v.p);
    const want = v.sign > 0 ? k1 : k2;
    const other = v.sign > 0 ? k2 : k1;
    const yB = v.y0 + v.q;
    const cond = v.sign > 0 ? `k > ${v.x0}` : `k < ${v.x0}`;
    return {
      stem: `Relative to an origin \\(O\\), \\(${arrow("OA")} = ${ij(v.x0, v.y0)}\\) and \\(${arrow("OB")} = k\\mathbf{i} ${yB < 0 ? "-" : "+"} ${Math.abs(yB) === 1 ? "" : Math.abs(yB)}\\mathbf{j}\\), where \\(k\\) is a constant and \\(${cond}\\). Given that \\(|${arrow("AB")}| = ${v.s}\\),`,
      parts: [
        {
          id: "a",
          label: "",
          stem: "find the value of \\(k\\).",
          boxes: [{ id: "k", label: "\\(k =\\)", answer: num(want), commonErrors: [{ match: num(other), feedback: `That root doesn't satisfy \\(${cond}\\).` }] }],
          rule: { kind: "all", marks: 4 },
          markScheme: [`M1 for \\(${arrow("AB")} = (k ${v.x0 < 0 ? "+" : "-"} ${Math.abs(v.x0)})\\mathbf{i} ${v.q < 0 ? "-" : "+"} ${Math.abs(v.q)}\\mathbf{j}\\)`, `M1 for \\((k ${v.x0 < 0 ? "+" : "-"} ${Math.abs(v.x0)})^{2} + ${v.q * v.q} = ${v.s * v.s}\\)`, "M1 for solving", `A1 for \\(k = ${want}\\) only`],
          explanation: `\\(${arrow("AB")} = ${arrow("OB")} - ${arrow("OA")} = (k ${v.x0 < 0 ? "+" : "-"} ${Math.abs(v.x0)})\\mathbf{i} ${v.q < 0 ? "-" : "+"} ${Math.abs(v.q)}\\mathbf{j}\\). \\((k ${v.x0 < 0 ? "+" : "-"} ${Math.abs(v.x0)})^{2} = ${v.s * v.s} - ${v.q * v.q} = ${v.p * v.p}\\), so \\(k = ${k1}\\) or \\(k = ${k2}\\). As \\(${cond}\\), \\(k = ${want}\\).`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// VE3 · Parallel and collinear
// ---------------------------------------------------------------------------

/**
 * easy:   A, B, C collinear: AB, AC and k with AC = k AB
 * medium: PQRS a trapezium: PQ, SR and k with SR = k PQ (whole number)
 * hard:   R has an unknown λ; PQ ∥ SR gives λ, then k (a fraction)
 */
type VE3 = { ax: number; ay: number; dx: number; dy: number; t: number; wx: number; wy: number; kk: number };
const KS: Rat[] = [Q(2, 3), Q(3, 2), Q(1, 2), Q(5, 2), Q(3, 4), Q(4, 3)];

export const ve3: Pattern<VE3> = {
  pick(rng) {
    return { ax: rng.int(-3, 3), ay: rng.int(-3, 3), dx: rng.int(-3, 3), dy: rng.int(-3, 3), t: rng.int(2, 4), wx: rng.int(-3, 3), wy: rng.int(-3, 3), kk: rng.int(0, KS.length - 1) };
  },
  accept(v, difficulty) {
    const d = v.dx !== 0 && v.dy !== 0;
    const w = v.wx * v.dy - v.wy * v.dx !== 0; // PS not parallel to PQ
    const k = difficulty === "hard" ? KS[v.kk] : Q(v.t);
    const nonzero = (v.ax !== 0 || v.ay !== 0) && (v.ax + v.dx !== 0 || v.ay + v.dy !== 0) && (v.ax + v.wx !== 0 || v.ay + v.wy !== 0) && v.ax + v.wx + (k[0] * v.dx) / k[1] !== 0;
    if (difficulty !== "easy" && !nonzero) return false;
    if (difficulty === "hard") return d && w && v.ay + v.wy !== 0 && KS[v.kk][1] !== 1 && (v.dx * KS[v.kk][0]) % KS[v.kk][1] === 0 && (v.dy * KS[v.kk][0]) % KS[v.kk][1] === 0;
    return d && (difficulty === "easy" || w);
  },
  build(v, difficulty): QuestionContent {
    const A: [Rat, Rat] = [Q(v.ax), Q(v.ay)];
    const D: [Rat, Rat] = [Q(v.dx), Q(v.dy)];
    const pos = (p: [Rat, Rat]) => comboL(p[0], p[1]);
    if (difficulty === "easy") {
      const B: [Rat, Rat] = [add(A[0], D[0]), add(A[1], D[1])];
      const C: [Rat, Rat] = [add(A[0], mul(Q(v.t), D[0])), add(A[1], mul(Q(v.t), D[1]))];
      const AC: [Rat, Rat] = [mul(Q(v.t), D[0]), mul(Q(v.t), D[1])];
      return {
        stem: `Relative to an origin \\(O\\), the points \\(A\\), \\(B\\) and \\(C\\) have position vectors \\(${pos(A)}\\), \\(${pos(B)}\\) and \\(${pos(C)}\\).`,
        parts: [
          {
            id: "a",
            label: "",
            stem: `Find \\(${arrow("AB")}\\) and \\(${arrow("AC")}\\), and the number \\(k\\) with \\(${arrow("AC")} = k${arrow("AB")}\\). (This shows \\(A\\), \\(B\\) and \\(C\\) are collinear: the lines share the point \\(A\\).)`,
            boxes: [
              { id: "ab", label: `\\(${arrow("AB")} =\\)`, answer: vec(D[0], D[1]) },
              { id: "ac", label: `\\(${arrow("AC")} =\\)`, answer: vec(AC[0], AC[1]) },
              { id: "k", label: "\\(k =\\)", answer: num(v.t) }
            ],
            rule: { kind: "each", marks: { ab: 1, ac: 1, k: 1 } },
            markScheme: [`B1 for \\(${arrow("AB")} = ${comboL(D[0], D[1])}\\)`, `B1 for \\(${arrow("AC")} = ${comboL(AC[0], AC[1])}\\)`, `B1 for \\(k = ${v.t}\\) (with the common point \\(A\\))`],
            explanation: `\\(${arrow("AB")} = ${comboL(D[0], D[1])}\\) and \\(${arrow("AC")} = ${comboL(AC[0], AC[1])} = ${v.t}${arrow("AB")}\\). The vectors are parallel and share the point \\(A\\), so \\(A\\), \\(B\\), \\(C\\) are collinear.`
          }
        ]
      };
    }
    const k = difficulty === "medium" ? Q(v.t) : KS[v.kk];
    const P = A;
    const Qp: [Rat, Rat] = [add(P[0], D[0]), add(P[1], D[1])];
    const S: [Rat, Rat] = [add(P[0], Q(v.wx)), add(P[1], Q(v.wy))];
    const SR: [Rat, Rat] = [mul(k, D[0]), mul(k, D[1])];
    const R: [Rat, Rat] = [add(S[0], SR[0]), add(S[1], SR[1])];
    if (difficulty === "medium") {
      return {
        stem: `Relative to an origin \\(O\\), \\(P\\), \\(Q\\), \\(R\\) and \\(S\\) have position vectors \\(${pos(P)}\\), \\(${pos(Qp)}\\), \\(${pos(R)}\\) and \\(${pos(S)}\\).`,
        parts: [
          {
            id: "a",
            label: "",
            stem: `Find \\(${arrow("PQ")}\\) and \\(${arrow("SR")}\\), and the number \\(k\\) with \\(${arrow("SR")} = k${arrow("PQ")}\\). (So \\(PQRS\\) is a trapezium.)`,
            boxes: [
              { id: "pq", label: `\\(${arrow("PQ")} =\\)`, answer: vec(D[0], D[1]) },
              { id: "sr", label: `\\(${arrow("SR")} =\\)`, answer: vec(SR[0], SR[1]), commonErrors: [{ match: vec(neg(SR[0]), neg(SR[1])), feedback: `\\(${arrow("SR")} = ${arrow("OR")} - ${arrow("OS")}\\).` }] },
              { id: "k", label: "\\(k =\\)", answer: num(v.t) }
            ],
            rule: { kind: "each", marks: { pq: 1, sr: 1, k: 1 } },
            markScheme: [`B1 for \\(${comboL(D[0], D[1])}\\)`, `B1 for \\(${comboL(SR[0], SR[1])}\\)`, `B1 for \\(k = ${v.t}\\)`],
            explanation: `\\(${arrow("PQ")} = ${comboL(D[0], D[1])}\\), \\(${arrow("SR")} = ${comboL(SR[0], SR[1])} = ${v.t}${arrow("PQ")}\\): one pair of sides is parallel (and the other pair isn't), so \\(PQRS\\) is a trapezium.`
          }
        ]
      };
    }
    // hard: OR = R[0] a + λ b with λ unknown
    const lam = R[1];
    return {
      stem: `Relative to an origin \\(O\\), \\(P\\), \\(Q\\), \\(R\\) and \\(S\\) have position vectors \\(${pos(P)}\\), \\(${pos(Qp)}\\), \\(${comboL(R[0], Q(0))} + \\lambda\\mathbf{b}\\) and \\(${pos(S)}\\), where \\(\\lambda\\) is a constant. \\(SR\\) is parallel to \\(PQ\\).`,
      parts: [
        {
          id: "a",
          label: "",
          stem: `Find \\(\\lambda\\), and the number \\(k\\) with \\(${arrow("SR")} = k${arrow("PQ")}\\).`,
          boxes: [
            { id: "pq", label: `\\(${arrow("PQ")} =\\)`, answer: vec(D[0], D[1]) },
            { id: "lam", label: "\\(\\lambda =\\)", answer: frac(lam) },
            { id: "k", label: "\\(k =\\)", answer: frac(k) }
          ],
          rule: { kind: "final", final: ["lam", "k"], marks: 5, method: [{ box: "pq", marks: 1 }] },
          markScheme: [`B1 for \\(${arrow("PQ")} = ${comboL(D[0], D[1])}\\)`, `M1 for \\(${arrow("SR")} = ${comboL(SR[0], Q(0))} + (\\lambda ${S[1][0] < 0 ? "+" : "-"} ${latex([Math.abs(S[1][0]), S[1][1]])})\\mathbf{b}\\)`, "M1 for comparing coefficients of \\(\\mathbf{a}\\) to get \\(k\\)", `A1 for \\(k = ${latex(k)}\\)`, `A1 for \\(\\lambda = ${latex(lam)}\\)`],
          explanation: `\\(${arrow("SR")} = ${comboL(SR[0], Q(0))} + (\\lambda ${S[1][0] < 0 ? "+" : "-"} ${latex([Math.abs(S[1][0]), S[1][1]])})\\mathbf{b}\\) must be \\(k(${comboL(D[0], D[1])})\\). The \\(\\mathbf{a}\\) parts give \\(k = ${latex(k)}\\); then the \\(\\mathbf{b}\\) parts give \\(\\lambda = ${latex(lam)}\\).`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// VE4 · Where two lines meet; ratios and areas
// ---------------------------------------------------------------------------

/**
 * OA = a, OB = b. P on OA with OP = p·a, Q on OB with OQ = q·b.
 * easy:   MN for given points (a midpoint and a ratio point)
 * medium: X = AQ ∩ BP with P the midpoint of OA: λ, OX
 * hard:   general p and q: λ, the ratio AX : XQ, and area AXB : area OAB
 */
type VE4 = { p: Rat; q: Rat };
const FR: Rat[] = [Q(1, 2), Q(1, 3), Q(2, 3), Q(1, 4), Q(3, 4), Q(2, 5), Q(3, 5)];

export const ve4: Pattern<VE4> = {
  pick(rng, difficulty) {
    return { p: rng.pick(FR), q: rng.pick(FR) };
  },
  accept: (v, difficulty) => difficulty !== "hard" || !(v.p[0] === v.q[0] && v.p[1] === v.q[1]),
  build(v, difficulty): QuestionContent {
    const ratioL = (r: Rat) => `${r[0]} : ${r[1] - r[0]}`;
    if (difficulty === "easy") {
      // M on OA with OM : MA = p, N on OB with ON : NB = q
      const mid = v.p[0] === 1 && v.p[1] === 2;
      return {
        stem: `\\(OAB\\) is a triangle with \\(${arrow("OA")} = \\mathbf{a}\\) and \\(${arrow("OB")} = \\mathbf{b}\\). ${mid ? "\\(M\\) is the midpoint of \\(OA\\)" : `\\(M\\) lies on \\(OA\\) with \\(OM : MA = ${ratioL(v.p)}\\)`} and \\(N\\) lies on \\(OB\\) with \\(ON : NB = ${ratioL(v.q)}\\).`,
        parts: [
          {
            id: "a",
            label: "",
            stem: `Find \\(${arrow("MN")}\\) in terms of \\(\\mathbf{a}\\) and \\(\\mathbf{b}\\).`,
            boxes: [{ id: "mn", label: `\\(${arrow("MN")} =\\)`, answer: vec(neg(v.p), v.q), commonErrors: [{ match: vec(v.p, neg(v.q)), feedback: `\\(${arrow("MN")} = ${arrow("ON")} - ${arrow("OM")}\\): end point minus start point.` }] }],
            rule: { kind: "all", marks: 2 },
            markScheme: [`M1 for \\(${arrow("MO")} + ${arrow("ON")}\\)`, `A1 for \\(${comboL(neg(v.p), v.q)}\\)`],
            explanation: `\\(${arrow("MN")} = ${arrow("MO")} + ${arrow("ON")} = ${comboL(neg(v.p), v.q)}\\).`
          }
        ]
      };
    }
    // OX = (1 − λ)a + λq b = μp a + (1 − μ) b ⇒ λ = (1 − p)/(1 − pq)
    const lam = div(sub(Q(1), v.p), sub(Q(1), mul(v.p, v.q)));
    const ox: [Rat, Rat] = [sub(Q(1), lam), mul(lam, v.q)];
    const stem = `\\(OAB\\) is a triangle with \\(${arrow("OA")} = \\mathbf{a}\\) and \\(${arrow("OB")} = \\mathbf{b}\\). \\(P\\) lies on \\(OA\\) with \\(OP : PA = ${ratioL(v.p)}\\) and \\(Q\\) lies on \\(OB\\) with \\(OQ : QB = ${ratioL(v.q)}\\). The lines \\(AQ\\) and \\(BP\\) meet at \\(X\\), with \\(${arrow("AX")} = \\lambda${arrow("AQ")}\\).`;
    const parts: QuestionContent["parts"] = [
      {
        id: "a",
        label: "(a)",
        stem: `Find \\(\\lambda\\) and \\(${arrow("OX")}\\).`,
        boxes: [
          { id: "aq", label: `\\(${arrow("AQ")} =\\)`, answer: vec(Q(-1), v.q) },
          { id: "lam", label: "\\(\\lambda =\\)", answer: frac(lam) },
          { id: "ox", label: `\\(${arrow("OX")} =\\)`, answer: vec(ox[0], ox[1]) }
        ],
        rule: { kind: "final", final: ["lam", "ox"], marks: 6, method: [{ box: "aq", marks: 1 }] },
        markScheme: [`B1 for \\(${arrow("AQ")} = ${comboL(Q(-1), v.q)}\\)`, `M1 for \\(${arrow("OX")} = (1 - \\lambda)\\mathbf{a} + ${latex(v.q)}\\lambda\\mathbf{b}\\)`, `M1 for \\(${arrow("OX")} = ${latex(v.p)}\\mu\\mathbf{a} + (1 - \\mu)\\mathbf{b}\\)`, "M1 for equating coefficients and solving", `A1 for \\(\\lambda = ${latex(lam)}\\)`, `A1 for \\(${comboL(ox[0], ox[1])}\\)`],
        explanation: `Along \\(AQ\\): \\(${arrow("OX")} = \\mathbf{a} + \\lambda(${comboL(Q(-1), v.q)}) = (1 - \\lambda)\\mathbf{a} + ${latex(v.q)}\\lambda\\mathbf{b}\\). Along \\(BP\\): \\(${arrow("OX")} = \\mathbf{b} + \\mu(${latex(v.p)}\\mathbf{a} - \\mathbf{b})\\). Equating: \\(1 - \\lambda = ${latex(v.p)}\\mu\\) and \\(${latex(v.q)}\\lambda = 1 - \\mu\\), so \\(\\lambda = ${latex(lam)}\\) and \\(${arrow("OX")} = ${comboL(ox[0], ox[1])}\\).`
      }
    ];
    if (difficulty === "hard") {
      const area = mul(lam, sub(Q(1), v.q));
      const r = Q(lam[0], lam[1]);
      parts.push({
        id: "b",
        label: "(b)",
        stem: "Find the ratio \\(AX : XQ\\), and the area of triangle \\(AXB\\) as a fraction of the area of triangle \\(OAB\\).",
        boxes: [
          { id: "r1", label: "\\(AX : XQ =\\)", answer: num(r[0]) },
          { id: "r2", label: ":", answer: num(r[1] - r[0]) },
          { id: "area", label: "Fraction:", answer: frac(area) }
        ],
        rule: { kind: "each", marks: { r1: 1, r2: 1, area: 2 } },
        markScheme: [`B1 B1 for \\(${r[0]} : ${r[1] - r[0]}\\)`, `M1 for \\(\\frac{AX}{AQ} \\times \\frac{QB}{OB}\\)`, `A1 for \\(${latex(area)}\\)`],
        explanation: `\\(AX = ${latex(lam)}AQ\\), so \\(AX : XQ = ${r[0]} : ${r[1] - r[0]}\\). Triangle \\(AQB\\) is \\(\\frac{QB}{OB} = ${latex(sub(Q(1), v.q))}\\) of \\(OAB\\) (same height from \\(A\\)), and \\(AXB\\) is \\(${latex(lam)}\\) of \\(AQB\\): \\(${latex(lam)} \\times ${latex(sub(Q(1), v.q))} = ${latex(area)}\\).`
      });
    }
    return { stem, parts };
  }
};
