// SE1: two linear equations (pattern catalogue: simultaneous-equations.md; May 2025 P2R Q1,
// Nov 2024 P2 Q2, May 2026 P2R Q13(c)).
// M1 preparing to eliminate, M1 eliminating, A1 x, A1 y: marked 2 for each correct value (a correct
// value implies both method marks for it).
// Easy: one pair of coefficients already matches (add or subtract). Medium: multiply one equation.
// Hard: multiply both equations; the solutions are fractions or decimals.
import { defineTemplate } from "@/features/content/template";
import { gcd } from "../../../lib/algebra";
import { lineLatex, rat, ratL, ratNum, ratSpec, type Rat } from "../../../lib/simultaneous";

type Params = { a: number; b: number; d: number; e: number; x: number; y: number; c: number; f: number };

export default defineTemplate<Params>({
  id: "mb1-simultaneous-equations-linear",
  subject: "maths-b",
  paper: 1,
  topic: "simultaneous-equations",
  specRefs: ["3H"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "SE1: solve two linear simultaneous equations",
  pick: (rng, difficulty) => {
    const a = rng.int(1, 7);
    const b = rng.int(-6, 6);
    const d = rng.int(1, 7);
    let e = rng.int(-6, 6);
    if (difficulty === "easy") e = rng.bool() ? b : -b;
    if (difficulty === "medium") e = b * rng.pick([2, 3, -2, -3]);
    // Hard: x a multiple of 0.5 and y a multiple of 0.2 (stored as halves and fifths), so the
    // right-hand sides are decimals
    if (difficulty === "hard") return { a, b, d, e, x: rng.int(-9, 9), y: rng.int(-9, 9), c: rng.int(-12, 12), f: rng.int(1, 4) };
    return { a, b, d, e, x: rng.int(-6, 9), y: rng.int(-6, 9), c: 0, f: 0 };
  },
  accept: ({ a, b, d, e, x, y, c, f }, difficulty) => {
    if (b === 0 || e === 0 || a === d) return false;
    const det = a * e - b * d;
    if (det === 0 || gcd(gcd(a, b), 1) !== 1) return false;
    if (gcd(a, Math.abs(b)) !== 1 || gcd(d, Math.abs(e)) !== 1) return false;
    if (difficulty !== "hard") return x !== 0 && y !== 0 && x !== y;
    if (Math.abs(b) < 2 || Math.abs(e) < 2 || a === 1 || d === 1 || Math.abs(b) === Math.abs(e)) return false;
    // x = (2x + 1)/2 (a half), y = c/5 with c not a multiple of 5
    return c !== 0 && c % 5 !== 0 && x !== 0;
  },
  build: ({ a, b, d, e, x, y, c, f }, difficulty) => {
    let X: Rat;
    let Y: Rat;
    let C = c;
    let F = f;
    if (difficulty === "hard") {
      X = rat(2 * x + 1, 2);
      Y = rat(c, 5);
      const dec = (v: number) => Number(v.toFixed(1));
      C = dec(a * ratNum(X) + b * ratNum(Y));
      F = dec(d * ratNum(X) + e * ratNum(Y));
    } else {
      X = rat(x);
      Y = rat(y);
      C = a * x + b * y;
      F = d * x + e * y;
    }
    const l1 = lineLatex([a, b, C]);
    const l2 = lineLatex([d, e, F]);
    let how: string;
    if (difficulty === "easy") {
      how = e === b ? "The \\(y\\) terms are the same, so subtract the equations to eliminate \\(y\\)." : "The \\(y\\) terms have opposite signs, so add the equations to eliminate \\(y\\).";
    } else if (difficulty === "medium") {
      how = `Multiply the first equation by ${e / b} so the \\(y\\) terms match, then ${e / b > 0 ? "subtract" : "add"} to eliminate \\(y\\).`;
    } else {
      how = `Multiply the first equation by ${Math.abs(e)} and the second by ${Math.abs(b)} so the \\(y\\) terms have the same size, then add or subtract to eliminate \\(y\\).`;
    }
    const show = (r: Rat) => (difficulty === "hard" ? String(ratNum(r)) : ratL(r));
    const det = a * e - b * d;
    const xNum = Number((C * e - b * F).toFixed(1));
    return {
      stem: `Solve the simultaneous equations\n\\(${l1}\\)\n\\(${l2}\\)\nShow clear algebraic working.`,
      parts: [
        {
          id: "a",
          label: "",
          stem: "",
          boxes: [
            { id: "x", label: "\\(x =\\)", answer: ratSpec(X) },
            { id: "y", label: "\\(y =\\)", answer: ratSpec(Y) }
          ],
          rule: { kind: "each", marks: { x: 2, y: 2 } },
          markScheme: [
            "M1 for making the coefficients of \\(x\\) or \\(y\\) the same size (or making one letter the subject)",
            "M1 for eliminating one letter to get an equation in the other",
            `A1 for \\(x = ${show(X)}\\), A1 for \\(y = ${show(Y)}\\) (each correct value gets its method mark too)`
          ],
          explanation:
            `${how}\n` +
            `This gives \\(${det}x = ${xNum}\\), so \\(x = ${show(X)}\\).\n` +
            `Substitute into \\(${l1}\\) to find \\(y = ${show(Y)}\\).`
        }
      ]
    };
  }
});
