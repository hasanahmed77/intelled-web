// RT1: prove an identity with sec, cosec and cot, as the scheme's steps (pattern catalogue: reciprocal-and-inverse-trigonometry.md).
// Free-form proofs need M-20, so each credited step has its own box in s = sin and c = cos, then the last step is a choice.
// Spec: 3E Secant, cosecant and cotangent.
import { defineTemplate } from "@/features/content/template";
import { expr, type Pattern } from "../../../lib/common";

/** which: the identity within the level. k: a multiplier on both sides. n: the angle nx. */
type Params = { which: number; k: number; n: number };

type Step = { label: string; value: string; latex: string; vars: string[] };
type Identity = { lhs: string; rhs: string; steps: [Step, Step]; last: string; wrong: [string, string]; how: string };

/** Option ids reach the browser, so they are just the option's own words. */
const slug = (text: string) => `o-${text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")}`;

const pattern: Pattern<Params> = {
  pick: (rng) => ({ which: rng.int(0, 3), k: rng.int(1, 5), n: rng.int(1, 4) }),
  build(v, difficulty) {
    const A = v.n === 1 ? "x" : `${v.n}x`;
    const { k } = v;
    const K = k === 1 ? "" : `${k}`;
    const sin = `\\sin ${A}`, cos = `\\cos ${A}`, sec = `\\sec ${A}`, csc = `\\operatorname{cosec} ${A}`, tan = `\\tan ${A}`, cot = `\\cot ${A}`;
    const step = (label: string, value: string, latex: string, vars: string[]): Step => ({ label, value, latex, vars });
    const EASY: Identity[] = [
      { lhs: `${K}${csc} - ${K}${sin}`, rhs: `${K}${cos}\\,${cot}`, steps: [step("Numerator over \\(s\\), in terms of \\(s\\):", `${k} - ${k}*s^2`, `${k} - ${K}s^{2}`, ["s"]), step("The same numerator, in terms of \\(c\\):", `${k}*c^2`, `${K}c^{2}`, ["c"])], last: `\\(\\frac{${K}c^{2}}{s} = ${K}c \\times \\frac{c}{s}\\)`, wrong: [`\\(\\frac{${K}c^{2}}{s} = ${K}s \\times \\frac{c}{s}\\)`, `\\(\\frac{${K}c^{2}}{s} = ${K}c \\times \\frac{s}{c}\\)`], how: "\\(1 - s^{2} = c^{2}\\)" },
      { lhs: `${K}${sec} - ${K}${cos}`, rhs: `${K}${sin}\\,${tan}`, steps: [step("Numerator over \\(c\\), in terms of \\(c\\):", `${k} - ${k}*c^2`, `${k} - ${K}c^{2}`, ["c"]), step("The same numerator, in terms of \\(s\\):", `${k}*s^2`, `${K}s^{2}`, ["s"])], last: `\\(\\frac{${K}s^{2}}{c} = ${K}s \\times \\frac{s}{c}\\)`, wrong: [`\\(\\frac{${K}s^{2}}{c} = ${K}c \\times \\frac{s}{c}\\)`, `\\(\\frac{${K}s^{2}}{c} = ${K}s \\times \\frac{c}{s}\\)`], how: "\\(1 - c^{2} = s^{2}\\)" },
      { lhs: `${K}${tan} + ${K}${cot}`, rhs: `${K}${sec}\\,${csc}`, steps: [step("Numerator over \\(sc\\), in terms of \\(s\\) and \\(c\\), before using any identity:", `${k}*s^2 + ${k}*c^2`, `${K}s^{2} + ${K}c^{2}`, ["s", "c"]), step("The same numerator, as a number:", `${k}`, `${k}`, [])], last: `\\(\\frac{${k}}{sc} = ${K === "" ? "" : `${K} \\times `}\\frac{1}{c} \\times \\frac{1}{s}\\)`, wrong: [`\\(\\frac{${k}}{sc} = \\frac{${k}}{s} + \\frac{${k}}{c}\\)`, `\\(\\frac{${k}}{sc} = ${K}s \\times c\\)`], how: "\\(s^{2} + c^{2} = 1\\)" },
      { lhs: `${K}${cot}\\,${sec}`, rhs: `${K}${csc}`, steps: [step("Numerator of the left-hand side over \\(sc\\), in terms of \\(c\\):", `${k}*c`, `${K}c`, ["c"]), step("Left-hand side with \\(c\\) cancelled, in terms of \\(s\\):", `${k}/s`, `\\frac{${k}}{s}`, ["s"])], last: `\\(\\frac{${k}}{s} = ${K}${csc}\\)`, wrong: [`\\(\\frac{${k}}{s} = ${K}${sec}\\)`, `\\(\\frac{${k}}{s} = ${K}${sin}\\)`], how: "cancelling \\(c\\)" }
    ];
    const pair = (t: "s" | "c", u: "s" | "c", minus: boolean): Identity => {
      const T = t === "s" ? sin : cos;
      const twoK = 2 * k;
      const num = minus ? `${twoK}*${t}` : `${twoK}`;
      const numL = minus ? `${twoK}${t}` : `${twoK}`;
      const right = minus ? (t === "s" ? `${twoK}${tan}\\,${sec}` : `${twoK}${cot}\\,${csc}`) : t === "s" ? `${twoK}\\sec^{2} ${A}` : `${twoK}\\operatorname{cosec}^{2} ${A}`;
      return {
        lhs: `\\frac{${k}}{1 - ${T}} ${minus ? "-" : "+"} \\frac{${k}}{1 + ${T}}`, rhs: right,
        steps: [step(`Numerator over \\((1 - ${t})(1 + ${t})\\), simplified:`, num, numL, minus ? [t] : []), step(`The denominator \\((1 - ${t})(1 + ${t})\\), in terms of \\(${u}\\):`, `${u}^2`, `${u}^{2}`, [u])],
        last: minus ? `\\(\\frac{${numL}}{${u}^{2}} = ${twoK} \\times \\frac{${t}}{${u}} \\times \\frac{1}{${u}}\\)` : `\\(\\frac{${numL}}{${u}^{2}} = ${twoK} \\times \\left(\\frac{1}{${u}}\\right)^{2}\\)`,
        wrong: minus ? [`\\(\\frac{${numL}}{${u}^{2}} = ${twoK} \\times \\frac{${u}}{${t}} \\times \\frac{1}{${u}}\\)`, `\\(\\frac{${numL}}{${u}^{2}} = ${twoK} \\times \\frac{${t}}{${u}} \\times ${u}\\)`] : [`\\(\\frac{${numL}}{${u}^{2}} = ${twoK} \\times \\left(\\frac{1}{${t}}\\right)^{2}\\)`, `\\(\\frac{${numL}}{${u}^{2}} = \\left(\\frac{1}{${twoK}${u}}\\right)^{2}\\)`],
        how: `\\((1 - ${t})(1 + ${t}) = 1 - ${t}^{2} = ${u}^{2}\\)`
      };
    };
    const MEDIUM = [pair("s", "c", false), pair("c", "s", false), pair("s", "c", true), pair("c", "s", true)];
    const square = (t: "s" | "c", u: "s" | "c"): Identity => {
      const T = t === "s" ? sin : cos;
      return {
        lhs: t === "s" ? `${K}(${sec} - ${tan})^{2}` : `${K}(${csc} - ${cot})^{2}`, rhs: `\\frac{${k === 1 ? `1 - ${T}` : `${k}(1 - ${T})`}}{1 + ${T}}`,
        steps: [step(`Numerator over \\(${u}^{2}\\), in terms of \\(${t}\\):`, `${k}*(1 - ${t})^2`, `${K}(1 - ${t})^{2}`, [t]), step(`The denominator \\(${u}^{2}\\), factorised in terms of \\(${t}\\):`, `(1 - ${t})*(1 + ${t})`, `(1 - ${t})(1 + ${t})`, [t])],
        last: `Cancel one factor \\((1 - ${t})\\) from the top and bottom`, wrong: [`Cancel \\((1 - ${t})^{2}\\) from the top and bottom`, `Cancel \\((1 + ${t})\\) from the top and bottom`], how: `\\(${u}^{2} = 1 - ${t}^{2}\\)`
      };
    };
    const quot = (t: "s" | "c", u: "s" | "c"): Identity => {
      const T = t === "s" ? sin : cos, U = t === "s" ? cos : sin;
      return {
        lhs: `\\frac{${K}${U}}{1 - ${T}} - ${K}${t === "s" ? tan : cot}`, rhs: `${K}${t === "s" ? sec : csc}`,
        steps: [step(`Numerator over \\(${u}(1 - ${t})\\), in terms of \\(s\\) and \\(c\\), before using any identity:`, `${k}*${u}^2 - ${k}*${t}*(1 - ${t})`, `${K}${u}^{2} - ${K}${t}(1 - ${t})`, ["s", "c"]), step(`The same numerator, in terms of \\(${t}\\) only, simplified:`, `${k} - ${k}*${t}`, k === 1 ? `1 - ${t}` : `${k}(1 - ${t})`, [t])],
        last: `Cancel \\((1 - ${t})\\), which leaves \\(\\frac{${k}}{${u}}\\)`, wrong: [`Cancel \\((1 - ${t})\\), which leaves \\(\\frac{${k}}{${t}}\\)`, `Cancel \\(${u}\\), which leaves \\(\\frac{${k}}{1 - ${t}}\\)`], how: `\\(${u}^{2} = 1 - ${t}^{2}\\)`
      };
    };
    const HARD = [square("s", "c"), square("c", "s"), quot("s", "c"), quot("c", "s")];
    const id = (difficulty === "easy" ? EASY : difficulty === "medium" ? MEDIUM : HARD)[v.which];
    return {
      stem: `Prove the identity \\(${id.lhs} \\equiv ${id.rhs}\\). Work from the left-hand side, writing \\(s = ${sin}\\) and \\(c = ${cos}\\).`,
      parts: [
        {
          id: "a", label: "(a)", stem: "Complete these steps.",
          boxes: id.steps.map((st, i) => ({ id: `s${i + 1}`, label: st.label, answer: expr(st.value, st.vars) })),
          rule: { kind: "each", marks: { s1: 1, s2: 1 } },
          markScheme: id.steps.map((st, i) => `${i ? "A1" : "M1"} (1 mark) for \\(${st.latex}\\)`),
          explanation: `Write everything in terms of \\(s\\) and \\(c\\). The first step gives \\(${id.steps[0].latex}\\). Then, using ${id.how}, the second gives \\(${id.steps[1].latex}\\).`
        },
        {
          id: "b", label: "(b)", stem: "Which last step reaches the right-hand side?",
          boxes: [{ id: "c", label: "", answer: { type: "choice", options: [id.last, ...id.wrong].map((text) => ({ id: slug(text), text })), answer: slug(id.last) } }],
          rule: { kind: "all", marks: 1 },
          markScheme: ["A1 (1 mark) for the step that completes the proof"],
          explanation: `${id.last.startsWith("Cancel") ? `${id.last}.` : `${id.last}.`} This is \\(${id.rhs}\\), the right-hand side.`
        }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "im3-reciprocal-trig-identities",
  subject: "ial-maths", paper: 3, topic: "reciprocal-and-inverse-trigonometry", specRefs: ["3E"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "RT1: prove an identity (as marked steps until M-20)",
  ...pattern
});
