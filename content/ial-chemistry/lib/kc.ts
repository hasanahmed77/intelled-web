// Equilibrium constants Kc and Kp (pattern catalogue: content/ial-chemistry/analysis/patterns/equilibrium-constants.md).
// Spec 4E, Unit 4. Typed Kc/Kp expressions wait for M-23; until then they are chosen (Section A style).
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import type { NumberSpec, UnitSpec } from "@/features/marking/types";
import { calc, fmt, perr, pickOne, plain, type Pattern, sgf } from "./common";

const sf3 = (v: number): NumberSpec => ({ ...plain(v), accuracy: { kind: "range", min: v * 0.99, max: v * 1.01 } });
const unit = (accept: string[]): UnitSpec => ({ type: "unit", accept, prefixes: false });
const tex = (v: number, sf = 3) => {
  const e = Math.floor(Math.log10(Math.abs(v)));
  return e >= -2 && e <= 3 ? (v.toPrecision(sf).includes("e") ? fmt(v, sf) : v.toPrecision(sf)) : `${(v / 10 ** e).toFixed(sf - 1)} \\(\\times 10^{${e}}\\)`;
};

/** A choice whose option ids come from a hash of each option's text (symbols such as [ ] ( ) + would vanish from a slug). */
function hid(t: string): string {
  let h = 5381;
  for (const ch of t) h = ((h * 33) ^ ch.codePointAt(0)!) >>> 0;
  return `k${h.toString(36)}`;
}
function pickExpr(id: string, label: string, stem: string, right: string, wrong: Array<[string, string]>, explanation: string): QuestionPart {
  return { id, label, stem, boxes: [{ id: "c", label: "Answer:", answer: { type: "choice", answer: hid(right), options: [{ id: hid(right), text: right }, ...wrong.map(([t, feedback]) => ({ id: hid(t), text: t, feedback }))] } }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 ${right}`], explanation };
}

// ---------------------------------------------------------------------------
// EK1 · Expressions (chosen)
// ---------------------------------------------------------------------------

const EXPR: Array<{ eq: string; kind: "Kc" | "Kp"; right: string; wrong: Array<[string, string]>; level: "easy" | "medium" | "hard" }> = [
  { eq: "N₂O₄(g) ⇌ 2NO₂(g)", kind: "Kc", right: "[NO₂]² / [N₂O₄]", wrong: [["[NO₂] / [N₂O₄]", "The power is the coefficient: 2."], ["[N₂O₄] / [NO₂]²", "Products go on top."], ["2[NO₂] / [N₂O₄]", "Coefficients become powers, not multipliers."]], level: "easy" },
  { eq: "N₂(g) + 3H₂(g) ⇌ 2NH₃(g)", kind: "Kc", right: "[NH₃]² / ([N₂][H₂]³)", wrong: [["[NH₃]² / ([N₂] + [H₂]³)", "Concentrations are multiplied, not added."], ["[N₂][H₂]³ / [NH₃]²", "Products go on top."], ["[NH₃] / ([N₂][H₂])", "Use the coefficients as powers."]], level: "easy" },
  { eq: "2SO₂(g) + O₂(g) ⇌ 2SO₃(g)", kind: "Kc", right: "[SO₃]² / ([SO₂]²[O₂])", wrong: [["[SO₃] / ([SO₂][O₂])", "Use the coefficients as powers."], ["[SO₂]²[O₂] / [SO₃]²", "Products go on top."], ["2[SO₃] / (2[SO₂][O₂])", "Coefficients become powers."]], level: "easy" },
  { eq: "H₂(g) + I₂(g) ⇌ 2HI(g)", kind: "Kc", right: "[HI]² / ([H₂][I₂])", wrong: [["[HI] / ([H₂][I₂])", "The power of [HI] is 2."], ["[H₂][I₂] / [HI]²", "Products go on top."], ["2[HI] / ([H₂][I₂])", "Coefficients become powers."]], level: "easy" },
  { eq: "½N₂(g) + 3/2H₂(g) ⇌ NH₃(g)", kind: "Kp", right: "p(NH₃) / (p(N₂)^½ × p(H₂)^3/2)", wrong: [["[NH₃] / ([N₂]^½[H₂]^3/2)", "Kp uses partial pressures, not concentrations."], ["p(NH₃) / (p(N₂) × p(H₂))", "Fractional coefficients become fractional powers."], ["p(N₂)^½ × p(H₂)^3/2 / p(NH₃)", "Products go on top."]], level: "medium" },
  { eq: "SO₂(g) + ½O₂(g) ⇌ SO₃(g)", kind: "Kp", right: "p(SO₃) / (p(SO₂) × p(O₂)^½)", wrong: [["[SO₃] / ([SO₂][O₂]^½)", "Kp uses partial pressures."], ["p(SO₃) / (p(SO₂) × p(O₂))", "The power of p(O₂) is ½."], ["p(SO₃) / (p(SO₂) + p(O₂)^½)", "Partial pressures are multiplied."]], level: "medium" },
  { eq: "PCl₅(g) ⇌ PCl₃(g) + Cl₂(g)", kind: "Kp", right: "p(PCl₃) × p(Cl₂) / p(PCl₅)", wrong: [["[PCl₃][Cl₂] / [PCl₅]", "Kp uses partial pressures."], ["p(PCl₅) / (p(PCl₃) × p(Cl₂))", "Products go on top."], ["(p(PCl₃) + p(Cl₂)) / p(PCl₅)", "Partial pressures are multiplied."]], level: "medium" },
  { eq: "CaCO₃(s) ⇌ CaO(s) + CO₂(g)", kind: "Kp", right: "p(CO₂)", wrong: [["p(CaO) × p(CO₂) / p(CaCO₃)", "Solids are left out of a heterogeneous equilibrium constant."], ["[CO₂]", "Kp uses partial pressures."], ["1 / p(CO₂)", "CO₂ is a product."]], level: "hard" },
  { eq: "C(s) + H₂O(g) ⇌ CO(g) + H₂(g)", kind: "Kc", right: "[CO][H₂] / [H₂O]", wrong: [["[CO][H₂] / ([C][H₂O])", "The solid carbon is left out."], ["[H₂O] / ([CO][H₂])", "Products go on top."], ["[CO] + [H₂] / [H₂O]", "Concentrations are multiplied."]], level: "hard" },
  { eq: "Fe₃O₄(s) + 4H₂(g) ⇌ 3Fe(s) + 4H₂O(g)", kind: "Kc", right: "[H₂O]⁴ / [H₂]⁴", wrong: [["[Fe]³[H₂O]⁴ / ([Fe₃O₄][H₂]⁴)", "Solids are left out."], ["[H₂O] / [H₂]", "Use the coefficients as powers."], ["[H₂]⁴ / [H₂O]⁴", "Products go on top."]], level: "hard" }
];

// ---------------------------------------------------------------------------
// EK2 · Calculations
// ---------------------------------------------------------------------------

type Easy = { eq: string; r: Array<[string, number]>; p: Array<[string, number]>; units: string | null; show: string };
const EASY: Easy[] = [
  { eq: "N₂O₄(g) ⇌ 2NO₂(g)", r: [["N₂O₄", 1]], p: [["NO₂", 2]], units: "mol dm^-3", show: "mol dm⁻³" },
  { eq: "PCl₅(g) ⇌ PCl₃(g) + Cl₂(g)", r: [["PCl₅", 1]], p: [["PCl₃", 1], ["Cl₂", 1]], units: "mol dm^-3", show: "mol dm⁻³" },
  { eq: "2SO₂(g) + O₂(g) ⇌ 2SO₃(g)", r: [["SO₂", 2], ["O₂", 1]], p: [["SO₃", 2]], units: "dm^3 mol^-1", show: "dm³ mol⁻¹" },
  { eq: "N₂(g) + 3H₂(g) ⇌ 2NH₃(g)", r: [["N₂", 1], ["H₂", 3]], p: [["NH₃", 2]], units: "dm^6 mol^-2", show: "dm⁶ mol⁻²" },
  { eq: "2NO(g) + O₂(g) ⇌ 2NO₂(g)", r: [["NO", 2], ["O₂", 1]], p: [["NO₂", 2]], units: "dm^3 mol^-1", show: "dm³ mol⁻¹" },
  { eq: "CO(g) + 2H₂(g) ⇌ CH₃OH(g)", r: [["CO", 1], ["H₂", 2]], p: [["CH₃OH", 1]], units: "dm^6 mol^-2", show: "dm⁶ mol⁻²" }
];
type Med = { eq: string; a: string; b: string; c: string; d: string; what: string };
const MED: Med[] = [
  { eq: "CH₃COOH(l) + C₂H₅OH(l) ⇌ CH₃COOC₂H₅(l) + H₂O(l)", a: "ethanoic acid", b: "ethanol", c: "ethyl ethanoate", d: "water", what: "ethyl ethanoate" },
  { eq: "HCOOH(l) + CH₃OH(l) ⇌ HCOOCH₃(l) + H₂O(l)", a: "methanoic acid", b: "methanol", c: "methyl methanoate", d: "water", what: "methyl methanoate" },
  { eq: "CH₃COOH(l) + CH₃OH(l) ⇌ CH₃COOCH₃(l) + H₂O(l)", a: "ethanoic acid", b: "methanol", c: "methyl ethanoate", d: "water", what: "methyl ethanoate" },
  { eq: "H₂(g) + I₂(g) ⇌ 2HI(g)", a: "hydrogen", b: "iodine", c: "hydrogen iodide", d: "", what: "hydrogen iodide" }
];
const KP: Array<{ eq: string; a: string; b: string; c: string }> = [
  { eq: "N₂O₄(g) ⇌ 2NO₂(g)", a: "N₂O₄", b: "NO₂", c: "" },
  { eq: "PCl₅(g) ⇌ PCl₃(g) + Cl₂(g)", a: "PCl₅", b: "PCl₃", c: "Cl₂" }
];

type EK = { e: number; m: number; k: number; c1: number; c2: number; c3: number; a: number; b: number; x: number; al: number; P: number };

export const ek1: Pattern<EK> = {
  pick(rng) {
    return { e: rng.int(0, EXPR.length - 1), m: rng.int(0, EXPR.length - 1), k: 0, c1: 0, c2: 0, c3: 0, a: 0, b: 0, x: 0, al: 0, P: 0 };
  },
  accept(p, difficulty) {
    return EXPR[p.e].level === difficulty && p.m !== p.e;
  },
  build(p): QuestionContent {
    const E = EXPR[p.e];
    const other = EXPR[p.m];
    const part = (id: string, label: string, X: typeof E): QuestionPart =>
      pickExpr(id, label, `Which is the expression for ${X.kind === "Kc" ? "\\(K_c\\)" : "\\(K_p\\)"} for ${X.eq}?`, X.right, X.wrong, `${X.kind === "Kc" ? "Kc" : "Kp"} = ${X.right}: products over reactants, each raised to the power of its coefficient${X.kind === "Kp" ? ", using partial pressures" : ""}${X.level === "hard" ? "; solids are left out" : ""}.`);
    return { stem: "Equilibrium constants are written from the balanced equation.", parts: [part("a", "(a)", E), part("b", "(b)", other)] };
  }
};

export const ek2: Pattern<EK> = {
  pick(rng) {
    return { e: 0, m: rng.int(0, MED.length - 1), k: rng.int(0, EASY.length - 1), c1: rng.int(10, 90) / 100, c2: rng.int(10, 90) / 100, c3: rng.int(10, 90) / 100, a: rng.int(5, 20) / 10, b: rng.int(5, 20) / 10, x: rng.int(30, 80) / 100, al: rng.int(15, 75) / 100, P: rng.pick([100, 150, 200, 250, 300, 400]) };
  },
  accept(p, difficulty) {
    if (difficulty === "medium") return p.x * Math.min(p.a, p.b) < Math.min(p.a, p.b) - 0.05;
    return true;
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const E = EASY[p.k];
      const cs = [p.c1, p.c2, p.c3];
      const all = [...E.r, ...E.p].map(([s], i) => [s, cs[i % 3] * (i === 2 ? 0.5 : 1)] as [string, number]);
      const conc = new Map(all);
      const val = E.p.reduce((a, [s, n]) => a * conc.get(s)! ** n, 1) / E.r.reduce((a, [s, n]) => a * conc.get(s)! ** n, 1);
      const noPow = E.p.reduce((a, [s]) => a * conc.get(s)!, 1) / E.r.reduce((a, [s]) => a * conc.get(s)!, 1);
      return {
        stem: `${E.eq}. At equilibrium: ${all.map(([s, c]) => `[${s}] = ${sgf(c, 3)}`).join(", ")} mol dm\\(^{-3}\\).`,
        parts: [
          calc("a", "(a)", "Calculate \\(K_c\\). Give your answer to three significant figures.", { label: "\\(K_c\\) =", answer: sf3(val), errors: perr(val, [[1 / val, "Products over reactants."], [noPow, "Raise each concentration to the power of its coefficient."]]) }, 1, [`B1 ${tex(val)}`], `Kc = ${E.p.map(([s, n]) => `[${s}]${n > 1 ? `^${n}` : ""}`).join("")} / ${E.r.map(([s, n]) => `[${s}]${n > 1 ? `^${n}` : ""}`).join("")} = ${tex(val)}.`),
          { id: "b", label: "(b)", stem: "Give the units of \\(K_c\\).", boxes: [{ id: "u", label: "Units:", answer: unit([E.units!]) }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 ${E.show}`], explanation: `Cancel the units of the concentrations in the expression: ${E.show}.` }
        ]
      };
    }
    if (difficulty === "medium") {
      const M = MED[p.m];
      const hi = M.d === "";
      const a = p.a;
      const b = p.b;
      const x = Number((p.x * Math.min(a, b)).toFixed(2));
      const prod = hi ? 2 * x : x;
      const val = hi ? (2 * x) ** 2 / ((a - x) * (b - x)) : (x * x) / ((a - x) * (b - x));
      return {
        stem: `${M.eq}. ${sgf(a, 3)} mol of ${M.a} and ${sgf(b, 3)} mol of ${M.b} are mixed${hi ? " in a sealed flask and heated" : ""}. At equilibrium the mixture contains ${sgf(prod, 3)} mol of ${M.what}.`,
        parts: [calc("a", "(a)", "Calculate \\(K_c\\). Give your answer to three significant figures.", { label: "\\(K_c\\) =", answer: sf3(val), errors: perr(val, [[hi ? (prod * prod) / (a * b) : (x * x) / (a * b), "Use the equilibrium amounts of the reactants, not the starting amounts."], [hi ? prod / ((a - x) * (b - x)) : val, "Square [HI]."]]) }, 3, [`M1 equilibrium amount of ${M.a} = ${sgf(a, 3)} − ${sgf(x, 3)} = ${sgf(a - x, 3)} mol`, `M1 ${M.b} ${sgf(b - x, 3)} mol${hi ? "" : `, ${M.d} ${sgf(x, 3)} mol`}; the volume cancels`, `A1 ${sgf(val, 3)} (no units)`], `${hi ? `${sgf(x, 3)} mol of each reactant reacted (half the HI). ` : ""}Kc = ${hi ? `${sgf(prod, 3)}²` : `${sgf(x, 3)} × ${sgf(x, 3)}`} ÷ (${sgf(a - x, 3)} × ${sgf(b - x, 3)}) = ${sgf(val, 3)}. The volumes cancel because the moles on each side are equal.`, [{ id: "w", label: `Equilibrium amount of ${M.a} / mol:`, answer: { ...plain(a - x), accuracy: { kind: "range", min: a - x - 0.005, max: a - x + 0.005 } }, marks: 1 }])]
      };
    }
    const K = KP[p.k % KP.length];
    const al = p.al;
    const xB = (K.c ? al : 2 * al) / (1 + al);
    const xA = (1 - al) / (1 + al);
    const pB = xB * p.P;
    const pA = xA * p.P;
    const kp = K.c ? (pB * pB) / pA : (pB * pB) / pA;
    return {
      stem: `${K.eq}. 1.00 mol of ${K.a} is heated in a container. At equilibrium ${Math.round(al * 100)}% of it has dissociated and the total pressure is ${p.P} kPa.`,
      parts: [
        calc("a", "(a)", "Calculate \\(K_p\\), in kPa. Give your answer to three significant figures.", { label: "\\(K_p\\) / kPa:", answer: sf3(kp), errors: perr(kp, [[K.c ? (al * p.P) ** 2 / ((1 - al) * p.P) : (2 * al * p.P) ** 2 / ((1 - al) * p.P), "Use mole fractions: divide each amount by the total amount at equilibrium."], [pB / pA, `Square the partial pressure of ${K.b}${K.c ? ` (or multiply by p(${K.c}))` : ""}.`]]) }, 4, [`M1 equilibrium amounts: ${K.a} ${sgf(1 - al, 3)} mol, ${K.c ? `${K.b} and ${K.c} ${sgf(al, 3)} mol each` : `${K.b} ${sgf(2 * al, 3)} mol`}, total ${sgf(1 + al, 3)} mol`, `M1 mole fraction of ${K.b} = ${sgf(xB, 3)}`, `M1 p(${K.b}) = ${sgf(pB, 3)} kPa, p(${K.a}) = ${sgf(pA, 3)} kPa`, `A1 ${sgf(kp, 3)} kPa`], `Mole fractions: ${K.b} ${sgf(xB, 3)}, ${K.a} ${sgf(xA, 3)}. Partial pressures: ${sgf(pB, 3)} and ${sgf(pA, 3)} kPa. Kp = ${K.c ? `p(${K.b}) × p(${K.c})` : `p(${K.b})²`} ÷ p(${K.a}) = ${sgf(kp, 3)} kPa.`, [
          { id: "w", label: `Mole fraction of ${K.b}:`, answer: { ...plain(xB), accuracy: { kind: "range", min: xB - 0.005, max: xB + 0.005 } }, marks: 1 },
          { id: "x", label: `Partial pressure of ${K.b} / kPa:`, answer: { ...plain(pB), accuracy: { kind: "range", min: pB * 0.99, max: pB * 1.01 } }, marks: 1 }
        ])
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// EK3 · Conditions, K and the position
// ---------------------------------------------------------------------------

const SYS: Array<{ eq: string; dh: number; gasL: number; gasR: number }> = [
  { eq: "N₂(g) + 3H₂(g) ⇌ 2NH₃(g)", dh: -92, gasL: 4, gasR: 2 }, { eq: "2SO₂(g) + O₂(g) ⇌ 2SO₃(g)", dh: -197, gasL: 3, gasR: 2 },
  { eq: "N₂O₄(g) ⇌ 2NO₂(g)", dh: 58, gasL: 1, gasR: 2 }, { eq: "CH₄(g) + H₂O(g) ⇌ CO(g) + 3H₂(g)", dh: 206, gasL: 2, gasR: 4 },
  { eq: "CO(g) + 2H₂(g) ⇌ CH₃OH(g)", dh: -91, gasL: 3, gasR: 1 }, { eq: "PCl₅(g) ⇌ PCl₃(g) + Cl₂(g)", dh: 124, gasL: 1, gasR: 2 }
];

type EK3 = { s: number; up: number };

export const ek3: Pattern<EK3> = {
  pick(rng) {
    return { s: rng.int(0, SYS.length - 1), up: rng.int(0, 1) };
  },
  build(p, difficulty): QuestionContent {
    const S = SYS[p.s];
    const stem = `${S.eq}  ΔH = ${S.dh > 0 ? "+" : "−"}${Math.abs(S.dh)} kJ mol\\(^{-1}\\)`;
    const k = S.dh < 0 === (p.up === 1) ? "decreases" : "increases";
    const tChange = p.up ? "increased" : "decreased";
    if (difficulty === "easy") {
      return {
        stem,
        parts: [
          pickOne("a", "(a)", "A catalyst is added. What happens to the value of \\(K_c\\)?", "it stays the same", [["it increases", "A catalyst speeds up both directions equally."], ["it decreases", "A catalyst doesn't change K."]], "Only temperature changes K; a catalyst just helps equilibrium be reached sooner."),
          pickOne("b", "(b)", "What effect does the catalyst have on the equilibrium?", "it is reached faster, with the same composition", [["more product forms", "The position is unchanged."], ["the equilibrium shifts to the left", "The position is unchanged."]], "Forward and backward rates increase by the same factor.")
        ]
      };
    }
    if (difficulty === "medium") {
      return {
        stem,
        parts: [
          pickOne("a", "(a)", `The temperature is ${tChange}. What happens to the value of \\(K_c\\)?`, `it ${k}`, [[`it ${k === "increases" ? "decreases" : "increases"}`, `The forward reaction is ${S.dh < 0 ? "exothermic" : "endothermic"}.`], ["it stays the same", "Temperature is the only condition that changes K."]], `The forward reaction is ${S.dh < 0 ? "exothermic" : "endothermic"}, so ${p.up ? "raising" : "lowering"} the temperature ${k === "increases" ? "increases" : "decreases"} K.`),
          pickOne("b", "(b)", "What happens to the equilibrium yield of the products?", k === "increases" ? "it increases" : "it decreases", [[k === "increases" ? "it decreases" : "it increases", "The yield follows K: the system moves until the quotient equals the new K."], ["it stays the same", "K has changed, so the composition changes."]], `K ${k}, so the mixture changes until the ratio of products to reactants matches it: the yield ${k === "increases" ? "increases" : "decreases"}.`)
        ]
      };
    }
    const moreR = S.gasL > S.gasR;
    return {
      stem: `${stem}. The total pressure is increased at constant temperature.`,
      parts: [
        pickOne("a", "(a)", "What happens to the value of \\(K_p\\)?", "it stays the same", [["it increases", "Only temperature changes Kp."], ["it decreases", "Only temperature changes Kp."]], "Kp depends only on temperature."),
        pickOne("b", "(b)", "Immediately after the pressure increase, how does the value of the Kp expression (the quotient of partial pressures) compare with Kp?", moreR ? "it is smaller than Kp" : "it is larger than Kp", [[moreR ? "it is larger than Kp" : "it is smaller than Kp", `There are more moles of gas on the ${moreR ? "left" : "right"}, so the ${moreR ? "denominator" : "numerator"} grows more.`], ["it is equal to Kp", "All the partial pressures rise, but by different powers."]], `Every partial pressure rises in proportion, and there are ${moreR ? "more" : "fewer"} moles of gas on the left, so the quotient becomes ${moreR ? "smaller" : "larger"} than Kp.`),
        pickOne("c", "(c)", "Which way does the equilibrium move to restore the quotient to Kp?", moreR ? "to the right" : "to the left", [[moreR ? "to the left" : "to the right", "The quotient must return to Kp."], ["it doesn't move", "The quotient no longer equals Kp, so it must move."]], `The quotient must ${moreR ? "rise" : "fall"} back to Kp, so the equilibrium moves to the ${moreR ? "right" : "left"} (fewer moles of gas).`)
      ]
    };
  }
};
