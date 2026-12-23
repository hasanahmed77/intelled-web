// Resistivity, drift velocity and potential along a wire (pattern catalogue: content/ial-physics/analysis/patterns/resistivity-and-charge-carriers.md). Unit 2, spec 2G.
import type { QuestionContent } from "@/features/content/template";
import { An, E_CHARGE, an, calc, errors, explain, fmt, lettered, pickOne, pr, qty, sf, sig, tied, type Pattern, type Point } from "./common";

const OHM = ["Ω", "ohm"];
const OHM_M = ["Ω m", "ohm m"];
const MS = ["m s⁻¹", "m/s"];

const METALS = [
  { name: "copper", rho: 1.7e-8, n: 8.5e28 },
  { name: "aluminium", rho: 2.8e-8, n: 1.8e29 },
  { name: "nichrome", rho: 1.1e-6, n: 9.0e28 },
  { name: "constantan", rho: 4.9e-7, n: 8.0e28 }
];

// ---------------------------------------------------------------------------
// RC1 · Resistivity (core practical 7)
// ---------------------------------------------------------------------------

type RC1 = { m: number; L: number; d: number; w: number; t: number; grad: number };

export const rc1: Pattern<RC1> = {
  pick(rng) {
    return { m: rng.int(0, METALS.length - 1), L: rng.int(20, 200) / 100, d: rng.int(20, 60) / 100, w: rng.int(5, 30), t: rng.int(10, 50) / 100, grad: rng.int(0, 1) };
  },
  build(p, difficulty): QuestionContent {
    const M = METALS[p.m];
    if (difficulty === "easy") {
      const A = Math.PI * ((p.d * 1e-3) / 2) ** 2;
      const R = (M.rho * p.L) / A;
      return {
        stem: `${An(M.name)} ${M.name} wire is ${fmt(p.L)} m long and has a diameter of ${fmt(p.d)} mm. The resistivity of ${M.name} is ${sf(M.rho, 2)} Ω m.`,
        parts: [
          calc("a", "(a)", "Calculate the cross-sectional area of the wire in m².", { label: "Area:", answer: qty(A, ["m²", "m^2"], { sf: 3 }), errors: errors(A, ["m²", "m^2"], [[Math.PI * (p.d * 1e-3) ** 2, "Use the radius, which is half the diameter."], [Math.PI * (p.d / 2) ** 2, "Change mm to m before squaring."]]) }, 2, ["M1 A = πr² with r = d/2 in m", `A1 ${sf(A, 3)} m²`], `r = ${fmt(p.d / 2)} mm = ${sf((p.d / 2) * 1e-3, 3)} m. A = π × (${sf((p.d / 2) * 1e-3, 3)})² = ${sf(A, 3)} m².`),
          calc("b", "(b)", "Calculate the resistance of the wire.", { label: "Resistance:", answer: qty(R, OHM, { sf: 2 }), errors: errors(R, OHM, [[(M.rho * p.L) / (Math.PI * (p.d * 1e-3) ** 2), "Use the radius in A = πr², not the diameter."], [(M.rho * A) / p.L, "R = ρL/A."]]) }, 2, ["M1 R = ρL/A", `A1 ${pr(R, 2)} Ω`], `R = ${sf(M.rho, 2)} × ${fmt(p.L)} ÷ ${sf(A, 3)} = ${fmt(sig(R, 3))} Ω.`)
        ]
      };
    }
    if (difficulty === "medium") {
      // a strip of width w mm and thickness t mm
      const A = p.w * 1e-3 * p.t * 1e-3;
      const R = (M.rho * p.L) / A;
      const Rr = sig(R, 3);
      const rho = (Rr * A) / p.L;
      return {
        stem: `A thin metal strip is ${fmt(p.L)} m long, ${p.w} mm wide and ${fmt(p.t)} mm thick. Its resistance is ${Rr < 0.01 ? sf(Rr, 3) : fmt(Rr)} Ω.`,
        parts: [
          calc("a", "(a)", "Calculate the resistivity of the metal.", { label: "Resistivity:", answer: qty(rho, OHM_M, { sf: 2 }), errors: errors(rho, OHM_M, [[(Rr * p.w * p.t) / p.L, "Change mm to m for the width and thickness."], [(Rr * p.L) / A, "ρ = RA/L."]]) }, 3, ["M1 A = width × thickness in m²", "M1 ρ = RA/L", `A1 ${sf(rho, 2)} Ω m`], `A = ${sf(p.w * 1e-3, 2)} × ${sf(p.t * 1e-3, 2)} = ${sf(A, 3)} m². ρ = ${sf(Rr, 3)} × ${sf(A, 3)} ÷ ${fmt(p.L)} = ${sf(rho, 3)} Ω m.`),
          pickOne("b", "(b)", "Another strip of the same metal is twice as long and twice as wide (same thickness). How does its resistance compare?", "It is the same.", [["It is twice as large.", "R = ρL/A: doubling L doubles R, but doubling A halves it."], ["It is four times as large.", "Doubling the width doubles the area, which halves R."]], "R = ρL/A: 2L and 2A cancel.")
        ]
      };
    }
    // hard: gradient of an R–L graph
    const d = p.d * 1e-3;
    const A = Math.PI * (d / 2) ** 2;
    const g = sig(M.rho / A, 3);
    const rho = g * A;
    return {
      stem: `A student measures the resistance R of different lengths L of a wire with a diameter of ${fmt(p.d)} mm (measured with a micrometer). The graph of R against L is a straight line through the origin with a gradient of ${fmt(g)} Ω m⁻¹. Resistivities: ${METALS.map((x) => `${x.name} ${sf(x.rho, 2)} Ω m`).join("; ")}.`,
      parts: lettered([
        calc("a", "(a)", "Calculate the resistivity of the metal.", { label: "Resistivity:", answer: qty(rho, OHM_M, { sf: 2 }), errors: errors(rho, OHM_M, [[g * Math.PI * d ** 2, "Use the radius in A = πr², not the diameter."], [g / A, "Resistivity = gradient × area (R = ρL/A, so gradient = ρ/A)."]]) }, 3, ["M1 gradient = ρ/A", "M1 A = πd²/4", `A1 ${sf(rho, 2)} Ω m`], `A = π × (${sf(d / 2, 3)})² = ${sf(A, 3)} m². ρ = ${fmt(g)} × ${sf(A, 3)} = ${sf(rho, 3)} Ω m.`),
        pickOne("b", "(b)", "Which metal is the wire made of?", M.name[0].toUpperCase() + M.name.slice(1), METALS.filter((x) => x !== M).map((x) => [x.name[0].toUpperCase() + x.name.slice(1), `Its resistivity (${sf(x.rho, 2)} Ω m) doesn't match.`] as [string, string]), `ρ = ${sf(rho, 2)} Ω m, which matches ${M.name}.`),
        pickOne("c", "(c)", "Why does the student measure the diameter at several places along the wire and take the mean?", "The wire may not be the same thickness all along, and the mean reduces random error.", [["To find the length of the wire.", "The diameter is measured to work out the cross-sectional area."], ["Because the micrometer has a zero error.", "Repeating doesn't remove a zero error, which is systematic."]], "The diameter may vary along the wire; averaging several readings reduces the effect of random errors (and of a non-uniform wire).")
      ])
    };
  }
};

// ---------------------------------------------------------------------------
// RC2 · Drift velocity, I = nqvA
// ---------------------------------------------------------------------------

export const THINNER: Point[] = [
  { id: "same", text: "The current is the same in every part of the wire, because the parts are in series", accept: [["current", "same|equal|constant|doesn't change|does not change|unchanged"], ["series"]], reject: [[`${tied(["current"], "up")}|${tied(["current"], "down")}|current is bigger in the thin|current is smaller in the thin|less current in the thin|more current in the thin`]] },
  { id: "faster", text: "In the thinner part the area A is smaller, so the electrons' drift velocity is larger (I = nqvA)", accept: [[tied(["drift velocity", "drift speed", "speed of the electrons", "electrons' speed", "velocity of the electrons", "electron speed", "electron velocity"], "up")], ["electrons move faster|electrons travel faster|electrons drift faster|electrons go faster"]], reject: [[`${tied(["drift velocity", "drift speed", "speed of the electrons", "electrons' speed", "velocity of the electrons", "electron speed"], "down")}|electrons move slower|electrons move more slowly|electrons drift more slowly|electrons slow down`]] },
  { id: "hotter", text: "The thinner part has a larger resistance, so more power is dissipated there and it gets hotter", accept: [[`${tied(["resistance", "power", "heating", "energy transferred"], "up")}|more heat`]], reject: [[`${tied(["resistance", "power", "heating"], "down")}|less heat|cooler|colder|heats up less`]] }
];

type RC2 = { m: number; I: number; d: number; ratio: number };

export const rc2: Pattern<RC2> = {
  pick(rng) {
    return { m: rng.int(0, 1), I: rng.int(5, 50) / 10, d: rng.int(5, 20) / 10, ratio: rng.int(2, 3) };
  },
  build(p, difficulty): QuestionContent {
    const M = METALS[p.m];
    const A = Math.PI * ((p.d * 1e-3) / 2) ** 2;
    const v = p.I / (M.n * E_CHARGE * A);
    const stem = `${an(M.name) === "an" ? "An" : "A"} ${M.name} wire of diameter ${fmt(p.d)} mm carries a current of ${fmt(p.I)} A. The number of free electrons per m³ in ${M.name} is ${sf(M.n, 2)}. e = ${sf(E_CHARGE, 3)} C.`;
    const drift = calc("a", "(a)", "Calculate the drift velocity of the electrons in mm s⁻¹.", { label: "Drift velocity:", answer: qty(v * 1000, ["mm s⁻¹", "mm/s"], { sf: 2 }), errors: errors(v * 1000, ["mm s⁻¹", "mm/s"], [[(p.I / (M.n * E_CHARGE * Math.PI * (p.d * 1e-3) ** 2)) * 1000, "Use the radius, half the diameter, in A = πr²."]]) }, 3, ["M1 A = πr²", "M1 v = I/nqA", `A1 ${pr(v * 1000, 2)} mm s⁻¹`], `A = ${sf(A, 3)} m². v = ${fmt(p.I)} ÷ (${sf(M.n, 2)} × ${sf(E_CHARGE, 3)} × ${sf(A, 3)}) = ${sf(v, 3)} m s⁻¹ = ${fmt(sig(v * 1000, 3))} mm s⁻¹.`);
    if (difficulty === "easy") return { stem, parts: [drift, pickOne("b", "(b)", "Why does a lamp light almost at once when it is switched on, even though the drift velocity is so small?", "All the free electrons in the circuit start to drift at the same time.", [["The electrons travel from the switch to the lamp very quickly.", "Each electron moves only a tiny distance; the electric field is set up around the circuit almost at once."], ["The current flows only in the lamp.", "The current is the same all round a series circuit."]], "The electric field is set up all round the circuit almost instantly, so free electrons everywhere start drifting together.")] };
    const v2 = v * p.ratio ** 2;
    const compare = calc("b", "(b)", `The wire is joined in series to ${an(M.name)} ${M.name} wire with ${p.ratio === 2 ? "half" : "a third of"} the diameter. Calculate the drift velocity in the thinner wire in mm s⁻¹.`, { label: "Drift velocity:", answer: qty(v2 * 1000, ["mm s⁻¹", "mm/s"], { sf: 2 }), errors: errors(v2 * 1000, ["mm s⁻¹", "mm/s"], [[v * p.ratio * 1000, `Area ∝ d², so ${p.ratio === 2 ? "half" : "a third of"} the diameter gives 1/${p.ratio ** 2} of the area.`], [(v / p.ratio ** 2) * 1000, "Same current, smaller area: the drift velocity is larger."]]) }, 2, ["M1 v ∝ 1/A ∝ 1/d² (same I, n, q)", `A1 ${pr(v2 * 1000, 2)} mm s⁻¹`], `Same current; area is 1/${p.ratio ** 2}, so v is ${p.ratio ** 2} times larger: ${fmt(sig(v2 * 1000, 3))} mm s⁻¹.`);
    if (difficulty === "medium") return { stem, parts: [drift, compare] };
    return {
      stem: `${an(M.name) === "an" ? "An" : "A"} ${M.name} wire has a short section that is thinner than the rest. A current flows through the wire.`,
      parts: lettered([{ ...compare, stem: `The main wire has a diameter of ${fmt(p.d)} mm and carries ${fmt(p.I)} A; the drift velocity in it is ${fmt(sig(v * 1000, 3))} mm s⁻¹. The thin section has ${p.ratio === 2 ? "half" : "a third of"} that diameter. Calculate the drift velocity in the thin section in mm s⁻¹.` }, explain("a", "(a)", "Explain why the thinner section gets hotter than the rest of the wire. Refer to I = nqvA.", THINNER, 3, "The current is the same all along the wire because the parts are in series. In the thinner section A is smaller, so the electrons' drift velocity is larger. The thinner section also has a larger resistance, so more power (I²R) is dissipated there and it gets hotter."), pickOne("b", "(b)", "A semiconductor and a metal wire of the same size carry the same current. In which is the drift velocity larger, and why?", "The semiconductor, because it has far fewer charge carriers per m³.", [["The metal, because it has more charge carriers per m³.", "v = I/nqA: a larger n gives a smaller v."], ["They are the same, because the current is the same.", "v also depends on n, which is far smaller in a semiconductor."]], "v = I/(nqA): with much smaller n, the semiconductor's carriers must drift much faster.")])
    };
  }
};

// ---------------------------------------------------------------------------
// RC3 · Potential along a uniform wire
// ---------------------------------------------------------------------------

type RC3 = { V: number; L: number; x: number; Rw: number; Rs: number };

export const rc3: Pattern<RC3> = {
  pick(rng) {
    return { V: rng.int(2, 12), L: 100, x: rng.int(10, 90), Rw: rng.int(2, 10), Rs: rng.int(1, 10) };
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      return {
        stem: `A uniform resistance wire 1.00 m long has a p.d. of ${p.V} V across its ends.`,
        parts: [
          calc("a", "(a)", "Calculate the p.d. across half of the wire.", { label: "p.d.:", answer: qty(p.V / 2, ["V"], { sf: 2 }), errors: errors(p.V / 2, ["V"], [[p.V * 2, "Half the length has half the resistance, so half the p.d."]]) }, 1, [`B1 ${pr(p.V / 2, 2)} V`], `The p.d. is shared in proportion to length: ${p.V} ÷ 2 = ${fmt(p.V / 2)} V.`),
          calc("b", "(b)", `Calculate the p.d. across ${p.x} cm of the wire.`, { label: "p.d.:", answer: qty((p.V * p.x) / 100, ["V"], { sf: 2 }), errors: errors((p.V * p.x) / 100, ["V"], [[(p.V * (100 - p.x)) / 100, `That is the p.d. across the other ${100 - p.x} cm.`]]) }, 1, [`B1 ${pr((p.V * p.x) / 100, 2)} V`], `V = ${p.V} × ${p.x}/100 = ${fmt(sig((p.V * p.x) / 100, 3))} V.`)
        ]
      };
    }
    // the wire (resistance Rw) in series with a resistor Rs on a supply V
    const Vw = (p.V * p.Rw) / (p.Rw + p.Rs);
    const Vx = (Vw * p.x) / 100;
    const stem = `A uniform resistance wire 1.00 m long, of resistance ${p.Rw} Ω, is connected in series with ${an(p.Rs)} ${p.Rs} Ω resistor to ${an(p.V)} ${p.V} V supply of negligible internal resistance.`;
    const across = calc("a", "(a)", "Calculate the p.d. across the whole wire.", { label: "p.d.:", answer: qty(Vw, ["V"], { sf: 2 }), errors: errors(Vw, ["V"], [[p.V, `The ${p.Rs} Ω resistor takes part of the supply p.d.`], [p.V - Vw, `That is the p.d. across the ${p.Rs} Ω resistor.`]]) }, 2, ["M1 V = V(supply) × R(wire)/R(total)", `A1 ${pr(Vw, 2)} V`], `V = ${p.V} × ${p.Rw}/(${p.Rw} + ${p.Rs}) = ${fmt(sig(Vw, 3))} V.`);
    const part = calc("b", "(b)", `A voltmeter is connected between one end of the wire and a point ${p.x} cm along it. Calculate its reading.`, { label: "Reading:", answer: qty(Vx, ["V"], { sf: 2 }), errors: errors(Vx, ["V"], [[(p.V * p.x) / 100, "Only the wire's share of the supply p.d. is spread along it."]]) }, 2, ["M1 p.d. ∝ length", `A1 ${pr(Vx, 2)} V`], `V = ${fmt(sig(Vw, 3))} × ${p.x}/100 = ${fmt(sig(Vx, 3))} V.`);
    if (difficulty === "medium") return { stem, parts: [across, part] };
    return {
      stem,
      parts: lettered([across, part, pickOne("c", "(c)", `The ${p.Rs} Ω resistor is replaced by one with a larger resistance. What happens to the voltmeter reading?`, "It decreases.", [["It increases.", "A larger series resistor takes a bigger share of the supply p.d., leaving less for the wire."], ["It stays the same.", "The wire's share of the p.d. depends on the other resistance in series."]], "The wire gets a smaller share of the p.d., so every point along it has a smaller p.d. from the end.")])
    };
  }
};
