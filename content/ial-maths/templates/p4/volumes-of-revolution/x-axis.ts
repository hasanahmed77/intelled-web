// VR1: volumes of revolution about the x-axis (pattern catalogue: volumes-of-revolution.md).
// Spec: 4G Volumes of revolution.
import { defineTemplate } from "@/features/content/template";
import { Q, add, expr, fracLatex, mul, polyLatex, type Pattern } from "../../../lib/common";
import { co, konst } from "../../../lib/models";
import { lead, lnL, piL } from "../../../lib/piform";

/**
 * easy: y = a x² + b x or y = x² + c: a polynomial.
 * medium: y = a e^{kx}, y = a/(x + b)... or y = √(..)/..: one step after squaring.
 * hard: y = a + b/x, or y = a√x e^{kx} (by parts).
 */
type Params = { a: number; b: number; k: number; lo: number; w: number; kind: number };

const pattern: Pattern<Params> = {
  pick: (rng) => ({ a: rng.int(1, 6), b: rng.int(1, 6), k: rng.int(1, 3), lo: rng.int(0, 2), w: rng.int(1, 3), kind: rng.int(0, 2) }),
  accept: (v, difficulty) => (difficulty === "hard" ? v.lo + v.w <= 4 : true),
  build(v, difficulty) {
    const { a, b, k } = v;
    let lo = v.lo, hi = v.lo + v.w;
    let y: string, sq: string, sqL: string, FL: string, val: string, valL: string, extra = "", slip: string | null = null;
    if (difficulty === "easy") {
      // (a x + b)², (a x² + b)² or (a x² + b x)²
      const p = v.kind === 0 ? [a, b] : v.kind === 1 ? [a, 0, b] : [a, b, 0];
      const s = p.length === 2 ? [a * a, 2 * a * b, b * b] : v.kind === 1 ? [a * a, 0, 2 * a * b, 0, b * b] : [a * a, 2 * a * b, b * b, 0, 0];
      const F = (x: number) => s.reduce((t, c, i) => { const n = s.length - i; return add(t, Q(c * x ** n, n)); }, Q(0));
      const I = (x: number) => p.reduce((t, c, i) => { const n = p.length - i; return add(t, Q(c * x ** n, n)); }, Q(0));
      const r = add(F(hi), mul(Q(-1), F(lo))), bad = add(I(hi), mul(Q(-1), I(lo)));
      y = polyLatex(p); sq = s.map((c, i) => `${c}*x^${s.length - 1 - i}`).join(" + "); sqL = polyLatex(s);
      FL = s.map((c, i) => (c === 0 ? "" : `${lead(c, s.length - i)}x${s.length - i > 1 ? `^{${s.length - i}}` : ""}`)).filter(Boolean).join(" + ");
      val = `${r[0]}*pi/${r[1]}`; valL = piL(r); slip = `${bad[0]}*pi/${bad[1]}`;
    } else if (difficulty === "medium") {
      if (v.kind === 0) {
        // y = a e^{kx} + ... : a² e^{2kx}
        hi = Math.min(hi, lo + 2);
        y = `${co(a)}e^{${co(k)}x}`; sq = `${a * a}*e^(${2 * k}*x)`; sqL = `${co(a * a)}e^{${2 * k}x}`;
        FL = `${lead(a * a, 2 * k)}e^{${2 * k}x}`;
        const low = lo === 0 ? "1" : `e^{${2 * k * lo}}`;
        val = `${a * a}*pi*(e^${2 * k * hi} - ${lo === 0 ? "1" : `e^${2 * k * lo}`})/${2 * k}`; valL = `${piL(Q(a * a, 2 * k))}(e^{${2 * k * hi}} - ${low})`;
      } else if (v.kind === 1) {
        // y = a/√(b x + 1..): a²/(kx + b) → ln
        y = `\\frac{${a}}{\\sqrt{${co(k)}x + ${b}}}`; sq = `${a * a}/(${k}*x + ${b})`; sqL = `\\frac{${a * a}}{${co(k)}x + ${b}}`;
        FL = `${lead(a * a, k)}\\ln(${co(k)}x + ${b})`;
        const r = Q(k * hi + b, k * lo + b);
        val = `${a * a}*pi*ln(${r[0]}/${r[1]})/${k}`; valL = `${piL(Q(a * a, k))}${lnL(r)}`;
      } else {
        // y = a/(kx + b): a²/(kx+b)²
        y = `\\frac{${a}}{${co(k)}x + ${b}}`; sq = `${a * a}/(${k}*x + ${b})^2`; sqL = `\\frac{${a * a}}{(${co(k)}x + ${b})^{2}}`;
        FL = `-\\frac{${a * a}}{${k === 1 ? `x + ${b}` : `${k}(${k}x + ${b})`}}`;
        const r = Q(a * a * (hi - lo), (k * lo + b) * (k * hi + b));
        val = `${r[0]}*pi/${r[1]}`; valL = piL(r);
      }
    } else if (v.kind === 0) {
      // y = a + b/x: a² + 2ab/x + b²/x², limits from 1
      lo = 1; hi = 1 + v.w;
      y = `${a} + \\frac{${b}}{x}`; sq = `${a * a} + ${2 * a * b}/x + ${b * b}/x^2`; sqL = `${a * a} + \\frac{${2 * a * b}}{x} + \\frac{${b * b}}{x^{2}}`;
      FL = `${co(a * a)}x + ${2 * a * b}\\ln x - \\frac{${b * b}}{x}`;
      const r = Q(a * a * (hi - 1) * hi + b * b * (hi - 1), hi);
      val = `pi*(${r[0]}/${r[1]} + ${2 * a * b}*ln(${hi}))`; valL = `\\pi\\left(${fracLatex(r[0], r[1])} + ${2 * a * b}\\ln ${hi}\\right)`;
      slip = `pi*(${a * a * (hi - 1)} + ${b * b}*(1 - 1/${hi}))`;
    } else if (v.kind === 1) {
      // y = a √x e^{kx}: a² x e^{2kx}: by parts from 0
      lo = 0; hi = Math.min(v.w, 2);
      const K = 2 * k;
      y = `${co(a)}\\sqrt{x}\\,e^{${co(k)}x}`; sq = `${a * a}*x*e^(${K}*x)`; sqL = `${co(a * a)}xe^{${K}x}`;
      FL = `${co(a * a)}\\left(\\frac{x}{${K}}e^{${K}x} - \\frac{1}{${K * K}}e^{${K}x}\\right)`;
      const c = K * hi - 1;
      val = `${a * a}*pi*(${c}*e^${K * hi} + 1)/${K * K}`; valL = `${piL(Q(a * a, K * K))}(${co(c)}e^{${K * hi}} + 1)`; extra = " Use integration by parts.";
    } else {
      // y = eˣ + a: e^{2x} + 2a eˣ + a²
      lo = 0; hi = v.w;
      y = `e^{x} + ${a}`; sq = `e^(2*x) + ${2 * a}*e^x + ${a * a}`; sqL = `e^{2x} + ${2 * a}e^{x} + ${a * a}`;
      FL = `\\frac{1}{2}e^{2x} + ${2 * a}e^{x} + ${co(a * a)}x`;
      const con = Q(2 * a * a * hi - 1 - 4 * a, 2);
      val = `pi*(e^${2 * hi}/2 + ${2 * a}*e^${hi} + (${con[0]}/${con[1]}))`; valL = `\\pi\\left(\\frac{1}{2}e^{${2 * hi}} + ${2 * a}${hi === 1 ? "e" : `e^{${hi}}`} ${con[0] < 0 ? "-" : "+"} ${fracLatex(Math.abs(con[0]), con[1])}\\right)`;
      slip = `pi*(e^${2 * hi}/2 + ${a * a * hi} - 1/2)`;
    }
    return {
      stem: `The region between the curve \\(y = ${y}\\), the \\(x\\)-axis and the lines \\(x = ${lo}\\) and \\(x = ${hi}\\) is rotated through \\(2\\pi\\) radians about the \\(x\\)-axis.`,
      parts: [{
        id: "a", label: "", stem: `Find the exact volume of the solid formed.${extra}`,
        boxes: [
          { id: "s", label: "\\(y^{2}\\), expanded if you need to:", answer: expr(sq) },
          { id: "v", label: "Volume:", answer: konst(val), commonErrors: [{ match: konst(`(${val})/pi`), feedback: "Don't forget the \\(\\pi\\): the volume is \\(\\pi\\int y^{2}\\,dx\\)." }, ...(slip ? [{ match: konst(slip), feedback: difficulty === "easy" ? "Square \\(y\\) before you integrate: the volume is \\(\\pi\\int y^{2}\\,dx\\)." : "Don't forget the middle term when you square the bracket." }] : [])] }
        ],
        rule: { kind: "final", final: "v", marks: difficulty === "hard" ? 6 : 4, method: [{ box: "s", marks: 1 }] },
        markScheme: [`M1 (1 mark) for \\(\\pi\\int y^{2}\\,dx\\) with \\(y^{2} = ${sqL}\\)`, `M1 A1 (on the paper) for \\(${FL}\\)`, `${difficulty === "hard" ? "M1 A1 A1 (6" : "A1 (4"} in all) for \\(${valL}\\)`],
        explanation: `The volume is \\(\\pi\\int_{${lo}}^{${hi}} y^{2}\\,dx = \\pi\\int_{${lo}}^{${hi}} ${sqL.includes(" + ") ? `\\left(${sqL}\\right)` : sqL}\\,dx = \\pi\\left[${FL}\\right]_{${lo}}^{${hi}} = ${valL}\\).`
      }]
    };
  }
};

export default defineTemplate<Params>({
  id: "im4-volumes-x-axis",
  subject: "ial-maths", paper: 4, topic: "volumes-of-revolution", specRefs: ["4G"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "VR1: volume about the x-axis",
  ...pattern
});
