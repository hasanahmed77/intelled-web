// Brønsted–Lowry acids, pH and Ka (pattern catalogue: content/ial-chemistry/analysis/patterns/acids-and-ph.md).
// Spec 4F, Unit 4. pH answers to 2 dp (± 0.01). Typed Ka expressions wait for M-23; until then they are chosen.
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import type { ChemFormulaSpec, NumberSpec } from "@/features/marking/types";
import { calc, fmt, perr, pickOne, plain, type Pattern } from "./common";

/** Significant figures with trailing zeros kept (0.0800). */
const sg = (v: number, n = 3) => {
  const t = v.toPrecision(n);
  return t.includes("e") ? fmt(v, n) : t;
};
import { equationPart, type Rx } from "./equations";

const ph = (v: number): NumberSpec => ({ ...plain(Number(v.toFixed(2))), accuracy: { kind: "range", min: Number(v.toFixed(2)) - 0.011, max: Number(v.toFixed(2)) + 0.011 } });
const formula = (value: string): ChemFormulaSpec => ({ type: "chem-formula", value });
const p2 = (v: number) => v.toFixed(2);
const tex = (v: number, sf = 3) => {
  const e = Math.floor(Math.log10(Math.abs(v)));
  return e >= -2 && e <= 3 ? sg(v, sf) : `${(v / 10 ** e).toFixed(sf - 1)} \\(\\times 10^{${e}}\\)`;
};

// ---------------------------------------------------------------------------
// AP1 · Brønsted–Lowry
// ---------------------------------------------------------------------------

const CONJ: Array<[string, string, string, "base" | "acid"]> = [
  ["HNO₃", "NO3-", "NO₃⁻", "base"], ["HCOOH", "HCOO-", "HCOO⁻", "base"], ["NH₄⁺", "NH3", "NH₃", "base"], ["H₂SO₄", "HSO4-", "HSO₄⁻", "base"], ["CH₃COOH", "CH3COO-", "CH₃COO⁻", "base"],
  ["HCN", "CN-", "CN⁻", "base"], ["NH₃", "NH4+", "NH₄⁺", "acid"], ["CH₃NH₂", "CH3NH3+", "CH₃NH₃⁺", "acid"], ["H₂O", "H3O+", "H₃O⁺", "acid"], ["HCO₃⁻", "H2CO3", "H₂CO₃", "acid"]
];
const AMPHO: Array<[string, string, string, string, string]> = [
  ["HPO₄²⁻", "PO4 3-", "PO₄³⁻", "H2PO4-", "H₂PO₄⁻"], ["HCO₃⁻", "CO3 2-", "CO₃²⁻", "H2CO3", "H₂CO₃"], ["HSO₄⁻", "SO4 2-", "SO₄²⁻", "H2SO4", "H₂SO₄"], ["H₂PO₄⁻", "HPO4 2-", "HPO₄²⁻", "H3PO4", "H₃PO₄"], ["H₂O", "OH-", "OH⁻", "H3O+", "H₃O⁺"]
];
const WATER: Array<{ acid: string; base: string; rx: Rx }> = [
  { acid: "CH₃COOH", base: "CH₃COO⁻", rx: { words: "", left: [[1, "CH3COOH", "aq"], [1, "H2O", "l"]], right: [[1, "CH3COO-", "aq"], [1, "H3O+", "aq"]], reversible: true } },
  { acid: "HCOOH", base: "HCOO⁻", rx: { words: "", left: [[1, "HCOOH", "aq"], [1, "H2O", "l"]], right: [[1, "HCOO-", "aq"], [1, "H3O+", "aq"]], reversible: true } },
  { acid: "HF", base: "F⁻", rx: { words: "", left: [[1, "HF", "aq"], [1, "H2O", "l"]], right: [[1, "F-", "aq"], [1, "H3O+", "aq"]], reversible: true } },
  { acid: "HCN", base: "CN⁻", rx: { words: "", left: [[1, "HCN", "aq"], [1, "H2O", "l"]], right: [[1, "CN-", "aq"], [1, "H3O+", "aq"]], reversible: true } },
  { acid: "C₂H₅COOH", base: "C₂H₅COO⁻", rx: { words: "", left: [[1, "C2H5COOH", "aq"], [1, "H2O", "l"]], right: [[1, "C2H5COO-", "aq"], [1, "H3O+", "aq"]], reversible: true } }
];
const conjPart = (id: string, label: string, sp: string, value: string, shown: string, kind: "base" | "acid"): QuestionPart => ({
  id, label, stem: `Give the formula of the conjugate ${kind} of ${sp}.`, boxes: [{ id: "f", label: "Formula:", answer: formula(value) }], rule: { kind: "all", marks: 1 },
  markScheme: [`B1 ${shown} (charge needed)`], explanation: `The conjugate ${kind} has one ${kind === "base" ? "fewer" : "more"} H⁺: ${shown}.`
});

type AP1 = { c: number; d: number; w: number; a: number; v: number };

export const ap1: Pattern<AP1> = {
  pick(rng) {
    return { c: rng.int(0, CONJ.length - 1), d: rng.int(0, CONJ.length - 1), w: rng.int(0, WATER.length - 1), a: rng.int(0, AMPHO.length - 1), v: rng.int(0, 1) };
  },
  accept(p) {
    return p.c !== p.d;
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const [s1, v1, sh1, k1] = CONJ[p.c];
      const [s2, v2, sh2, k2] = CONJ[p.d];
      return { stem: "A Brønsted–Lowry acid is a proton donor; a base is a proton acceptor.", parts: [conjPart("a", "(a)", s1, v1, sh1, k1), conjPart("b", "(b)", s2, v2, sh2, k2)] };
    }
    if (difficulty === "medium") {
      const W = WATER[p.w];
      return {
        stem: `${W.acid} is a weak acid.`,
        parts: [
          equationPart("a", "(a)", `Write the equation for ${W.acid} acting as an acid in water. Include state symbols.`, W.rx, true, `${W.acid} donates a proton to water: ${W.acid}(aq) + H₂O(l) ⇌ ${W.base}(aq) + H₃O⁺(aq).`),
          hidChoice("b", "(b)", "Which species form a conjugate acid–base pair in this equation?", `${W.acid} and ${W.base}`, [[`${W.acid} and H₂O`, "Both are on the left: a conjugate pair differs by one proton across the equation."], [`${W.acid} and H₃O⁺`, "Both are acids."], [`H₂O and ${W.base}`, "Both are bases."]], `${W.acid} (acid) and ${W.base} (its conjugate base) differ by one H⁺; so do H₃O⁺ and H₂O.`)
        ]
      };
    }
    const [sp, bv, bs, av, as] = AMPHO[p.a];
    return {
      stem: `${sp} can act as an acid or as a base.`,
      parts: [
        conjPart("a", "(a)", sp, bv, bs, "base"),
        conjPart("b", "(b)", sp, av, as, "acid"),
        pickOne("c", "(c)", "What is the term for a species that can act as both an acid and a base?", "amphoteric (amphiprotic)", [["a buffer", "A buffer resists pH change."], ["a conjugate pair", "That is two species differing by H⁺."], ["neutral", "It can donate or accept a proton."]], `${sp} can donate a proton (to ${bs}) or accept one (to ${as}).`)
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// AP2 · Strong acids and bases
// ---------------------------------------------------------------------------

const ACIDS: Array<[string, number]> = [["hydrochloric acid", 1], ["nitric acid", 1], ["hydrobromic acid", 1]];
const BASES: Array<[string, number]> = [["sodium hydroxide", 1], ["potassium hydroxide", 1], ["barium hydroxide", 2], ["calcium hydroxide", 2], ["strontium hydroxide", 2]];
const KW_T: Array<[number, number]> = [[283, 2.9e-15], [313, 2.9e-14], [323, 5.5e-14], [333, 9.6e-14], [373, 5.1e-13]];

type AP2 = { a: number; b: number; c: number; e: number; va: number; vb: number; k: number };

export const ap2: Pattern<AP2> = {
  pick(rng) {
    return { a: rng.int(0, ACIDS.length - 1), b: rng.int(0, BASES.length - 1), c: rng.pick([0.015, 0.020, 0.025, 0.040, 0.050, 0.075, 0.080, 0.120, 0.150, 0.250]), e: rng.pick([1, 2, 3]), va: rng.pick([20, 25, 30, 40, 50]), vb: rng.pick([10, 15, 20, 25, 30]), k: rng.int(0, KW_T.length - 1) };
  },
  accept(p, difficulty) {
    if (difficulty === "hard") {
      const nH = p.va * p.c;
      const nOH = p.vb * 0.100 * BASES[p.b][1];
      return Math.abs(nH - nOH) / Math.max(nH, nOH) > 0.1;
    }
    return true;
  },
  build(p, difficulty): QuestionContent {
    const Kw = 1.0e-14;
    if (difficulty === "easy") {
      const [acid] = ACIDS[p.a];
      const pH = -Math.log10(p.c);
      const dil = p.c / 10 ** p.e;
      return {
        stem: `A solution of ${acid} has a concentration of ${sg(p.c)} mol dm\\(^{-3}\\).`,
        parts: [
          calc("a", "(a)", "Calculate its pH, to 2 decimal places.", { label: "pH:", answer: ph(pH), errors: [] }, 1, [`B1 ${p2(pH)}`], `Strong acid: [H⁺] = ${sg(p.c)}; pH = −log₁₀(${sg(p.c)}) = ${p2(pH)}.`),
          calc("b", "(b)", `The solution is diluted ${10 ** p.e}-fold. What is the new pH, to 2 decimal places?`, { label: "pH:", answer: ph(-Math.log10(dil)), errors: [] }, 1, [`B1 ${p2(-Math.log10(dil))}`], `Each 10-fold dilution of a strong acid raises the pH by 1: ${p2(pH)} + ${p.e} = ${p2(-Math.log10(dil))}.`)
        ]
      };
    }
    if (difficulty === "medium") {
      const [base, n] = BASES[p.b];
      const oh = n * p.c;
      const pH = -Math.log10(Kw / oh);
      const one = -Math.log10(Kw / p.c);
      return {
        stem: `A solution of ${base} has a concentration of ${sg(p.c)} mol dm\\(^{-3}\\). [\\(K_w\\) = 1.00 \\(\\times 10^{-14}\\) mol\\(^2\\) dm\\(^{-6}\\)]`,
        parts: [calc("a", "(a)", "Calculate its pH, to 2 decimal places.", { label: "pH:", answer: ph(pH), errors: n > 1 ? [{ match: ph(one), feedback: `Each formula unit gives ${n} OH⁻ ions.` }, { match: ph(-Math.log10(oh)), feedback: "That is pOH: use [H⁺] = Kw ÷ [OH⁻]." }] : [{ match: ph(-Math.log10(oh)), feedback: "That is pOH: use [H⁺] = Kw ÷ [OH⁻]." }] }, 2, [`M1 [OH⁻] = ${sg(oh)}, [H⁺] = Kw ÷ [OH⁻] = ${tex(Kw / oh)}`, `A1 ${p2(pH)}`], `[OH⁻] = ${n > 1 ? `${n} × ` : ""}${sg(p.c)} = ${sg(oh)}; [H⁺] = 1.00 × 10⁻¹⁴ ÷ ${sg(oh)} = ${tex(Kw / oh)}; pH = ${p2(pH)}.`, [{ id: "w", label: "[H⁺] / mol dm\\(^{-3}\\):", answer: { ...plain(Kw / oh), accuracy: { kind: "sf", sf: 3 } }, marks: 1 }])]
      };
    }
    if (p.k % 2 === 0) {
      const [acid] = ACIDS[p.a];
      const [base, n] = BASES[p.b];
      const nH = (p.va * p.c) / 1000;
      const nOH = (p.vb * 0.1 * n) / 1000;
      const V = (p.va + p.vb) / 1000;
      const pH = nH > nOH ? -Math.log10((nH - nOH) / V) : -Math.log10(Kw / ((nOH - nH) / V));
      const noVol = nH > nOH ? -Math.log10((nH - nOH) / (p.va / 1000)) : -Math.log10(Kw / ((nOH - nH) / (p.va / 1000)));
      return {
        stem: `${p.va.toFixed(1)} cm\\(^3\\) of ${sg(p.c)} mol dm\\(^{-3}\\) ${acid} is mixed with ${p.vb.toFixed(1)} cm\\(^3\\) of 0.100 mol dm\\(^{-3}\\) ${base}. [\\(K_w\\) = 1.00 \\(\\times 10^{-14}\\) mol\\(^2\\) dm\\(^{-6}\\)]`,
        parts: [calc("a", "(a)", "Calculate the pH of the mixture, to 2 decimal places.", { label: "pH:", answer: ph(pH), errors: Math.abs(noVol - pH) > 0.03 ? [{ match: ph(noVol), feedback: "Divide by the total volume of the mixture." }] : [] }, 3, [`M1 moles H⁺ = ${tex(nH)}, moles OH⁻ = ${tex(nOH)}`, `M1 excess ${nH > nOH ? "H⁺" : "OH⁻"} ${tex(Math.abs(nH - nOH))} mol in ${p.va + p.vb} cm³`, `A1 ${p2(pH)}`], `H⁺: ${tex(nH)} mol; OH⁻: ${n > 1 ? `${n} × ${tex(nOH / n)} = ` : ""}${tex(nOH)} mol. Excess ${nH > nOH ? "H⁺" : "OH⁻"} = ${tex(Math.abs(nH - nOH))} mol in ${(V).toFixed(3)} dm³ → ${tex(Math.abs(nH - nOH) / V)} mol dm⁻³${nH > nOH ? "" : `; [H⁺] = Kw ÷ that = ${tex(Kw / ((nOH - nH) / V))}`}; pH = ${p2(pH)}.`, [{ id: "w", label: `Moles of excess ${nH > nOH ? "H⁺" : "OH⁻"}:`, answer: { ...plain(Math.abs(nH - nOH)), accuracy: { kind: "sf", sf: 3 } }, marks: 1 }])]
      };
    }
    const [T, kw] = KW_T[p.k];
    const pHw = -Math.log10(Math.sqrt(kw));
    return {
      stem: `At ${T} K, \\(K_w\\) = ${tex(kw, 2)} mol\\(^2\\) dm\\(^{-6}\\).`,
      parts: [
        calc("a", "(a)", "Calculate the pH of pure water at this temperature, to 2 decimal places.", { label: "pH:", answer: ph(pHw), errors: [] }, 2, ["M1 [H⁺] = √Kw", `A1 ${p2(pHw)}`], `In pure water [H⁺] = [OH⁻], so [H⁺] = √(${tex(kw, 2)}) = ${tex(Math.sqrt(kw))}; pH = ${p2(pHw)}.`),
        pickOne("b", "(b)", "Is the water acidic, alkaline or neutral at this temperature?", "neutral, because [H⁺] = [OH⁻]", [[pHw < 7 ? "acidic, because the pH is below 7" : "alkaline, because the pH is above 7", "Neutral means [H⁺] = [OH⁻], whatever the pH."], ["acidic, because Kw has changed", "Kw changes, but [H⁺] still equals [OH⁻]."]], "Pure water is always neutral: [H⁺] = [OH⁻]. The neutral pH changes with temperature.")
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// AP3 · Weak acids and Ka
// ---------------------------------------------------------------------------

const WEAK: Array<{ name: string; f: string; ka: number; M: number; base: string }> = [
  { name: "ethanoic acid", f: "CH₃COOH", ka: 1.7e-5, M: 60.0, base: "CH₃COO⁻" }, { name: "methanoic acid", f: "HCOOH", ka: 1.6e-4, M: 46.0, base: "HCOO⁻" },
  { name: "propanoic acid", f: "C₂H₅COOH", ka: 1.3e-5, M: 74.0, base: "C₂H₅COO⁻" }, { name: "benzoic acid", f: "C₆H₅COOH", ka: 6.3e-5, M: 122.0, base: "C₆H₅COO⁻" },
  { name: "chloroethanoic acid", f: "CH₂ClCOOH", ka: 1.3e-3, M: 94.5, base: "CH₂ClCOO⁻" }, { name: "hydrofluoric acid", f: "HF", ka: 5.6e-4, M: 20.0, base: "F⁻" }
];
function hidChoice(id: string, label: string, stem: string, right: string, wrong: Array<[string, string]>, explanation: string): QuestionPart {
  const hid = (t: string) => { let h = 5381; for (const ch of t) h = ((h * 33) ^ ch.codePointAt(0)!) >>> 0; return `k${h.toString(36)}`; };
  return { id, label, stem, boxes: [{ id: "c", label: "Answer:", answer: { type: "choice", answer: hid(right), options: [{ id: hid(right), text: right }, ...wrong.map(([t, feedback]) => ({ id: hid(t), text: t, feedback }))] } }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 ${right}`], explanation };
}

type AP3 = { w: number; c: number; m: number; v: number; q: number };

export const ap3: Pattern<AP3> = {
  pick(rng) {
    return { w: rng.int(0, WEAK.length - 1), c: rng.pick([0.010, 0.020, 0.050, 0.10, 0.15, 0.20, 0.25, 0.50]), m: rng.int(10, 60) / 10, v: rng.pick([100, 250, 500]), q: rng.int(0, 2) };
  },
  build(p, difficulty): QuestionContent {
    const W = WEAK[p.w];
    if (difficulty === "easy") {
      const pka = -Math.log10(W.ka);
      return {
        stem: `${W.name[0].toUpperCase() + W.name.slice(1)}, ${W.f}, is a weak acid: ${W.f}(aq) ⇌ H⁺(aq) + ${W.base}(aq).`,
        parts: [
          hidChoice("a", "(a)", "Which is the expression for \\(K_a\\)?", `[H⁺][${W.base}] / [${W.f}]`, [[`[${W.f}] / ([H⁺][${W.base}])`, "Products over reactants."], [`[H⁺]² / [${W.f}]`, "That is the approximation used to find [H⁺], not the definition."], [`[H⁺][${W.base}] / ([${W.f}][H₂O])`, "Water is the solvent: it is left out of Ka."]], `Ka = [H⁺][${W.base}] / [${W.f}].`),
          calc("b", "(b)", `\\(K_a\\) = ${tex(W.ka, 2)} mol dm\\(^{-3}\\). Calculate \\(pK_a\\), to 2 decimal places.`, { label: "\\(pK_a\\):", answer: ph(pka), errors: [] }, 1, [`B1 ${p2(pka)}`], `pKa = −log₁₀(${tex(W.ka, 2)}) = ${p2(pka)}.`)
        ]
      };
    }
    if (difficulty === "medium") {
      const h = Math.sqrt(W.ka * p.c);
      const pH = -Math.log10(h);
      return {
        stem: `A solution of ${W.name} has a concentration of ${sg(p.c)} mol dm\\(^{-3}\\). \\(K_a\\) = ${tex(W.ka, 2)} mol dm\\(^{-3}\\).`,
        parts: [
          calc("a", "(a)", "Calculate its pH, to 2 decimal places.", { label: "pH:", answer: ph(pH), errors: [{ match: ph(-Math.log10(W.ka * p.c)), feedback: "Take the square root: [H⁺] = √(Ka × c)." }, { match: ph(-Math.log10(p.c)), feedback: "It is a weak acid: only a small fraction ionises." }] }, 2, [`M1 [H⁺] = √(${tex(W.ka, 2)} × ${sg(p.c)}) = ${tex(h)}`, `A1 ${p2(pH)}`], `[H⁺] = √(Ka × c) = ${tex(h)} mol dm⁻³; pH = ${p2(pH)}.`, [{ id: "w", label: "[H⁺] / mol dm\\(^{-3}\\):", answer: { ...plain(h), accuracy: { kind: "sf", sf: 3 } }, marks: 1 }]),
          pickOne("b", "(b)", "Which assumption is made besides [H⁺] = [A⁻]?", "the concentration of the acid at equilibrium equals its starting concentration", [["all of the acid ionises", "A weak acid ionises only slightly."], ["the water ionises significantly", "The H⁺ from water is ignored."], ["Ka changes with concentration", "Ka is constant at a given temperature."]], "So little ionises that [HA] at equilibrium ≈ the concentration made up.")
        ]
      };
    }
    if (p.q === 2) {
      const pHs = -Math.log10(p.c);
      const pHw = -Math.log10(Math.sqrt(W.ka * p.c));
      const pHw10 = -Math.log10(Math.sqrt((W.ka * p.c) / 10));
      return {
        stem: `Solutions of hydrochloric acid and ${W.name} (\\(K_a\\) = ${tex(W.ka, 2)} mol dm\\(^{-3}\\)), each ${sg(p.c)} mol dm\\(^{-3}\\), are both diluted ten-fold.`,
        parts: [
          calc("a", "(a)", `By how much does the pH of the ${W.name} rise? Give your answer to 2 decimal places.`, { label: "Rise in pH:", answer: ph(pHw10 - pHw), errors: [{ match: ph(1), feedback: "That is the rise for a strong acid; for a weak acid [H⁺] ∝ √c." }] }, 1, [`B1 ${p2(pHw10 - pHw)}`], `[H⁺] = √(Ka × c), so a ten-fold dilution divides [H⁺] by √10: pH rises by 0.50 (from ${p2(pHw)} to ${p2(pHw10)}). The strong acid rises by 1.00 (from ${p2(pHs)}).`),
          pickOne("b", "(b)", "Why does the weak acid's pH rise by less?", "dilution shifts its equilibrium to the right, so a greater fraction ionises", [["the weak acid has a lower concentration", "Both had the same concentration."], ["Ka increases on dilution", "Ka is constant at a given temperature."], ["the weak acid is a better buffer", "This is about the ionisation equilibrium."]], "On dilution, HA ⇌ H⁺ + A⁻ shifts right, partly making up the lost H⁺.")
        ]
      };
    }
    const c = p.m / W.M / (p.v / 1000);
    const h = Math.sqrt(W.ka * c);
    const pH = -Math.log10(h);
    return {
      stem: `${sg(p.m)} g of ${W.name}, ${W.f} (\\(M_r\\) = ${W.M}), is dissolved in water and made up to ${p.v} cm\\(^3\\) in a volumetric flask. \\(K_a\\) = ${tex(W.ka, 2)} mol dm\\(^{-3}\\).`,
      parts: [calc("a", "(a)", "Calculate the pH of the solution, to 2 decimal places.", { label: "pH:", answer: ph(pH), errors: [{ match: ph(-Math.log10(Math.sqrt(W.ka * (p.m / W.M)))), feedback: `Divide the moles by the volume in dm³ (${p.v / 1000}).` }, { match: ph(-Math.log10(W.ka * c)), feedback: "Take the square root: [H⁺] = √(Ka × c)." }] }, 3, [`M1 c = ${sg(p.m)} ÷ ${W.M} ÷ ${p.v / 1000} = ${tex(c)} mol dm⁻³`, `M1 [H⁺] = √(Ka × c) = ${tex(h)}`, `A1 ${p2(pH)}`], `Moles = ${sg(p.m)} ÷ ${W.M} = ${tex(p.m / W.M)}; c = ${tex(c)} mol dm⁻³; [H⁺] = √(${tex(W.ka, 2)} × ${tex(c)}) = ${tex(h)}; pH = ${p2(pH)}.`, [{ id: "w", label: "Concentration / mol dm\\(^{-3}\\):", answer: { ...plain(c), accuracy: { kind: "sf", sf: 3 } }, marks: 1 }])]
    };
  }
};
