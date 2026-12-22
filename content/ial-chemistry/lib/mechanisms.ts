// Rate mechanisms and the Arrhenius equation (pattern catalogue: content/ial-chemistry/analysis/patterns/rate-mechanisms.md).
// Spec 4B, Unit 4.
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import type { NumberSpec } from "@/features/marking/types";
import { calc, fmt, perr, pickOne, plain, type Pattern } from "./common";

/** Three significant figures with trailing zeros kept (75.0). */
const sg = (v: number, n = 3) => {
  const t = v.toPrecision(n);
  return t.includes("e") ? fmt(v, n) : t;
};
import { pickEquation } from "./equations";

const R = 8.31;
/** A number with a proper minus sign, as printed. */
const um = (v: number | string) => String(v).replace(/^-/, "−");
const tex = (v: number, dp: number) => v.toExponential(dp).replace(/e([-+]\d+)/, (_, e) => ` \\(\\times 10^{${Number(e)}}\\)`);
const rel = (v: number, r: number): NumberSpec => ({ ...plain(v), accuracy: { kind: "range", min: Math.min(v * (1 - r), v * (1 + r)), max: Math.max(v * (1 - r), v * (1 + r)) } });

// ---------------------------------------------------------------------------
// MA1 · Rate-determining steps
// ---------------------------------------------------------------------------

const HALS: Array<[string, "primary" | "tertiary"]> = [["1-bromobutane", "primary"], ["2-bromo-2-methylpropane", "tertiary"], ["1-chloropropane", "primary"], ["2-chloro-2-methylpropane", "tertiary"], ["bromoethane", "primary"], ["2-iodo-2-methylbutane", "tertiary"], ["1-iodopentane", "primary"]];
type Mech = { overall: string; s1: string; s2: string; rate: string; slow: 1 | 2; roles: Array<[string, "catalyst" | "intermediate" | "reactant" | "product"]>; wrongOverall: Array<[string, string]>; wrongS2: Array<[string, string]> };
const MECHS: Mech[] = [
  { overall: "NO₂ + CO → NO + CO₂", s1: "2NO₂ → NO₃ + NO", s2: "NO₃ + CO → NO₂ + CO₂", rate: "rate = k[NO₂]²", slow: 1, roles: [["NO₃", "intermediate"], ["CO", "reactant"]], wrongOverall: [["2NO₂ + CO → NO₃ + NO + CO₂", "NO₃ is made then used: it cancels."], ["NO₃ + CO → NO₂ + CO₂", "That is step 2 only."], ["2NO₂ + CO → 2NO + CO₂", "One NO₂ is regenerated in step 2."]], wrongS2: [["NO₃ + NO → 2NO₂", "That undoes step 1."], ["NO₂ + CO → NO + CO₂", "That is the overall reaction, not a step after step 1."], ["CO + O₂ → CO₂ + O", "O₂ isn't in the reaction."]] },
  { overall: "2H₂O₂ → 2H₂O + O₂", s1: "H₂O₂ + I⁻ → H₂O + IO⁻", s2: "H₂O₂ + IO⁻ → H₂O + O₂ + I⁻", rate: "rate = k[H₂O₂][I⁻]", slow: 1, roles: [["I⁻", "catalyst"], ["IO⁻", "intermediate"]], wrongOverall: [["H₂O₂ + I⁻ → H₂O + IO⁻", "That is step 1 only."], ["2H₂O₂ + I⁻ → 2H₂O + O₂ + IO⁻", "IO⁻ is used up in step 2, and I⁻ is regenerated."], ["2H₂O₂ + 2I⁻ → 2H₂O + O₂ + I₂", "Iodide is regenerated, not turned into iodine."]], wrongS2: [["IO⁻ + I⁻ → I₂ + O²⁻", "That doesn't give the overall products."], ["H₂O₂ → H₂ + O₂", "Not a step that uses IO⁻."], ["2IO⁻ → 2I⁻ + O₂", "It doesn't use the second H₂O₂."]] },
  { overall: "2NO + Br₂ → 2NOBr", s1: "NO + Br₂ → NOBr₂", s2: "NOBr₂ + NO → 2NOBr", rate: "rate = k[NO][Br₂]", slow: 1, roles: [["NOBr₂", "intermediate"], ["Br₂", "reactant"]], wrongOverall: [["NO + Br₂ → NOBr₂", "That is step 1."], ["2NO + 2Br₂ → 2NOBr₂", "NOBr₂ is used in step 2."], ["NO + Br₂ → NOBr + Br", "Add the two steps and cancel NOBr₂."]], wrongS2: [["NOBr₂ → NO + Br₂", "That reverses step 1."], ["NOBr₂ + Br₂ → NOBr + 2Br₂", "Doesn't balance or give the products."], ["2NOBr₂ → 2NOBr + Br₂", "The second NO must be used."]] },
  { overall: "(CH₃)₃CBr + OH⁻ → (CH₃)₃COH + Br⁻", s1: "(CH₃)₃CBr → (CH₃)₃C⁺ + Br⁻", s2: "(CH₃)₃C⁺ + OH⁻ → (CH₃)₃COH", rate: "rate = k[(CH₃)₃CBr]", slow: 1, roles: [["(CH₃)₃C⁺", "intermediate"], ["OH⁻", "reactant"]], wrongOverall: [["(CH₃)₃CBr → (CH₃)₃C⁺ + Br⁻", "That is step 1."], ["(CH₃)₃C⁺ + OH⁻ → (CH₃)₃COH", "That is step 2."], ["(CH₃)₃CBr + OH⁻ → (CH₃)₃C⁺ + Br⁻ + OH⁻", "The carbocation is used up."]], wrongS2: [["(CH₃)₃C⁺ + Br⁻ → (CH₃)₃CBr", "That reverses step 1."], ["(CH₃)₃CBr + OH⁻ → (CH₃)₃COH + Br⁻", "That is the overall equation."], ["OH⁻ + Br⁻ → BrOH + e⁻", "Not a sensible step."]] },
  { overall: "O₃ + O → 2O₂", s1: "Cl + O₃ → ClO + O₂", s2: "ClO + O → Cl + O₂", rate: "rate = k[Cl][O₃]", slow: 1, roles: [["Cl", "catalyst"], ["ClO", "intermediate"]], wrongOverall: [["Cl + O₃ → ClO + O₂", "That is step 1."], ["Cl + O₃ + O → Cl + 2O₂", "Cl appears on both sides: it cancels."], ["O₃ → O₂ + O", "Not the sum of the two steps."]], wrongS2: [["ClO → Cl + O", "That doesn't use O, and leaves O."], ["ClO + O₃ → Cl + 2O₂", "Possible elsewhere, but the overall reaction uses O."], ["2ClO → Cl₂ + O₂", "Doesn't regenerate Cl."]] },
  { overall: "H₂ + 2ICl → I₂ + 2HCl", s1: "H₂ + ICl → HI + HCl", s2: "HI + ICl → I₂ + HCl", rate: "rate = k[H₂][ICl]", slow: 1, roles: [["HI", "intermediate"], ["H₂", "reactant"]], wrongOverall: [["H₂ + ICl → HI + HCl", "That is step 1."], ["H₂ + 2ICl → 2HI + Cl₂", "Add the steps: HI cancels."], ["HI + ICl → I₂ + HCl", "That is step 2."]], wrongS2: [["HI + HCl → H₂ + ICl", "That reverses step 1."], ["2HI → H₂ + I₂", "Doesn't use the second ICl."], ["ICl + HCl → HI + Cl₂", "Doesn't give I₂."]] }
];
const ROLES = ["catalyst", "intermediate", "reactant", "product"];

type MA1 = { h: number; m: number; r: number; sn1: number; q: number };

export const ma1: Pattern<MA1> = {
  pick(rng) {
    return { h: rng.int(0, HALS.length - 1), m: rng.int(0, MECHS.length - 1), r: rng.int(0, 1), sn1: rng.int(0, 1), q: rng.int(0, 1) };
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const [name, cls] = HALS[p.h];
      const sn1 = cls === "tertiary";
      return {
        stem: `${name[0].toUpperCase() + name.slice(1)} is a ${cls} halogenoalkane. It is hydrolysed by aqueous hydroxide ions.`,
        parts: [
          pickOne("a", "(a)", "Which mechanism does it react by?", sn1 ? "SN1" : "SN2", [[sn1 ? "SN2" : "SN1", sn1 ? "Tertiary halogenoalkanes are crowded and form stable carbocations: SN1." : "Primary halogenoalkanes form unstable primary carbocations, so they react by SN2."], ["electrophilic addition", "That is for alkenes."]], sn1 ? "Tertiary: the C–X bond breaks first to give a stable tertiary carbocation (SN1)." : "Primary: OH⁻ attacks as Br⁻ leaves, in one step (SN2)."),
          pickOne("b", "(b)", "Which rate equation fits this mechanism?", sn1 ? "rate = k[halogenoalkane]" : "rate = k[halogenoalkane][OH⁻]", [[sn1 ? "rate = k[halogenoalkane][OH⁻]" : "rate = k[halogenoalkane]", sn1 ? "In SN1 only the halogenoalkane is in the slow step." : "In SN2 both species are in the one (slow) step."], ["rate = k[OH⁻]", "The halogenoalkane is always in the rate-determining step."]], sn1 ? "SN1: the slow step involves only the halogenoalkane, so it is first order overall." : "SN2: both reactants collide in the single step, so it is second order overall.")
        ]
      };
    }
    const M = MECHS[p.m];
    if (difficulty === "medium") {
      const [sp, role] = M.roles[p.r];
      return {
        stem: `A reaction takes place in two steps. Step 1: ${M.s1}. Step 2: ${M.s2}. The rate equation is ${M.rate}.`,
        parts: [
          pickEquation("a", "(a)", "What is the overall equation?", M.overall, M.wrongOverall, `Add the steps and cancel species on both sides: ${M.overall}.`),
          pickOne("b", "(b)", `What is the role of ${sp}?`, role, ROLES.filter((x) => x !== role).slice(0, 3).map((x) => [x, role === "intermediate" ? `${sp} is made in one step and used in the next: an intermediate.` : role === "catalyst" ? `${sp} is used in one step and regenerated in the next: a catalyst.` : `${sp} appears in the overall equation as a reactant.`] as [string, string]), role === "intermediate" ? `${sp} forms in one step and is used up in the next.` : role === "catalyst" ? `${sp} is used in step 1 and regenerated in step 2.` : `${sp} is a reactant in the overall equation.`),
          pickOne("c", "(c)", "Which step is rate-determining?", "step 1", [["step 2", `The species in the rate equation (${M.rate}) match step 1.`], ["both steps equally", "The slowest step decides the rate."]], `The species in the rate equation (${M.rate}) are those in step 1, so step 1 is the slow step.`)
        ]
      };
    }
    const sn1 = p.sn1 === 1;
    return {
      stem: `Optically active (S)-2-bromobutane is hydrolysed by aqueous hydroxide ions. A rate equation shows the reaction goes by ${sn1 ? "SN1" : "SN2"}.`,
      parts: [
        pickOne("a", "(a)", "What is the optical activity of the butan-2-ol formed?", sn1 ? "it is not optically active: a racemic mixture forms" : "it is optically active: one enantiomer forms, with inverted configuration", [[sn1 ? "it is optically active: one enantiomer forms, with inverted configuration" : "it is not optically active: a racemic mixture forms", sn1 ? "SN1 goes through a planar carbocation that can be attacked from either side." : "SN2 attack is from the side opposite the Br, giving one enantiomer."], ["it is optically active with the same configuration as the reactant", "SN2 inverts the configuration; SN1 gives a racemate."]], sn1 ? "The planar carbocation is attacked equally from both faces, giving equal amounts of each enantiomer." : "OH⁻ attacks from the side opposite the leaving Br⁻, inverting the configuration."),
        p.q === 0
          ? pickEquation("b", "(b)", `For another reaction, step 1 is ${M.s1} and the rate equation is ${M.rate}. Which second step completes the mechanism for the overall reaction ${M.overall}?`, M.s2, M.wrongS2, `Step 1 + step 2 must give the overall equation: ${M.s2}.`)
          : pickOne("b", "(b)", `For another reaction (overall ${M.overall}), the rate equation is ${M.rate}. Why can't the reaction happen in a single step?`, "the rate equation doesn't match the stoichiometry of the overall equation", [["the reaction is too fast", "Rate doesn't decide the number of steps."], ["single-step reactions don't have rate equations", "They do: rate = k[A][B]."], ["catalysts are always needed", "The evidence is the mismatch with the rate equation."]], "If the reaction were a single step, every reactant particle in the equation would appear in the rate equation with its coefficient as the order.")
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// MA2 · Arrhenius
// ---------------------------------------------------------------------------

const STAB: Array<[string, string, Array<[string, string]>, string]> = [
  ["A mixture of hydrogen and oxygen can be kept for years, but explodes with a spark. Which describes it?", "thermodynamically unstable but kinetically stable", [["thermodynamically stable and kinetically stable", "ΔH for forming water is very negative: thermodynamically unstable."], ["thermodynamically stable but kinetically unstable", "It's the other way round."], ["thermodynamically unstable and kinetically unstable", "It doesn't react at room temperature: a high Ea makes it kinetically stable."]], "ΔH is very negative (thermodynamically unstable), but the high activation energy means it doesn't react without a spark (kinetically stable)."],
  ["Diamond changes to graphite with ΔH = −2 kJ mol⁻¹, but no change is seen at room temperature. Why?", "the activation energy is very high, so diamond is kinetically stable", [["diamond is thermodynamically more stable than graphite", "ΔH is negative: graphite is lower in energy."], ["the reaction is endothermic", "ΔH is negative."], ["graphite changes back to diamond at the same rate", "There is no equilibrium at room temperature; the rate is just negligible."]], "Breaking the giant covalent structure needs a huge Ea, so the change is immeasurably slow."],
  ["Methane and air don't react until lit. Which describes the mixture?", "thermodynamically unstable but kinetically stable", [["thermodynamically stable", "Combustion is very exothermic."], ["kinetically unstable", "It doesn't react without ignition."], ["neither: it is at equilibrium", "No equilibrium: the reaction just hasn't started."]], "Combustion is very exothermic, but the activation energy is high, so a flame is needed."],
  ["What does 'kinetically stable' mean?", "the reaction is too slow to observe because the activation energy is high", [["the products are lower in energy than the reactants", "That is about thermodynamic stability."], ["the reaction is at equilibrium", "Kinetic stability is about rate."], ["the substance doesn't move", "It is about the rate of reaction."]], "Kinetic stability: high Ea, negligible rate, even if ΔH is negative."]
];

type MA2 = { ea: number; t1: number; dt: number; s: number; f: number };

export const ma2: Pattern<MA2> = {
  pick(rng) {
    return { ea: rng.int(40, 120), t1: rng.pick([290, 298, 300, 310, 320]), dt: rng.pick([20, 30, 40, 50]), s: rng.int(0, STAB.length - 1), f: rng.int(0, 2) };
  },
  build(p, difficulty): QuestionContent {
    const Ea = p.ea * 1000;
    if (difficulty === "easy") {
      const grad = -Ea / R;
      const g = Number(grad.toPrecision(3));
      const ans = (-g * R) / 1000;
      return {
        stem: "The Arrhenius equation can be written ln k = −\\(E_a\\)/RT + ln A. [R = 8.31 J K\\(^{-1}\\) mol\\(^{-1}\\)]",
        parts: [
          pickOne("a", "(a)", "A graph of ln k against 1/T is a straight line. What is its gradient?", "minus the activation energy divided by R", [["the activation energy divided by R", "The gradient is negative: ln k falls as 1/T rises."], ["minus the activation energy multiplied by RT", "Compare with y = mx + c, with y = ln k and x = 1/T."], ["ln A", "ln A is the intercept."]], "Comparing with y = mx + c: y = ln k, x = 1/T, gradient m = −Ea/R, intercept ln A."),
          calc("b", "(b)", `The gradient of a graph of ln k against 1/T is −${Math.abs(g)} K. Calculate the activation energy, in kJ mol\\(^{-1}\\). Give your answer to three significant figures.`, { label: "\\(E_a\\) / kJ mol\\(^{-1}\\):", answer: rel(ans, 0.005), errors: perr(ans, [[-ans, "Ea = −gradient × R, which is positive."], [ans * 1000, "Convert J to kJ."]]) }, 2, [`M1 Ea = −gradient × R = ${Math.abs(g)} × 8.31`, `A1 ${sg(ans)} kJ mol⁻¹`], `Ea = −gradient × R = ${-g} × 8.31 = ${fmt(-g * R, 4)} J mol⁻¹ = ${sg(ans)} kJ mol⁻¹.`)
        ]
      };
    }
    const T1 = p.t1;
    const T2 = p.t1 + p.dt;
    const lnA = 25;
    const x1 = Number((1 / T1).toPrecision(4));
    const x2 = Number((1 / T2).toPrecision(4));
    const y1 = Number((lnA - Ea / (R * T1)).toFixed(2));
    const y2 = Number((lnA - Ea / (R * T2)).toFixed(2));
    const grad = (y2 - y1) / (x2 - x1);
    const ans = (-grad * R) / 1000;
    if (difficulty === "medium") {
      return {
        stem: `A graph of ln k against 1/T is a straight line passing through (${tex(x1, 3)} K\\(^{-1}\\), ${String(y1).replace("-", "−")}) and (${tex(x2, 3)} K\\(^{-1}\\), ${String(y2).replace("-", "−")}). [R = 8.31 J K\\(^{-1}\\) mol\\(^{-1}\\)]`,
        parts: [calc("a", "(a)", "Calculate the activation energy, in kJ mol\\(^{-1}\\). Give your answer to three significant figures.", { label: "\\(E_a\\) / kJ mol\\(^{-1}\\):", answer: rel(ans, 0.03), errors: perr(ans, [[-ans, "Ea = −gradient × R: the gradient is negative, so Ea is positive."], [ans * 1000, "Give the answer in kJ mol⁻¹."]]) }, 3, [`M1 gradient = (${um(y2)} − (${um(y1)})) ÷ (${x2} − ${x1}) = ${um(fmt(grad, 3))} K`, "M1 Ea = −gradient × 8.31", `A1 ${sg(ans)} kJ mol⁻¹`], `Gradient = Δ(ln k) ÷ Δ(1/T) = ${fmt(grad, 3)} K. Ea = −(${fmt(grad, 3)}) × 8.31 = ${sg(ans)} kJ mol⁻¹.`, [{ id: "w", label: "Gradient / K:", answer: rel(grad, 0.03), marks: 1 }])]
      };
    }
    const k1 = Number((2.0e-4 * (p.f + 1)).toPrecision(2));
    const k2 = Number((k1 * Math.exp((Ea / R) * (1 / T1 - 1 / T2))).toPrecision(3));
    const ea2 = (R * Math.log(k2 / k1)) / (1 / T1 - 1 / T2) / 1000;
    const [q, right, wrong, why] = STAB[p.s];
    return {
      stem: `The rate constant of a reaction is ${tex(k1, 1)} at ${T1} K and ${tex(k2, 2)} at ${T2} K (same units). [R = 8.31 J K\\(^{-1}\\) mol\\(^{-1}\\)]`,
      parts: [
        calc("a", "(a)", "Use ln(\\(k_2/k_1\\)) = (\\(E_a\\)/R)(1/\\(T_1\\) − 1/\\(T_2\\)) to calculate the activation energy, in kJ mol\\(^{-1}\\). Give your answer to three significant figures.", { label: "\\(E_a\\) / kJ mol\\(^{-1}\\):", answer: rel(ea2, 0.02), errors: perr(ea2, [[ea2 * 1000, "Give the answer in kJ mol⁻¹."]]) }, 3, [`M1 ln(k₂/k₁) = ${Math.log(k2 / k1).toFixed(3)}`, `M1 1/T₁ − 1/T₂ = ${(1 / T1 - 1 / T2).toExponential(3).replace(/e([-+]\d+)/, (_, e) => ` × 10^${Number(e)}`).replace("^-", "^−")} K⁻¹`, `A1 ${sg(ea2)} kJ mol⁻¹`], `ln(k₂/k₁) = ${Math.log(k2 / k1).toFixed(3)}; 1/T₁ − 1/T₂ = ${(1 / T1 - 1 / T2).toExponential(3)}. Ea = 8.31 × ${Math.log(k2 / k1).toFixed(3)} ÷ ${(1 / T1 - 1 / T2).toExponential(3)} = ${sg(ea2)} kJ mol⁻¹.`, [{ id: "w", label: "ln(\\(k_2/k_1\\)):", answer: rel(Math.log(k2 / k1), 0.01), marks: 1 }]),
        pickOne("b", "(b)", q, right, wrong, why)
      ]
    };
  }
};
