// Current, resistance and power (pattern catalogue: content/ial-physics/analysis/patterns/current-and-resistance.md). Unit 2, spec 2F.
// I–V characteristics are asked by description (graph reading: M-9).
import type { QuestionContent } from "@/features/content/template";
import { E_CHARGE, an, calc, errors, explain, fmt, lettered, pickOne, plain, pr, qty, sf, sig, tied, type Pattern, type Point } from "./common";

const OHM = ["Ω", "ohm"];

// ---------------------------------------------------------------------------
// CR1 · Charge and current
// ---------------------------------------------------------------------------

type CR1 = { I: number; t: number; V: number; R: number };

export const cr1: Pattern<CR1> = {
  pick(rng) {
    return { I: rng.int(5, 60) / 10, t: rng.int(2, 30), V: rng.int(3, 24), R: rng.int(4, 60) };
  },
  build(p, difficulty): QuestionContent {
    const Q = p.I * p.t * 60;
    const charge = calc("a", "(a)", `A current of ${fmt(p.I)} A flows for ${p.t} minutes. Calculate the charge that passes.`, { label: "Charge:", answer: qty(Q, ["C"], { sf: 3 }), errors: errors(Q, ["C"], [[p.I * p.t, "Change minutes to seconds."], [p.I / (p.t * 60), "Q = It: multiply."]]) }, 2, ["M1 Q = It with t in s", `A1 ${pr(Q, 3)} C`], `Q = ${fmt(p.I)} × ${p.t * 60} = ${fmt(sig(Q, 3))} C.`);
    const N = p.I / E_CHARGE;
    const electrons = calc("b", "(b)", `Calculate the number of electrons passing a point each second when the current is ${fmt(p.I)} A. e = ${sf(E_CHARGE, 3)} C.`, { label: "Electrons per second:", answer: qty(N, ["s⁻¹"], { sf: 2 }), errors: errors(N, ["s⁻¹"], [[p.I * E_CHARGE, "Number = charge per second ÷ charge of one electron."]]) }, 2, ["M1 N = I/e", `A1 ${sf(N, 2)} s⁻¹`], `N = ${fmt(p.I)} ÷ ${sf(E_CHARGE, 3)} = ${sf(N, 3)} per second.`);
    if (difficulty === "easy") return { stem: "Current is the rate of flow of charge.", parts: [charge, pickOne("b", "(b)", "Which is the definition of the coulomb?", "The charge that passes a point when a current of 1 A flows for 1 s", [["The charge on one electron", "The electron's charge is 1.6 × 10⁻¹⁹ C."], ["The energy transferred by 1 A in 1 s", "That is about energy; the coulomb is a unit of charge (A s)."]], "Q = It, so 1 C = 1 A × 1 s.")] };
    if (difficulty === "medium") return { stem: "Current is the rate of flow of charge.", parts: [charge, electrons] };
    const I = p.V / p.R;
    const N2 = I / E_CHARGE;
    return {
      stem: `A resistor of ${p.R} Ω is connected to ${an(p.V)} ${p.V} V supply of negligible internal resistance. e = ${sf(E_CHARGE, 3)} C.`,
      parts: [
        calc("a", "(a)", "Calculate the current in the resistor.", { label: "Current:", answer: qty(I, ["A"], { sf: 2 }), errors: errors(I, ["A"], [[p.V * p.R, "I = V/R."]]) }, 1, [`B1 ${pr(I, 2)} A`], `I = ${p.V} ÷ ${p.R} = ${fmt(sig(I, 3))} A.`),
        calc("b", "(b)", "Calculate the number of electrons that pass through the resistor in one minute.", { label: "Number of electrons:", answer: plain(N2 * 60, 2), errors: [{ match: plain(N2, 2), feedback: "In one minute: multiply by 60 s." }] }, 3, ["M1 Q = It with t = 60 s", "M1 N = Q/e", `A1 ${sf(N2 * 60, 2)}`], `Q = ${fmt(sig(I, 3))} × 60 = ${fmt(sig(I * 60, 3))} C. N = ${fmt(sig(I * 60, 3))} ÷ ${sf(E_CHARGE, 3)} = ${sf(N2 * 60, 3)}.`)
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// CR2 · Resistors in series and parallel, power
// ---------------------------------------------------------------------------

type CR2 = { R1: number; R2: number; R3: number; V: number; I: number };

export const cr2: Pattern<CR2> = {
  pick(rng) {
    const R = [2.2, 3.3, 4.7, 6.8, 10, 12, 15, 22, 33, 47, 68, 100];
    return { R1: R[rng.int(0, 11)], R2: R[rng.int(0, 11)], R3: R[rng.int(0, 11)], V: rng.int(3, 24), I: rng.int(5, 40) / 10 };
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const P = p.I ** 2 * p.R1;
      return {
        stem: `A current of ${fmt(p.I)} A flows through ${an(p.R1)} ${p.R1} Ω resistor.`,
        parts: [
          calc("a", "(a)", "Calculate the power dissipated in the resistor.", { label: "Power:", answer: qty(P, ["W"], { sf: 2 }), errors: errors(P, ["W"], [[p.I * p.R1, "P = I²R: square the current."]]) }, 2, ["M1 P = I²R", `A1 ${pr(P, 2)} W`], `P = ${fmt(p.I)}² × ${p.R1} = ${fmt(sig(P, 3))} W.`),
          calc("b", "(b)", "Calculate the energy transferred in 5 minutes.", { label: "Energy:", answer: qty(P * 300, ["J"], { sf: 2 }), errors: errors(P * 300, ["J"], [[P * 5, "Change minutes to seconds."]]) }, 2, ["M1 W = Pt with t in s", `A1 ${pr(P * 300, 2)} J`], `W = ${fmt(sig(P, 3))} × 300 = ${fmt(sig(P * 300, 3))} J.`)
        ]
      };
    }
    // R1 in series with (R2 ∥ R3)
    const par = 1 / (1 / p.R2 + 1 / p.R3);
    const Rt = p.R1 + par;
    const I = p.V / Rt;
    const total = calc("a", "(a)", "Calculate the total resistance of the circuit.", { label: "Resistance:", answer: qty(Rt, OHM, { sf: 3 }), errors: errors(Rt, OHM, [[p.R1 + p.R2 + p.R3, `${p.R2} Ω and ${p.R3} Ω are in parallel: 1/R = 1/R₂ + 1/R₃.`], [1 / (1 / p.R1 + 1 / p.R2 + 1 / p.R3), `Only ${p.R2} Ω and ${p.R3} Ω are in parallel; ${p.R1} Ω is in series with them.`]]) }, 2, ["M1 parallel combination", `A1 ${pr(Rt, 3)} Ω`], `Parallel part: 1/R = 1/${p.R2} + 1/${p.R3}, R = ${fmt(sig(par, 3))} Ω. Total = ${p.R1} + ${fmt(sig(par, 3))} = ${fmt(sig(Rt, 3))} Ω.`);
    const stem = `${an(p.R1) === "an" ? "An" : "A"} ${p.R1} Ω resistor is connected in series with two resistors of ${p.R2} Ω and ${p.R3} Ω, which are in parallel with each other. The combination is connected to ${an(p.V)} ${p.V} V supply of negligible internal resistance.`;
    const current = calc("b", "(b)", "Calculate the current from the supply.", { label: "Current:", answer: qty(I, ["A"], { sf: 2 }), errors: errors(I, ["A"], [[p.V / (p.R1 + p.R2 + p.R3), "Use the total resistance with the parallel pair combined properly."]]) }, 1, [`B1 ${pr(I, 2)} A`], `I = ${p.V} ÷ ${fmt(sig(Rt, 3))} = ${fmt(sig(I, 3))} A.`);
    if (difficulty === "medium") return { stem, parts: [total, current] };
    const Vpar = I * par;
    const P3 = Vpar ** 2 / p.R3;
    return {
      stem,
      parts: lettered([
        total,
        current,
        calc("c", "(c)", `Calculate the power dissipated in the ${p.R3} Ω resistor.`, { label: "Power:", answer: qty(P3, ["W"], { sf: 2 }), errors: errors(P3, ["W"], [[I ** 2 * p.R3, `The full current does not go through the ${p.R3} Ω resistor: find the p.d. across the parallel pair.`], [p.V ** 2 / p.R3, `The ${p.R3} Ω resistor doesn't have the full supply p.d. across it.`]]) }, 3, ["M1 p.d. across the parallel pair = I × R(parallel)", "M1 P = V²/R", `A1 ${pr(P3, 2)} W`], `V(parallel) = ${fmt(sig(I, 3))} × ${fmt(sig(par, 3))} = ${fmt(sig(Vpar, 3))} V. P = ${fmt(sig(Vpar, 3))}² ÷ ${p.R3} = ${fmt(sig(P3, 3))} W.`)
      ])
    };
  }
};

// ---------------------------------------------------------------------------
// CR3 · I–V characteristics
// ---------------------------------------------------------------------------

const COMPONENTS = [
  { name: "a filament lamp", says: "a curve through the origin that gets less steep as the current increases, the same shape for both directions of current" },
  { name: "a semiconductor diode", says: "almost no current in the reverse direction, and in the forward direction almost no current until about 0.6 V, then a steep rise" },
  { name: "a fixed resistor at constant temperature", says: "a straight line through the origin" }
];

type CR3 = { c: number; V: number; I: number; Vs: number; Vd: number; R: number };

export const cr3: Pattern<CR3> = {
  pick(rng) {
    return { c: rng.int(0, 2), V: rng.int(10, 120) / 10, I: rng.int(5, 50) * 10, Vs: rng.int(3, 12), Vd: rng.int(6, 8) / 10, R: [100, 150, 220, 330, 470, 680, 1000][rng.int(0, 6)] };
  },
  build(p, difficulty): QuestionContent {
    const C = COMPONENTS[p.c];
    const ident = pickOne("a", "(a)", `The current–potential difference graph for a component shows ${C.says}. What is the component?`, C.name[0].toUpperCase() + C.name.slice(1), COMPONENTS.filter((x) => x !== C).map((x) => [x.name[0].toUpperCase() + x.name.slice(1), `Its graph shows ${x.says}.`] as [string, string]), `${C.name[0].toUpperCase() + C.name.slice(1)}: ${C.says}.`);
    const R = p.V / (p.I / 1000);
    const read = calc("b", "(b)", `On the graph for a filament lamp, the point at ${fmt(p.V)} V has a current of ${p.I} mA. Calculate the resistance of the lamp at this point.`, { label: "Resistance:", answer: qty(R, OHM, { sf: 2 }), errors: errors(R, OHM, [[p.V / p.I, "Change mA to A."]]) }, 2, ["M1 R = V/I at the point (not the gradient)", `A1 ${pr(R, 2)} Ω`], `R = ${fmt(p.V)} ÷ ${fmt(p.I / 1000)} = ${fmt(sig(R, 3))} Ω.`);
    if (difficulty === "easy") return { stem: "Different components have different I–V characteristics.", parts: [ident, pickOne("b", "(b)", "As the current in a filament lamp increases, what happens to its resistance?", "It increases.", [["It decreases.", "The filament gets hotter, so its resistance rises."], ["It stays the same.", "A filament lamp is not ohmic: its resistance depends on temperature."]], "A larger current heats the filament, and the resistance of a metal increases with temperature.")] };
    if (difficulty === "medium") return { stem: "Different components have different I–V characteristics.", parts: [ident, read] };
    const I = (p.Vs - p.Vd) / p.R;
    return {
      stem: `A silicon diode is connected in series with ${an(p.R)} ${p.R} Ω resistor to ${an(p.Vs)} ${p.Vs} V supply of negligible internal resistance, so that the diode conducts. The p.d. across the conducting diode is ${fmt(p.Vd)} V.`,
      parts: [
        calc("a", "(a)", "Calculate the current in the circuit in mA.", { label: "Current:", answer: qty(I * 1000, ["mA"], { sf: 2 }), errors: errors(I * 1000, ["mA"], [[(p.Vs / p.R) * 1000, "Subtract the diode's p.d. from the supply p.d. first."]]) }, 3, ["M1 p.d. across resistor = supply − diode p.d.", "M1 I = V/R", `A1 ${pr(I * 1000, 2)} mA`], `V(resistor) = ${p.Vs} − ${fmt(p.Vd)} = ${fmt(sig(p.Vs - p.Vd, 3))} V. I = ${fmt(sig(p.Vs - p.Vd, 3))} ÷ ${p.R} = ${fmt(sig(I * 1000, 3))} mA.`),
        pickOne("b", "(b)", "The supply is reversed. What is the current now?", "Almost zero", [["The same current in the opposite direction", "A diode has a very high resistance in reverse."], ["A much larger current", "In reverse a diode hardly conducts at all."]], "A diode conducts in one direction only; reversed, its resistance is very high and the current is nearly zero."),
        ident
      ].map((x, i) => ({ ...x, id: "abc"[i], label: `(${"abc"[i]})` }))
    };
  }
};

// ---------------------------------------------------------------------------
// CR4 · Resistance of metals and temperature
// ---------------------------------------------------------------------------

const ION_NOUNS = ["ions", "lattice ions", "positive ions", "metal ions", "atoms", "lattice"];

export const METAL_HOT: Point[] = [
  { id: "vibrate", text: "As the temperature increases, the lattice ions vibrate with larger amplitude", accept: [["ion*|atom*|lattice", "vibrat*|oscillat*"]], reject: [[`${tied(["vibration", "vibrations"], "down")}|ions vibrate less|ions vibrate more slowly|ions stop vibrating|atoms vibrate less|less vibration|ions vibrate less|electrons vibrate`]] },
  { id: "collide", text: "The conduction electrons collide with the ions more often", accept: [[`${tied(["collisions", "collision rate", "number of collisions", "frequency of collisions", "rate of collisions"], "up")}|collide more|collide more often|collide more frequently|more frequent collisions|more often`]], reject: [[`${tied(["collisions", "collision rate", "number of collisions", "frequency of collisions", "rate of collisions"], "down")}|collide less|fewer collisions`]] },
  { id: "drift", text: "This reduces the electrons' drift velocity, so there is less current for the same potential difference", accept: [[tied(["drift velocity", "drift speed", "average speed", "velocity of the electrons", "speed of the electrons", "electrons' speed", "current", "flow of charge", "rate of flow of charge"], "down")], ["harder for the electrons|harder for electrons|impede*|oppos*|hinder*"]], reject: [[`${tied(["drift velocity", "drift speed", "current"], "up")}|${tied(["resistance"], "down")}|electrons slow down because of the heat|electrons have more energy so|electrons move faster`]] }
];

type CR4 = { k: number; R0: number; R1: number };

export const cr4: Pattern<CR4> = {
  pick(rng) {
    return { k: rng.int(0, 2), R0: rng.int(20, 90), R1: rng.int(5, 15) };
  },
  build(p, difficulty): QuestionContent {
    const thing = ["a filament lamp", "a heating element", "a kettle's heating coil"][p.k];
    const dir = pickOne("a", "(a)", `The temperature of ${thing} increases. What happens to its resistance?`, "It increases.", [["It decreases.", "That is true for an NTC thermistor, which is a semiconductor, not a metal."], ["It stays the same.", "The resistance of a metal increases with temperature."]], "In a metal the resistance increases with temperature.");
    if (difficulty === "easy") {
      const R = p.R0 * p.R1;
      return { stem: `${thing[0].toUpperCase() + thing.slice(1)} is part of a circuit.`, parts: [dir, calc("b", "(b)", `When hot, the p.d. across it is 230 V and the current is ${fmt(sig(230 / R, 3))} A. Calculate its resistance.`, { label: "Resistance:", answer: qty(230 / sig(230 / R, 3), OHM, { sf: 3 }), errors: errors(230 / sig(230 / R, 3), OHM, [[230 * sig(230 / R, 3), "R = V/I."]]) }, 1, [`B1 ${pr(230 / sig(230 / R, 3), 3)} Ω`], `R = 230 ÷ ${fmt(sig(230 / R, 3))} = ${fmt(sig(230 / sig(230 / R, 3), 3))} Ω.`)] };
    }
    const why = explain("b", "(b)", `Explain why the resistance of ${thing} increases as its temperature rises.`, METAL_HOT, 3, "As the temperature rises the lattice ions vibrate with larger amplitude. The conduction electrons collide with them more often, which reduces their drift velocity. So for the same p.d. the current is smaller: the resistance has increased.");
    if (difficulty === "medium") return { stem: "Metals conduct electricity because they contain free (delocalised) electrons.", parts: [dir, why] };
    return {
      stem: "Metals conduct electricity because they contain free (delocalised) electrons.",
      parts: lettered([
        why,
        pickOne("b", "(b)", "Why does the number of charge carriers per unit volume, n, hardly change when a metal is heated?", "Almost all the outer electrons are already free in a metal.", [["The electrons are held too tightly to be released.", "In a metal the conduction electrons are already delocalised."], ["Heating destroys charge carriers.", "Heating doesn't destroy electrons; in a metal n stays about the same."]], "In I = nqvA, n is already large and fixed for a metal; heating mainly changes v (more collisions).")
      ])
    };
  }
};
