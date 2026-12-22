// Potential dividers, e.m.f. and internal resistance, thermistors and LDRs (pattern catalogue: content/ial-physics/analysis/patterns/potential-dividers-and-emf.md). Unit 2, spec 2H.
import type { QuestionContent } from "@/features/content/template";
import { an, calc, errors, explain, fmt, lettered, pickOne, pr, qty, sig, tied, type Pattern, type Point } from "./common";

const OHM = ["Ω", "ohm"];
const R_SET = [100, 220, 330, 470, 680, 1000, 1500, 2200, 3300, 4700];
const k = (r: number) => (r >= 1000 ? `${fmt(r / 1000)} kΩ` : `${r} Ω`);

// ---------------------------------------------------------------------------
// PD1 · Potential dividers
// ---------------------------------------------------------------------------

type PD1 = { V: number; R1: number; R2: number; Rt: number; trip: number };

export const pd1: Pattern<PD1> = {
  pick(rng) {
    return { V: [5, 6, 9, 12][rng.int(0, 3)], R1: R_SET[rng.int(0, 9)], R2: R_SET[rng.int(0, 9)], Rt: rng.int(5, 60) * 100, trip: rng.int(20, 40) / 10 };
  },
  accept: (p) => p.R1 !== p.R2,
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const Vout = (p.V * p.R2) / (p.R1 + p.R2);
      return {
        stem: `Two resistors, ${k(p.R1)} and ${k(p.R2)}, are connected in series across ${an(p.V)} ${p.V} V supply of negligible internal resistance. The output is taken across the ${k(p.R2)} resistor.`,
        parts: [
          calc("a", "(a)", "Calculate the output p.d.", { label: "Output:", answer: qty(Vout, ["V"], { sf: 2 }), errors: errors(Vout, ["V"], [[(p.V * p.R1) / (p.R1 + p.R2), `That is the p.d. across the ${k(p.R1)} resistor.`], [(p.V * p.R2) / p.R1, "V(out) = V × R₂/(R₁ + R₂): divide by the total resistance."]]) }, 2, ["M1 V(out) = V × R₂/(R₁ + R₂)", `A1 ${pr(Vout, 2)} V`], `V(out) = ${p.V} × ${p.R2}/(${p.R1} + ${p.R2}) = ${fmt(sig(Vout, 3))} V.`),
          pickOne("b", "(b)", `The ${k(p.R2)} resistor is replaced by one with a larger resistance. What happens to the output p.d.?`, "It increases.", [["It decreases.", "The larger resistor takes a larger share of the supply p.d."], ["It stays the same.", "The share of the p.d. depends on the ratio of the resistances."]], "In a potential divider the larger resistance takes the larger share of the p.d.")
        ]
      };
    }
    // thermistor (NTC) in series with fixed R1; output across the fixed resistor
    const Vout = (p.V * p.R1) / (p.R1 + p.Rt);
    const stem = `An NTC thermistor and a ${k(p.R1)} fixed resistor are connected in series across ${an(p.V)} ${p.V} V supply of negligible internal resistance. The output is taken across the fixed resistor. At a certain temperature the thermistor's resistance is ${k(p.Rt)}.`;
    const out = calc("a", "(a)", "Calculate the output p.d. at this temperature.", { label: "Output:", answer: qty(Vout, ["V"], { sf: 2 }), errors: errors(Vout, ["V"], [[(p.V * p.Rt) / (p.R1 + p.Rt), "That is the p.d. across the thermistor; the output is across the fixed resistor."]]) }, 2, ["M1 V(out) = V × R/(R + R(thermistor))", `A1 ${pr(Vout, 2)} V`], `V(out) = ${p.V} × ${p.R1}/(${p.R1} + ${p.Rt}) = ${fmt(sig(Vout, 3))} V.`);
    const warm = pickOne("b", "(b)", "The temperature rises. What happens to the output p.d.?", "It increases.", [["It decreases.", "An NTC thermistor's resistance falls as it warms, so the fixed resistor gets a larger share of the p.d."], ["It stays the same.", "The thermistor's resistance changes with temperature."]], "Warmer, so the thermistor's resistance falls; the fixed resistor takes a bigger share: V(out) rises.");
    if (difficulty === "medium") return { stem, parts: [out, warm] };
    const on = Vout >= p.trip;
    // resistance of the thermistor at which the output equals the trip voltage
    const Rtrip = p.R1 * (p.V / p.trip - 1);
    return {
      stem: `${stem} A fan switches on when the output p.d. is ${fmt(p.trip)} V or more.`,
      parts: lettered([
        out,
        pickOne("b", "(b)", "Is the fan on at this temperature?", on ? "Yes, because the output is at or above the switching p.d." : "No, because the output is below the switching p.d.", [[on ? "No, because the output is below the switching p.d." : "Yes, because the output is at or above the switching p.d.", `Compare ${fmt(sig(Vout, 3))} V with ${fmt(p.trip)} V.`]], `${fmt(sig(Vout, 3))} V is ${on ? "at or above" : "below"} ${fmt(p.trip)} V.`),
        calc("c", "(c)", "Calculate the thermistor's resistance when the fan just switches on.", { label: "Resistance:", answer: qty(Rtrip, OHM, { sf: 2 }), errors: errors(Rtrip, OHM, [[p.R1 * (p.trip / (p.V - p.trip)), "The fixed resistor has the output p.d.; the thermistor has the rest: R(th)/R = (V − V(out))/V(out)."]]) }, 2, ["M1 p.d. across thermistor = supply − output", `A1 ${pr(Rtrip, 2)} Ω`], `The thermistor has ${p.V} − ${fmt(p.trip)} = ${fmt(sig(p.V - p.trip, 3))} V. R(th) = ${p.R1} × ${fmt(sig(p.V - p.trip, 3))}/${fmt(p.trip)} = ${fmt(sig(Rtrip, 3))} Ω.`)
      ])
    };
  }
};

// ---------------------------------------------------------------------------
// PD2 · E.m.f. and internal resistance (core practical 8)
// ---------------------------------------------------------------------------

type PD2 = { E: number; r: number; R: number; I1: number; I2: number };

export const pd2: Pattern<PD2> = {
  pick(rng) {
    return { E: rng.int(12, 95) / 10, r: rng.int(2, 30) / 10, R: rng.int(2, 30), I1: rng.int(1, 4) / 10, I2: rng.int(6, 12) / 10 };
  },
  accept: (p) => p.E - p.I2 * p.r > 0.3,
  build(p, difficulty): QuestionContent {
    const emf = pickOne("a", "(a)", "What is meant by the e.m.f. of a cell?", "The energy transferred to each coulomb of charge that passes through the cell", [["The energy wasted per coulomb inside the cell", "That is the lost volts (Ir)."], ["The p.d. across the terminals when a current flows", "That is the terminal p.d., which is less than the e.m.f. when there is a current."], ["The total charge the cell can supply", "That is the cell's capacity, measured in coulombs or A h."]], "E.m.f. is the energy given to each coulomb of charge by the cell (J C⁻¹).");
    if (difficulty === "easy") {
      const Ie = sig(p.E / (p.R + p.r), 2);
      const lost = Ie * p.r;
      return {
        stem: `A cell of e.m.f. ${fmt(p.E)} V and internal resistance ${fmt(p.r)} Ω supplies a current of ${fmt(Ie)} A.`,
        parts: [emf, calc("b", "(b)", "Calculate the lost volts.", { label: "Lost volts:", answer: qty(lost, ["V"], { sf: 2 }), errors: errors(lost, ["V"], [[p.E - lost, "That is the terminal p.d.; the lost volts are Ir."]]) }, 1, [`B1 ${pr(lost, 2)} V`], `Lost volts = Ir = ${fmt(Ie)} × ${fmt(p.r)} = ${fmt(sig(lost, 3))} V.`)]
      };
    }
    if (difficulty === "medium") {
      const I = p.E / (p.R + p.r);
      const V = I * p.R;
      return {
        stem: `A battery of e.m.f. ${fmt(p.E)} V and internal resistance ${fmt(p.r)} Ω is connected to ${an(p.R)} ${p.R} Ω resistor.`,
        parts: [
          calc("a", "(a)", "Calculate the current.", { label: "Current:", answer: qty(I, ["A"], { sf: 2 }), errors: errors(I, ["A"], [[p.E / p.R, "Include the internal resistance: I = ε/(R + r)."]]) }, 2, ["M1 ε = I(R + r)", `A1 ${pr(I, 2)} A`], `I = ${fmt(p.E)} ÷ (${p.R} + ${fmt(p.r)}) = ${fmt(sig(I, 3))} A.`),
          calc("b", "(b)", "Calculate the terminal p.d.", { label: "Terminal p.d.:", answer: qty(V, ["V"], { sf: 2 }), errors: errors(V, ["V"], [[I * p.r, "That is the lost volts; the terminal p.d. is IR (= ε − Ir)."]]) }, 1, [`B1 ${pr(V, 2)} V`], `V = IR = ${fmt(sig(I, 3))} × ${p.R} = ${fmt(sig(V, 3))} V.`),
          pickOne("c", "(c)", "A second resistor is connected in parallel with the first. What happens to the terminal p.d.?", "It decreases.", [["It increases.", "Less external resistance means more current, so more lost volts (Ir)."], ["It stays the same.", "The terminal p.d. depends on the current through the internal resistance."]], "More current, more lost volts Ir, so a smaller terminal p.d.")
        ]
      };
    }
    // hard: two readings from a V–I graph
    const V1 = p.E - p.I1 * p.r;
    const V2 = p.E - p.I2 * p.r;
    const v1 = sig(V1, 3);
    const v2 = sig(V2, 3);
    const r = (v1 - v2) / (p.I2 - p.I1);
    const E = v1 + p.I1 * r;
    return {
      stem: `In an experiment to find the e.m.f. ε and internal resistance r of a cell, the terminal p.d. V is measured for different currents I. The best-fit line of V against I passes through (${fmt(p.I1)} A, ${fmt(v1)} V) and (${fmt(p.I2)} A, ${fmt(v2)} V).`,
      parts: lettered([
        calc("a", "(a)", "Calculate the internal resistance of the cell.", { label: "Internal resistance:", answer: qty(r, OHM, { sf: 2 }), errors: errors(r, OHM, Math.abs(v1 / p.I1 - r) > 0.1 * r ? [[v1 / p.I1, "r is minus the gradient of the V–I line, not V/I at one point."]] : []) }, 2, ["M1 gradient = −r", `A1 ${pr(r, 2)} Ω`], `Gradient = (${fmt(v2)} − ${fmt(v1)}) ÷ (${fmt(p.I2)} − ${fmt(p.I1)}) = ${fmt(sig(-r, 3))} Ω, so r = ${fmt(sig(r, 3))} Ω.`),
        calc("b", "(b)", "Calculate the e.m.f. of the cell.", { label: "E.m.f.:", answer: qty(E, ["V"], { sf: 3 }), errors: errors(E, ["V"], [[v1, "The e.m.f. is the intercept on the V axis, where I = 0: ε = V + Ir."]]) }, 2, ["M1 ε = V + Ir (intercept)", `A1 ${pr(E, 3)} V`], `ε = ${fmt(v1)} + ${fmt(p.I1)} × ${fmt(sig(r, 3))} = ${fmt(sig(E, 3))} V.`),
        pickOne("c", "(c)", "Why should the current be switched off between readings?", "So the cell does not warm up, which would change its internal resistance.", [["So the voltmeter can reset to zero.", "A voltmeter doesn't need resetting; the concern is the cell heating up."], ["To stop the e.m.f. from increasing.", "The concern is a change in internal resistance as the cell warms."]], "A large current warms the cell, changing r; switching off between readings keeps r steady.")
      ])
    };
  }
};

// ---------------------------------------------------------------------------
// PD3 · Thermistors and LDRs
// ---------------------------------------------------------------------------

const CARRIER_NOUNS = ["charge carriers", "free electrons", "electrons", "carriers", "conduction electrons", "number of charge carriers", "n"];

export const NTC: Point[] = [
  { id: "released", text: "As the temperature rises, more electrons gain enough energy to be released (more charge carriers)", accept: [[`${tied(CARRIER_NOUNS, "up")}|more charge carriers|more free electrons|more electrons are released|more electrons released|electrons are released|releases more electrons|released`]], reject: [[`${tied(CARRIER_NOUNS, "down")}|fewer charge carriers|fewer free electrons|fewer electrons|less charge carriers`]] },
  { id: "n", text: "So the number of charge carriers per unit volume, n, increases", accept: [[`${tied(["n", "number density", "carrier density", "number of charge carriers per unit volume", "charge carrier density", "number per unit volume"], "up")}|n increases|n is bigger|n gets bigger|larger n|bigger n|greater n|more charge carriers per`]], reject: [[`${tied(["n", "number density", "carrier density"], "down")}|n decreases|smaller n`]] },
  { id: "current", text: "From I = nqvA, the current is larger for the same p.d., so the resistance falls (this outweighs the extra vibration of the lattice)", accept: [[tied(["current"], "up")]], reject: [[`${tied(["current"], "down")}|${tied(["resistance"], "up")}|higher resistance|more resistance`]] }
];

type PD3 = { ldr: number; V: number; R: number; Rd: number; Rl: number };

export const pd3: Pattern<PD3> = {
  pick(rng) {
    return { ldr: rng.int(0, 1), V: [6, 9, 12][rng.int(0, 2)], R: R_SET[rng.int(2, 8)], Rd: rng.int(5, 20) * 1000, Rl: rng.int(1, 9) * 100 };
  },
  build(p, difficulty): QuestionContent {
    const ldr = p.ldr === 1;
    const what = ldr ? "light-dependent resistor (LDR)" : "NTC thermistor";
    const cond = ldr ? "the light gets brighter" : "the temperature rises";
    const dir = pickOne("a", "(a)", `What happens to the resistance of ${an(what)} ${what} when ${cond}?`, "It decreases.", [["It increases.", `${ldr ? "Brighter light" : "A higher temperature"} releases more charge carriers, so the resistance falls.`], ["It stays the same.", `The resistance of ${an(what)} ${what} depends on ${ldr ? "light" : "temperature"}.`]], `More ${ldr ? "light" : "heat"}, more charge carriers, lower resistance.`);
    if (difficulty === "easy") return { stem: "Thermistors and LDRs are made of semiconductors.", parts: [dir, pickOne("b", "(b)", "Which of these uses an NTC thermistor?", "A circuit that turns on a fan when a room gets hot", [["A circuit that turns on a street light when it gets dark", "Darkness is sensed with an LDR."], ["A circuit that limits the current to an LED", "A fixed resistor does that."]], "An NTC thermistor senses temperature.")] };
    const why = explain("b", "(b)", "Explain why the resistance of an NTC thermistor decreases as its temperature increases. Refer to I = nqvA.", NTC, 3, "As the temperature rises, more electrons gain enough energy to be released, so there are more charge carriers. The number of charge carriers per unit volume, n, increases. From I = nqvA, the current is larger for the same p.d., so the resistance falls.");
    if (difficulty === "medium") {
      const Rt = p.Rd / 4;
      const out = (p.V * p.R) / (p.R + Rt);
      return { stem: "Thermistors and LDRs are made of semiconductors.", parts: lettered([dir, why, calc("c", "(c)", `The thermistor, of resistance ${k(Rt)}, is in series with a ${k(p.R)} resistor across ${an(p.V)} ${p.V} V supply of negligible internal resistance. Calculate the p.d. across the fixed resistor.`, { label: "p.d.:", answer: qty(out, ["V"], { sf: 2 }), errors: errors(out, ["V"], [[p.V - out, "That is the p.d. across the thermistor."]]) }, 2, ["M1 V = V(supply) × R/(R + R(thermistor))", `A1 ${pr(out, 2)} V`], `V = ${p.V} × ${p.R}/(${p.R} + ${Rt}) = ${fmt(sig(out, 3))} V.`)]) };
    }
    // an LDR above a fixed resistor; output across the fixed resistor; dark and light resistances
    const dark = (p.V * p.R) / (p.R + p.Rd);
    const light = (p.V * p.R) / (p.R + p.Rl);
    return {
      stem: `An LDR and a ${k(p.R)} fixed resistor are in series across ${an(p.V)} ${p.V} V supply of negligible internal resistance; the output is across the fixed resistor. The LDR's resistance is ${k(p.Rd)} in the dark and ${k(p.Rl)} in bright light.`,
      parts: lettered([
        calc("a", "(a)", "Calculate the output p.d. in the dark.", { label: "Output:", answer: qty(dark, ["V"], { sf: 2 }), errors: errors(dark, ["V"], [[(p.V * p.Rd) / (p.R + p.Rd), "That is the p.d. across the LDR."]]) }, 2, ["M1 V(out) = V × R/(R + R(LDR))", `A1 ${pr(dark, 2)} V`], `V(out) = ${p.V} × ${p.R}/(${p.R} + ${p.Rd}) = ${fmt(sig(dark, 3))} V.`),
        calc("b", "(b)", "Calculate the output p.d. in bright light.", { label: "Output:", answer: qty(light, ["V"], { sf: 2 }), errors: errors(light, ["V"], [[(p.V * p.Rl) / (p.R + p.Rl), "That is the p.d. across the LDR."]]) }, 1, [`B1 ${pr(light, 2)} V`], `V(out) = ${p.V} × ${p.R}/(${p.R} + ${p.Rl}) = ${fmt(sig(light, 3))} V.`),
        pickOne("c", "(c)", "The output is meant to switch on a lamp when it gets dark. What change to the circuit would do that?", "Swap the LDR and the fixed resistor, so the output is across the LDR.", [["Use a larger supply p.d.", "The output would still be highest in bright light."], ["Use a fixed resistor with a smaller resistance.", "The output across the fixed resistor would still rise in bright light, not in the dark."]], "Across the LDR, the output is highest when the LDR's resistance is highest: in the dark.")
      ])
    };
  }
};
