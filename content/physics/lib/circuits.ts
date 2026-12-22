// Circuits (pattern catalogue: content/physics/analysis/patterns/circuits.md). Both papers (spec 2C, 2D).
// Not asked: drawing circuit diagrams or picking symbols (CI1: M-19), plotting and sketching I–V
// graphs (CI5: M-18, M-9) and reading drawn graphs (C-6). Circuits are described in words.
import type { QuestionContent } from "@/features/content/template";
import { fmt, formulaPart, qty, sig, unitBox, type Pattern, type Point } from "./common";
import { calc, errors, explain, matchUp, pickOne, tickOne } from "./parts";

const UP = "increas*|bigger|greater|larger|rises|higher|goes up|more";
const DOWN = "decreas*|smaller|less|lower|falls|reduc*|goes down";

// ---------------------------------------------------------------------------
// CI1 / CI4 · Meters and components
// ---------------------------------------------------------------------------

const COMPONENTS: Array<[string, string]> = [
  ["ammeter", "measures current, connected in series"],
  ["voltmeter", "measures voltage, connected in parallel"],
  ["variable resistor", "changes the current in the circuit"],
  ["diode", "lets current flow in one direction only"],
  ["thermistor", "its resistance falls as it gets hotter"],
  ["light-dependent resistor (LDR)", "its resistance falls in brighter light"],
  ["fuse", "melts if the current is too large"],
  ["LED", "gives out light when current flows in the correct direction"]
];

const METHOD: Point[] = [
  { id: "meters", text: "Connect an ammeter in series and a voltmeter in parallel with the component", accept: [["ammeter", "voltmeter"], ["voltmeter", "parallel|across"], ["ammeter", "series"]] },
  { id: "read", text: "Record the current and the voltage readings", accept: [["record*|measur*|read*|note*|write*", "current|ammeter", "voltage|voltmeter|potential difference"]] },
  { id: "vary", text: "Change the current with a variable resistor (or change the number of cells)", accept: [["variable resistor|number of cells|power supply|power pack|more cells|rheostat|potentiometer"]] },
  { id: "repeat", text: "Repeat to get several pairs of readings and plot a graph (or calculate resistance = voltage ÷ current)", accept: [["repeat*|several|range|different", "reading*|value*|voltage*|measurement*|current*|setting*"], ["plot|graph"], ["resistance", "divid*|v/i|over"]] }
];

type CI1 = { order: number[]; s: number };

const SENSORS = [
  { who: "a street lamp that switches on at night", c: "light-dependent resistor (LDR)", why: "its resistance changes with light level" },
  { who: "a fire alarm that detects a rise in temperature", c: "thermistor", why: "its resistance changes with temperature" },
  { who: "a greenhouse heater control", c: "thermistor", why: "its resistance changes with temperature" },
  { who: "a camera's light meter", c: "light-dependent resistor (LDR)", why: "its resistance changes with light level" },
  { who: "a car's engine temperature gauge", c: "thermistor", why: "its resistance changes with temperature" }
];
const TESTED = ["a filament lamp", "a fixed resistor", "a diode", "a length of wire", "a heater coil"];

export const ci1: Pattern<CI1> = {
  pick(rng) {
    return { order: rng.shuffle([0, 1, 2, 3, 4, 5, 6, 7]).slice(0, 4), s: rng.int(0, 4) };
  },
  build(p, difficulty): QuestionContent {
    const s = SENSORS[p.s];
    if (difficulty === "easy") {
      return {
        stem: "Electric circuits are built from different components.",
        parts: [
          matchUp("a", "(a)", "Draw one line from each component to its description.", p.order.map((i) => COMPONENTS[i]), 3, "Ammeters go in series and voltmeters in parallel. Thermistors respond to temperature and LDRs to light."),
          pickOne("b", "(b)", `Which component would be used as the sensor in ${s.who}?`, s.c, [
            [s.c === "thermistor" ? "light-dependent resistor (LDR)" : "thermistor", s.c === "thermistor" ? "An LDR responds to light, not temperature." : "A thermistor responds to temperature, not light."],
            ["diode", "A diode only controls the direction of the current."],
            ["fuse", "A fuse is a safety device."]
          ], `A ${s.c} is used because ${s.why}.`)
        ]
      };
    }
    const T = TESTED[p.s];
    const A = 1 + p.order[0] / 4;
    const V = 2 + p.order[1];
    return {
      stem: `A student wants to find out how changing the voltage across ${T} affects its current.`,
      parts: [
        explain("a", "(a)", "Describe the method the student should use.", METHOD, 4, "Put an ammeter in series and a voltmeter across the component. Use a variable resistor to change the current, record both readings each time, and repeat for a range of values."),
        calc("b", "(b)", `At one setting the voltage is ${fmt(V)} V and the current is ${fmt(A)} A. Calculate the resistance of the component.`, { label: "Resistance:", answer: qty(V / A, ["Ω"], { sf: 2 }), errors: errors(V / A, ["Ω"], [[V * A, "Resistance is voltage divided by current."], [A / V, "Resistance is voltage divided by current."]]) }, 2, [`M1 for ${fmt(V)} ÷ ${fmt(A)}`, `A1 for ${fmt(sig(V / A, 2))} Ω`], `R = V ÷ I = ${fmt(V)} ÷ ${fmt(A)} = ${fmt(sig(V / A, 3))} Ω.`)
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// CI2 · V = IR, series and parallel rules
// ---------------------------------------------------------------------------

type CI2 = { I: number; R1: number; R2: number; V: number; kind: boolean; drop: number };

export const ci2: Pattern<CI2> = {
  pick(rng) {
    return { I: rng.int(2, 30), R1: rng.int(2, 24), R2: rng.int(2, 24), V: rng.pick([3, 4.5, 6, 9, 12]), kind: rng.bool(), drop: rng.int(16, 24) };
  },
  accept: (p) => p.R1 !== p.R2,
  build(p, difficulty): QuestionContent {
    const f = formulaPart("a", "(a)", "voltage");
    if (difficulty === "easy") {
      const I = p.I / 10;
      const V = I * p.R1;
      return p.kind
        ? { stem: `The current in a ${p.R1} Ω resistor is ${fmt(I)} A.`, parts: [f, calc("b", "(b)", "Calculate the voltage across the resistor.", { label: "Voltage:", answer: qty(V, ["V"], { sf: 3 }), errors: errors(V, ["V"], [[p.R1 / I, "Voltage is current multiplied by resistance."]]) }, 2, [`M1 for ${fmt(I)} × ${p.R1}`, `A1 for ${fmt(V)} V`], `V = I × R = ${fmt(I)} × ${p.R1} = ${fmt(V)} V.`)] }
        : { stem: `The voltage across a resistor is ${fmt(V)} V. The current in it is ${fmt(I)} A.`, parts: [f, calc("b", "(b)", "Calculate the resistance of the resistor.", { label: "Resistance:", answer: qty(p.R1, ["Ω"]), errors: errors(p.R1, ["Ω"], [[V * I, "Divide the voltage by the current."], [I / V, "Divide the voltage by the current."]]) }, 2, [`M1 for ${fmt(V)} ÷ ${fmt(I)}`, `A1 for ${p.R1} Ω`], `R = V ÷ I = ${fmt(V)} ÷ ${fmt(I)} = ${p.R1} Ω.`)] };
    }
    if (difficulty === "medium") {
      if (p.kind) {
        const R = p.R1 + p.R2;
        const I = p.V / R;
        return {
          stem: `A ${p.R1} Ω resistor and a ${p.R2} Ω resistor are connected in series with a ${fmt(p.V)} V battery.`,
          parts: [
            calc("a", "(a)", "Calculate the current in the circuit.", { label: "Current:", answer: qty(I, ["A"], { sf: 2 }), errors: errors(I, ["A"], [[p.V / p.R1, "Use the total resistance of both resistors."], [p.V / p.R2, "Use the total resistance of both resistors."]]) }, 3, [`M1 for total resistance = ${p.R1} + ${p.R2} = ${R} Ω (the total box)`, `M1 for ${fmt(p.V)} ÷ ${R}`, `A1 for ${fmt(sig(I, 2))} A (−1 for a power-of-ten error)`], `In series, resistances add: ${R} Ω. I = V ÷ R = ${fmt(p.V)} ÷ ${R} = ${fmt(sig(I, 3))} A.`, [{ id: "r", label: "Total resistance:", answer: qty(R, ["Ω"]), marks: 1 }]),
            pickOne("b", "(b)", "Which statement about this circuit is correct?", "the current is the same in both resistors", [["the larger resistor has the smaller current", "In series there is one path, so the current is the same everywhere."], ["the voltage is the same across both resistors", "The voltage is shared: the larger resistance gets the larger share."], ["the current is used up as it goes round", "Current is the same all the way round a series circuit."]], "A series circuit has only one path, so the current is the same at every point.")
          ]
        };
      }
      const I1 = p.V / p.R1;
      const I2 = p.V / p.R2;
      return {
        stem: `A ${p.R1} Ω resistor and a ${p.R2} Ω resistor are connected in parallel with a ${fmt(p.V)} V battery.`,
        parts: [
          pickOne("a", "(a)", `What is the voltage across the ${p.R2} Ω resistor?`, `${fmt(p.V)} V`, [[`${fmt(p.V / 2)} V`, "In parallel, each branch has the full battery voltage."], ["0 V", "Each branch is connected directly across the battery."]], "Components in parallel have the same voltage across them: here, the battery voltage."),
          calc("b", "(b)", "Calculate the current from the battery.", { label: "Current from the battery:", answer: qty(I1 + I2, ["A"], { sf: 2 }), errors: errors(I1 + I2, ["A"], [[p.V / (p.R1 + p.R2), "They are in parallel: find each branch current, then add."], [Math.abs(I1 - I2), "Add the branch currents."]]) }, 4, [`M1 for ${fmt(p.V)} ÷ ${p.R1} = ${fmt(sig(I1, 3))} A (the first box)`, `M1 for ${fmt(p.V)} ÷ ${p.R2} = ${fmt(sig(I2, 3))} A (the second box)`, "M1 for adding the branch currents", `A1 for ${fmt(sig(I1 + I2, 2))} A`], `${fmt(sig(I1, 3))} + ${fmt(sig(I2, 3))} = ${fmt(sig(I1 + I2, 3))} A: the currents add at the junction.`, [{ id: "i1", label: `Current in the ${p.R1} Ω resistor:`, answer: qty(I1, ["A"], { sf: 2 }), marks: 1 }, { id: "i2", label: `Current in the ${p.R2} Ω resistor:`, answer: qty(I2, ["A"], { sf: 2 }), marks: 1 }])
        ]
      };
    }
    // hard: an LED (fixed drop) in series with a resistor
    const V = Math.max(p.V, 4.5);
    const VR = V - p.drop / 10;
    if (p.kind) {
      const R = p.R1 * 50;
      const I = VR / R;
      return {
        stem: `An LED and a ${fmt(R)} Ω resistor are connected in series with a ${fmt(V)} V battery. The voltage across the LED is ${fmt(p.drop / 10)} V.`,
        parts: [
          calc("a", "(a)", "Calculate the voltage across the resistor.", { label: "Voltage:", answer: qty(VR, ["V"], { sf: 3 }), errors: errors(VR, ["V"], [[V + p.drop / 10, "The two voltages add up to the battery voltage."]]) }, 1, [`B1 ${fmt(V)} − ${fmt(p.drop / 10)} = ${fmt(VR)} V`], `In series the voltages add up to the battery's: ${fmt(V)} − ${fmt(p.drop / 10)} = ${fmt(VR)} V.`),
          calc("b", "(b)", "Calculate the current in the LED. Give your answer in mA.", { label: "Current (mA):", answer: qty(I * 1000, ["mA"], { sf: 2 }), errors: errors(I * 1000, ["mA"], [[(V / R) * 1000, "Use the voltage across the resistor, not the battery voltage."]]) }, 3, [`M1 for ${fmt(VR)} ÷ ${fmt(R)}`, `M1 for × 1000`, `A1 for ${fmt(sig(I * 1000, 2))} mA (−1 for a power-of-ten error)`], `I = ${fmt(VR)} ÷ ${fmt(R)} = ${fmt(sig(I, 3))} A = ${fmt(sig(I * 1000, 3))} mA. The LED is in series, so its current is the same.`)
        ]
      };
    }
    const mA = 5 + p.I;
    const R = VR / (mA / 1000);
    return {
      stem: `An LED needs a voltage of ${fmt(p.drop / 10)} V and a current of ${mA} mA. It is connected in series with a resistor and a ${fmt(V)} V battery.`,
      parts: [
        calc("a", "(a)", "Calculate the resistance of the resistor needed.", { label: "Resistance:", answer: qty(R, ["Ω"], { sf: 2 }), errors: errors(R, ["Ω"], [[V / (mA / 1000), "Use the voltage across the resistor: subtract the LED's voltage."], [p.drop / mA * 100, "That uses the LED's voltage, not the resistor's."]]) }, 4, [`M1 for ${fmt(V)} − ${fmt(p.drop / 10)} = ${fmt(VR)} V (the voltage box)`, `M1 for ${mA} mA = ${fmt(mA / 1000)} A`, `M1 for ${fmt(VR)} ÷ ${fmt(mA / 1000)}`, `A1 for ${fmt(sig(R, 2))} Ω (−1 for a power-of-ten error)`], `R = V ÷ I = ${fmt(VR)} ÷ ${fmt(mA / 1000)} = ${fmt(sig(R, 3))} Ω.`, [{ id: "r", label: "Voltage across the resistor:", answer: qty(VR, ["V"], { sf: 3 }), marks: 1 }]),
        pickOne("b", "(b)", "The LED is reversed. What happens to the current?", "it falls to zero", [["it stays the same", "An LED is a diode: it conducts in one direction only."], ["it doubles", "An LED is a diode: it conducts in one direction only."], ["it flows the other way round", "The battery sets the direction, and the reversed LED blocks it."]], "An LED only conducts in one direction, so reversed it blocks the current.")
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// CI3 · Charge, current, energy and voltage
// ---------------------------------------------------------------------------

const USES = ["torch", "electric toothbrush", "portable fan", "handheld game", "radio"];

type CI3 = { u: number; I: number; t: number; V: number; kind: boolean };

export const ci3: Pattern<CI3> = {
  pick(rng) {
    return { u: rng.int(0, 4), I: rng.int(1, 25), t: rng.int(2, 30), V: rng.pick([1.5, 3, 4.5, 6, 9, 12]), kind: rng.bool() };
  },
  build(p, difficulty): QuestionContent {
    const I = p.I / 10;
    const u = USES[p.u];
    if (difficulty === "easy") {
      const t = p.t * 5;
      const Q = I * t;
      return {
        stem: `The current in a ${u} is ${fmt(I)} A for ${t} s.`,
        parts: [
          formulaPart("a", "(a)", "charge"),
          calc("b", "(b)", "Calculate the charge that flows.", { label: "Charge:", answer: qty(Q, ["C"], { sf: 3 }), errors: errors(Q, ["C"], [[t / I, "Charge is current multiplied by time."]]) }, 2, [`M1 for ${fmt(I)} × ${t}`, `A1 for ${fmt(Q)} C`], `Q = I × t = ${fmt(I)} × ${t} = ${fmt(Q)} C.`),
          p.kind
            ? { id: "c", label: "(c)", stem: "Give the unit of charge.", boxes: [{ id: "u", label: "Unit:", answer: unitBox(["C"]) }], rule: { kind: "all", marks: 1 }, markScheme: ["B1 coulomb (C)"], explanation: "Charge is measured in coulombs, C." }
            : pickOne("c", "(c)", "Which particles carry the current in a metal wire?", "electrons", [["protons", "Protons are fixed in the nuclei."], ["neutrons", "Neutrons have no charge."], ["positive ions", "In a solid metal the ions stay in place."]], "Current in a metal is a flow of electrons, which are negatively charged.")
        ]
      };
    }
    const t = p.t * 60;
    const Q = I * t;
    if (difficulty === "medium") {
      return {
        stem: `A ${u} is used for ${p.t} minutes. The current in it is ${fmt(I)} A and the voltage across it is ${fmt(p.V)} V.`,
        parts: [
          calc("a", "(a)", "Calculate the charge that flows.", { label: "Charge:", answer: qty(Q, ["C"], { sf: 3 }), errors: errors(Q, ["C"], [[I * p.t, "Change the time to seconds: × 60."]]) }, 3, [`B1 for ${p.t} × 60 = ${fmt(t)} s (the time box)`, `M1 for ${fmt(I)} × ${fmt(t)}`, `A1 for ${fmt(Q)} C`], `Q = I × t = ${fmt(I)} × ${fmt(t)} = ${fmt(Q)} C.`, [{ id: "t", label: "Time in seconds:", answer: qty(t, ["s"], { pot: false }), marks: 1 }]),
          p.kind
            ? explain("b", "(b)", "State what is meant by voltage.", [{ id: "energy", text: "Voltage is the energy transferred per unit charge (for each coulomb)", accept: [["energy", "per unit charge|per coulomb|each coulomb|for each coulomb|per unit of charge|every coulomb|unit charge|divided by charge"]] }], 1, "Voltage is the energy transferred per unit charge: 1 V = 1 J/C.")
            : explain("b", "(b)", "State what is meant by electric current.", [{ id: "rate", text: "Current is the rate of flow of charge (charge flowing each second)", accept: [["charge*|electron*", "rate|per second|each second|every second|per unit time|flow*"]] }], 1, "Current is the rate of flow of charge: 1 A = 1 C/s."),
          calc("c", "(c)", "Calculate the energy transferred. Use energy = charge × voltage.", { label: "Energy:", answer: qty(Q * p.V, ["J"], { sf: 2 }), errors: errors(Q * p.V, ["J"], [[Q / p.V, "Multiply the charge by the voltage."]]) }, 2, [`M1 for ${fmt(Q)} × ${fmt(p.V)}`, `A1 for ${fmt(sig(Q * p.V, 3))} J`], `E = Q × V = ${fmt(Q)} × ${fmt(p.V)} = ${fmt(sig(Q * p.V, 3))} J.`)
        ]
      };
    }
    // hard: a battery's stored charge and running time
    const Ah = 1 + p.t / 10;
    const C = Ah * 3600;
    const mA = p.I * 20;
    const hours = (Ah * 1000) / mA;
    return {
      stem: `The rechargeable battery of a ${u} can deliver a current of ${fmt(Ah)} A for one hour before it runs out. Its voltage is ${fmt(p.V)} V.`,
      parts: [
        calc("a", "(a)", "Calculate the total charge the battery can deliver.", { label: "Charge:", answer: qty(C, ["C"], { sf: 2 }), errors: errors(C, ["C"], [[Ah * 60, "One hour is 3600 s."]]) }, 2, [`M1 for ${fmt(Ah)} × 3600`, `A1 for ${fmt(C)} C`], `Q = I × t = ${fmt(Ah)} × 3600 = ${fmt(C)} C.`),
        calc("b", "(b)", "Calculate the energy the battery can transfer. Use energy = charge × voltage.", { label: "Energy:", answer: qty(C * p.V, ["J"], { sf: 2 }), errors: errors(C * p.V, ["J"], [[C / p.V, "Multiply the charge by the voltage."]]) }, 2, [`M1 for ${fmt(C)} × ${fmt(p.V)}`, `A1 for ${fmt(sig(C * p.V, 2))} J`], `E = Q × V = ${fmt(C)} × ${fmt(p.V)} = ${fmt(sig(C * p.V, 3))} J.`),
        calc("c", "(c)", `The ${u} takes a current of ${mA} mA. Calculate how many hours it can run on a full battery.`, { label: "Time (hours):", answer: qty(hours, ["h"], { sf: 2 }), errors: errors(hours, ["h"], [[mA / (Ah * 1000), "Divide the charge by the current."]]) }, 3, [`M1 for ${mA} mA = ${fmt(mA / 1000)} A`, `M1 for ${fmt(C)} ÷ ${fmt(mA / 1000)} = ${fmt(sig(C / (mA / 1000), 3))} s, or ${fmt(Ah)} ÷ ${fmt(mA / 1000)}`, `A1 for ${fmt(sig(hours, 2))} hours`], `t = Q ÷ I = ${fmt(C)} ÷ ${fmt(mA / 1000)} s = ${fmt(sig(hours, 3))} hours.`)
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// CI5 · Current–voltage graphs (described in words)
// ---------------------------------------------------------------------------

const SHAPES: Array<[string, string]> = [
  ["a straight line through the origin", "fixed resistor at constant temperature"],
  ["a curve that gets less steep as the voltage increases, in both directions", "filament lamp"],
  ["zero current for negative voltages, then a steep rise for positive voltages", "diode"]
];

const LAMP: Point[] = [
  { id: "current", text: "A larger current makes the filament hotter", accept: [["hot*|temperature|heat*|warm*"]] },
  { id: "ions", text: "The metal ions vibrate more, so electrons collide with them more often", accept: [["ion*|atom*|lattice|particle*", "vibrat*|collid*|collision*"], ["electrons", "collid*|collision*"]] },
  { id: "resistance", text: "so the resistance of the filament increases", accept: [["resistance", UP]], reject: [["resistance decreases|resistance stays the same"]] }
];

type CI5 = { v1: number; i1: number; k: number; r: number };

export const ci5: Pattern<CI5> = {
  pick(rng) {
    return { v1: rng.int(1, 4), i1: rng.int(20, 60), k: rng.int(14, 24), r: rng.int(0, 2) };
  },
  build(p, difficulty): QuestionContent {
    const I1 = p.i1 / 100;
    const V2 = p.v1 * 3;
    const I2 = sig((I1 * p.k) / 10, 2);
    const R1 = p.v1 / I1;
    const R2 = V2 / I2;
    if (difficulty === "medium") {
      return {
        stem: `Current is plotted against voltage for three components. For one of them, the current is ${fmt(I1)} A when the voltage is ${p.v1} V.`,
        parts: [
          matchUp("a", "(a)", "Draw one line from each graph's shape to its component.", SHAPES, 2, "A resistor's current is proportional to voltage; a lamp's resistance rises as it heats, so its curve flattens; a diode conducts one way only."),
          calc("b", "(b)", `Calculate the resistance of this component at ${p.v1} V.`, { label: "Resistance:", answer: qty(R1, ["Ω"], { sf: 2 }), errors: errors(R1, ["Ω"], [[p.v1 * I1, "Resistance is voltage divided by current."], [I1 / p.v1, "Resistance is voltage divided by current."]]) }, 2, [`M1 for ${p.v1} ÷ ${fmt(I1)}`, `A1 for ${fmt(sig(R1, 2))} Ω`], `R = V ÷ I = ${p.v1} ÷ ${fmt(I1)} = ${fmt(sig(R1, 3))} Ω.`),
          pickOne("c", "(c)", "What does a straight line through the origin show about current and voltage?", "current is directly proportional to voltage", [["current is inversely proportional to voltage", "Then the current would fall as the voltage rises."], ["the resistance increases with voltage", "On a straight line through the origin, V ÷ I is constant."], ["the current is constant", "The line slopes upwards, so the current changes."]], "A straight line through the origin means direct proportion, so the resistance is constant.")
        ]
      };
    }
    return {
      stem: `In a filament lamp the current is ${fmt(I1)} A when the voltage is ${p.v1} V, and ${fmt(I2)} A when the voltage is ${V2} V.`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: "Calculate the resistance of the lamp at each voltage.",
          boxes: [
            { id: "r1", label: `At ${p.v1} V:`, answer: qty(R1, ["Ω"], { sf: 2, pot: false }) },
            { id: "r2", label: `At ${V2} V:`, answer: qty(R2, ["Ω"], { sf: 2, pot: false }) }
          ],
          rule: { kind: "each", marks: { r1: 1, r2: 1 } },
          markScheme: [`B1 ${p.v1} ÷ ${fmt(I1)} = ${fmt(sig(R1, 3))} Ω`, `B1 ${V2} ÷ ${fmt(I2)} = ${fmt(sig(R2, 3))} Ω`],
          explanation: `R = V ÷ I: ${fmt(sig(R1, 3))} Ω and ${fmt(sig(R2, 3))} Ω.`
        },
        explain("b", "(b)", "Explain why the resistance changes.", LAMP, 3, "The larger current heats the filament. Its ions vibrate more, so electrons collide with them more often and the resistance rises."),
        pickOne("c", "(c)", "Is the current in the lamp directly proportional to the voltage?", "no, because V ÷ I is not constant", [["yes, because both of them increase", "Direct proportion needs V ÷ I to stay the same."], ["yes, because the line passes through the origin", "The line must also be straight."]], "The two resistances are different, so the graph is a curve and the current is not proportional to the voltage.")
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// CI6 · Explaining changes in a circuit
// ---------------------------------------------------------------------------

const LIGHTS: Point[] = [
  { id: "switch", text: "Each lamp can be switched on and off separately", accept: [["switch*|controlled|turned on|turned off", "separately|independent*|individually|own|each|one"]] },
  { id: "fails", text: "If one lamp breaks, the others stay on", accept: [["one|a lamp|a bulb", "breaks|fails|blows|stops|goes out|broken", "others|rest|other", "stay*|still|remain*|continue*|keep*|work*"]] },
  { id: "voltage", text: "Each lamp gets the full supply voltage (so it has full brightness)", accept: [["full|same|230|mains|supply", "voltage|brightness|potential difference"], ["bright*", "full|normal|brighter|same"]] }
];

type CI6 = { V: number; Rf: number; Rs: number; k: number; ldr: boolean; place: number };

export const ci6: Pattern<CI6> = {
  pick(rng) {
    return { V: rng.pick([6, 9, 12]), Rf: rng.int(2, 12) * 100, Rs: rng.int(3, 15) * 200, k: rng.int(3, 6), ldr: rng.bool(), place: rng.int(0, 4) };
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const where = ["a house", "a school corridor", "a shop", "a restaurant", "a garden"][p.place];
      const n = p.k + (p.Rf / 100) % 4;
      return {
        stem: `The ${n} lamps in ${where} are connected in parallel with the supply. The current in each lamp is ${fmt(p.Rs / 5000)} A.`,
        parts: [
          explain("a", "(a)", "Give two advantages of connecting the lamps in parallel instead of in series.", LIGHTS, 2, "In parallel, each lamp has the full supply voltage and its own path, so it can be switched separately and keeps working if another one breaks."),
          calc("b", "(b)", "Calculate the total current from the supply when all the lamps are on.", { label: "Total current:", answer: qty((n * p.Rs) / 5000, ["A"], { sf: 3 }), errors: errors((n * p.Rs) / 5000, ["A"], [[p.Rs / 5000, "Add the currents in all the branches."], [p.Rs / 5000 / n, "The branch currents add up: multiply by the number of lamps."]]) }, 2, [`M1 for ${n} × ${fmt(p.Rs / 5000)}`, `A1 for ${fmt((n * p.Rs) / 5000)} A`], `In parallel the branch currents add: ${n} × ${fmt(p.Rs / 5000)} = ${fmt((n * p.Rs) / 5000)} A.`)
        ]
      };
    }
    const comp = p.ldr ? "light-dependent resistor (LDR)" : "thermistor";
    const short = p.ldr ? "LDR" : "thermistor";
    const change = p.ldr ? "The light gets brighter." : "The thermistor gets hotter.";
    const chain: Point[] = [
      { id: "resistance", text: `The resistance of the ${short} decreases`, accept: [["resistance", DOWN]], reject: [["resistance increases|resistance goes up|resistance rises"]] },
      { id: "current", text: "so the current in the circuit increases", accept: [["current", UP]], reject: [["current decreases|current falls|current goes down"]] },
      { id: "fixed", text: "The voltage across the fixed resistor increases", accept: [["voltage|potential difference|v = ir|v=ir", UP, "fixed|resistor"]] },
      { id: "share", text: `The voltage across the ${short} decreases, because the two voltages add up to the battery voltage`, accept: [["voltage|potential difference|share", DOWN, `${short}|share`], ["voltages|voltage", "add*|total|sum|share*"]] }
    ];
    const stem = `A ${fmt(p.Rf)} Ω fixed resistor and a ${comp} are connected in series with a ${p.V} V battery.`;
    if (difficulty === "medium") {
      return {
        stem,
        parts: [
          explain("a", "(a)", `${change} Explain what happens to the current in the circuit.`, chain.slice(0, 2), 2, `The resistance of the ${short} falls, so the total resistance falls and the current rises (I = V ÷ R).`),
          calc("b", "(b)", `At one moment the resistance of the ${short} is ${fmt(p.Rs)} Ω. Calculate the current in the circuit.`, { label: "Current:", answer: qty(p.V / (p.Rf + p.Rs), ["A"], { sf: 2 }), errors: errors(p.V / (p.Rf + p.Rs), ["A"], [[p.V / p.Rs, "Use the total resistance of the circuit."], [p.V / p.Rf, "Use the total resistance of the circuit."]]) }, 3, [`M1 for total resistance = ${fmt(p.Rf + p.Rs)} Ω (the total box)`, `M1 for ${p.V} ÷ ${fmt(p.Rf + p.Rs)}`, `A1 for ${fmt(sig(p.V / (p.Rf + p.Rs), 2))} A (−1 for a power-of-ten error)`], `I = V ÷ R = ${p.V} ÷ ${fmt(p.Rf + p.Rs)} = ${fmt(sig(p.V / (p.Rf + p.Rs), 3))} A.`, [{ id: "r", label: "Total resistance:", answer: qty(p.Rf + p.Rs, ["Ω"]), marks: 1 }]),
          pickOne("c", "(c)", `Which component has the larger voltage across it at that moment?`, p.Rs > p.Rf ? `the ${short}` : p.Rs < p.Rf ? "the fixed resistor" : "both have the same voltage", [p.Rs > p.Rf ? ["the fixed resistor", "The larger resistance has the larger share of the voltage."] : [`the ${short}`, p.Rs === p.Rf ? "The two resistances are equal." : "The larger resistance has the larger share of the voltage."], p.Rs === p.Rf ? ["the fixed resistor", "The two resistances are equal."] : ["both have the same voltage", "The voltage is shared in proportion to resistance."]], "The current is the same in both, so the larger resistance has the larger voltage (V = IR).")
        ]
      };
    }
    const total = p.Rf + p.Rs;
    const VR = (p.V * p.Rf) / total;
    return {
      stem,
      parts: [
        calc("a", "(a)", `The resistance of the ${short} is ${fmt(p.Rs)} Ω. Calculate the voltage across the fixed resistor.`, { label: "Voltage across the fixed resistor:", answer: qty(VR, ["V"], { sf: 2 }), errors: errors(VR, ["V"], [[(p.V * p.Rs) / total, `That is the voltage across the ${short}.`]]) }, 4, [`M1 for total resistance = ${fmt(total)} Ω`, `M1 for current = ${p.V} ÷ ${fmt(total)} = ${fmt(sig(p.V / total, 3))} A (the current box)`, `M1 for current × ${fmt(p.Rf)}`, `A1 for ${fmt(sig(VR, 2))} V`], `I = ${p.V} ÷ ${fmt(total)} = ${fmt(sig(p.V / total, 3))} A; V = I × R = ${fmt(sig(VR, 3))} V.`, [{ id: "i", label: "Current:", answer: qty(p.V / total, ["A"], { sf: 2 }), marks: 2 }]),
        explain("b", "(b)", `${change} Explain what happens to the voltage across the ${short}.`, chain, 4, `The ${short}'s resistance falls, so the current rises. V = IR, so the fixed resistor's voltage rises; the two voltages add up to the battery voltage, so the ${short}'s voltage falls.`)
      ]
    };
  }
};
