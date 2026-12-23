// Simple harmonic motion, resonance and damping (pattern catalogues: content/ial-physics/analysis/patterns/simple-harmonic-motion.md, resonance-and-damping.md). Unit 5, spec 5E and 5F.
import type { QuestionContent } from "@/features/content/template";
import { G_ACC, calc, errors, explain, fmt, lettered, pickOne, plain, pr, qty, sig, tied, type Pattern, type Point } from "./common";

const MS = ["m s⁻¹", "m/s"];

// ---------------------------------------------------------------------------
// SH1 · Conditions and graphs of SHM
// ---------------------------------------------------------------------------

type SH1 = { k: number };

export const sh1: Pattern<SH1> = {
  pick(rng) {
    return { k: rng.int(0, 3) };
  },
  build(p, difficulty): QuestionContent {
    const sign = pickOne("a", "(a)", "In the equation a = −ω²x for simple harmonic motion, what does the minus sign show?", "The acceleration is always in the opposite direction to the displacement (towards the equilibrium position)", [["The acceleration is always negative", "It is negative when x is positive and positive when x is negative."], ["The oscillator is slowing down", "It speeds up as it moves towards equilibrium."]], "The minus sign means a is always directed back towards the equilibrium position, opposite to x.");
    const graphs = [
      ["velocity", "It is greatest at the equilibrium position and zero at maximum displacement"],
      ["acceleration", "It is zero at the equilibrium position and greatest at maximum displacement"],
      ["kinetic energy", "It is greatest at the equilibrium position and zero at maximum displacement"],
      ["restoring force", "It is zero at the equilibrium position and greatest at maximum displacement"]
    ][p.k];
    const other = graphs[1].startsWith("It is greatest") ? "It is zero at the equilibrium position and greatest at maximum displacement" : "It is greatest at the equilibrium position and zero at maximum displacement";
    const where = pickOne("b", "(b)", `For a mass oscillating in simple harmonic motion on a spring, how does its ${graphs[0]} vary?`, graphs[1], [[other, `Think about where the mass moves fastest (equilibrium) and where the spring is most stretched (the ends).`], ["It is the same at every point", "It changes through each oscillation."]], `${graphs[0][0].toUpperCase() + graphs[0].slice(1)}: ${graphs[1].toLowerCase()}.`);
    if (difficulty === "easy") return { stem: "A body moves with simple harmonic motion.", parts: lettered([sign, where]) };
    if (difficulty === "medium") return { stem: "A body moves with simple harmonic motion.", parts: lettered([where, pickOne("b", "(b)", "A graph of acceleration against displacement is plotted for the body. What does it look like?", "A straight line through the origin with a negative gradient", [["A straight line through the origin with a positive gradient", "a = −ω²x: the gradient is −ω²."], ["A curve that levels off at large displacement", "a ∝ −x: a straight line."]], "a = −ω²x: a straight line through the origin, gradient −ω²."), sign]) };
    return {
      stem: "A body moves with simple harmonic motion.",
      parts: lettered([
        pickOne("a", "(a)", "Which pair of conditions defines simple harmonic motion?", "The acceleration is proportional to the displacement from equilibrium, and always directed towards the equilibrium position", [["The acceleration is constant, and directed towards the equilibrium position", "In SHM the acceleration changes with displacement."], ["The speed is constant, and the motion repeats", "The speed changes through each oscillation."], ["The acceleration is proportional to the velocity, in the same direction", "a ∝ −x, not v."]], "SHM: a ∝ −x (proportional to displacement, directed towards equilibrium)."),
        where,
        pickOne("c", "(c)", "The displacement is x = A cos ωt. What is the velocity graph?", "A sine curve, a quarter of a cycle out of step with the displacement", [["The same cos curve as the displacement", "Velocity is the gradient of x–t, which is a quarter-cycle out of step."], ["A straight line", "The velocity varies sinusoidally."]], "v = −Aω sin ωt: a quarter cycle (π/2) out of phase with x.")
      ])
    };
  }
};

// ---------------------------------------------------------------------------
// SH2 · Mass-spring and pendulum
// ---------------------------------------------------------------------------

type SH2 = { m: number; k: number; A: number; L: number; f: number; pend: number };

export const sh2: Pattern<SH2> = {
  pick(rng) {
    return { m: rng.int(10, 120) * 10, k: rng.int(8, 80) * 5, A: rng.int(2, 15), L: rng.int(20, 200), f: rng.int(8, 40) / 10, pend: rng.int(0, 1) };
  },
  build(p, difficulty): QuestionContent {
    const m = p.m / 1000;
    const T = 2 * Math.PI * Math.sqrt(m / p.k);
    if (difficulty === "easy") {
      if (p.pend === 1) {
        const L = p.L / 100;
        const Tp = 2 * Math.PI * Math.sqrt(L / G_ACC);
        return {
          stem: `A simple pendulum has a length of ${fmt(L)} m. g = ${G_ACC} m s⁻².`,
          parts: lettered([
            calc("a", "(a)", "Calculate its period.", { label: "Period:", answer: qty(Tp, ["s"], { sf: 2 }), errors: errors(Tp, ["s"], [[2 * Math.PI * Math.sqrt(p.L / G_ACC), "Use the length in metres."], [2 * Math.PI * (L / G_ACC), "Take the square root."]]) }, 2, ["M1 T = 2π√(l/g)", `A1 ${pr(Tp, 2)} s`], `T = 2π√(${fmt(L)} ÷ ${G_ACC}) = ${pr(Tp, 3)} s.`),
            pickOne("b", "(b)", "The mass of the bob is doubled. What happens to the period?", "It stays the same", [["It doubles", "T = 2π√(l/g) doesn't include the mass."], ["It increases by √2", "That would be true for a mass on a spring, not a pendulum."]], "A pendulum's period depends only on l and g.")
          ])
        };
      }
      return {
        stem: `A mass of ${p.m} g hangs on a spring of stiffness ${p.k} N m⁻¹ and oscillates.`,
        parts: lettered([
          calc("a", "(a)", "Calculate the period of the oscillation.", { label: "Period:", answer: qty(T, ["s"], { sf: 2 }), errors: errors(T, ["s"], [[2 * Math.PI * Math.sqrt(p.m / p.k), "Use the mass in kg."], [2 * Math.PI * Math.sqrt(p.k / m), "T = 2π√(m/k), mass on top."]]) }, 2, ["M1 T = 2π√(m/k)", `A1 ${pr(T, 2)} s`], `T = 2π√(${m} ÷ ${p.k}) = ${pr(T, 3)} s.`),
          pickOne("b", "(b)", "The amplitude of the oscillation is doubled. What happens to the period?", "It stays the same", [["It doubles", "For SHM the period doesn't depend on amplitude."], ["It halves", "A bigger amplitude means faster motion, but the same period."]], "SHM is isochronous: the period doesn't depend on the amplitude.")
        ])
      };
    }
    const w = (2 * Math.PI) / T;
    const A = p.A / 100;
    const vmax = w * A;
    const stem = `A mass of ${p.m} g on a spring of stiffness ${p.k} N m⁻¹ oscillates with an amplitude of ${p.A} cm.`;
    const v = calc("a", "(a)", "Calculate the maximum speed of the mass.", { label: "Maximum speed:", answer: qty(vmax, MS, { sf: 2 }), errors: errors(vmax, MS, [[w * p.A, "Use the amplitude in metres."], [A / T, "v_max = ωA with ω = 2π/T."]]) }, 3, ["M1 ω = √(k/m) or 2π/T", "M1 v_max = ωA", `A1 ${pr(vmax, 2)} m s⁻¹`], `ω = √(${p.k} ÷ ${m}) = ${pr(w, 3)} rad s⁻¹. v_max = ${pr(w, 3)} × ${fmt(A)} = ${pr(vmax, 3)} m s⁻¹.`);
    if (difficulty === "medium") return { stem, parts: lettered([v, calc("b", "(b)", "Calculate the maximum kinetic energy of the mass.", { label: "Kinetic energy:", answer: qty(0.5 * m * vmax ** 2, ["J"], { sf: 2 }), errors: errors(0.5 * m * vmax ** 2, ["J"], [[0.5 * p.m * vmax ** 2, "Use the mass in kg."]]) }, 1, [`B1 ${pr(0.5 * m * vmax ** 2, 2)} J`], `½ × ${m} × ${pr(vmax, 4)}² = ${pr(0.5 * m * vmax ** 2, 3)} J.`)]) };
    // hard: unknown mass from frequency
    const f = p.f;
    const mu = p.k / (2 * Math.PI * f) ** 2;
    return {
      stem: `An unknown mass on a spring of stiffness ${p.k} N m⁻¹ oscillates at ${fmt(f)} Hz.`,
      parts: lettered([
        calc("a", "(a)", "Calculate the unknown mass.", { label: "Mass:", answer: qty(mu, ["kg"], { sf: 2 }), errors: errors(mu, ["kg"], [[p.k / f ** 2, "ω = 2πf: m = k/ω²."], [p.k / (2 * Math.PI * f), "Square ω."]]) }, 3, ["M1 T = 1/f", "M1 m = k/(2πf)²", `A1 ${pr(mu, 2)} kg`], `ω = 2π × ${fmt(f)} = ${pr(2 * Math.PI * f, 3)} rad s⁻¹. m = k/ω² = ${pr(mu, 3)} kg.`),
        pickOne("b", "(b)", "A second, identical mass is added. What happens to the frequency?", "It falls to 1/√2 of its value", [["It halves", "f ∝ 1/√m, so doubling m divides f by √2."], ["It doubles", "More mass means slower oscillations."]], "f = (1/2π)√(k/m): doubling m multiplies f by 1/√2.")
      ])
    };
  }
};

// ---------------------------------------------------------------------------
// RS1 · Free and forced oscillations, resonance
// ---------------------------------------------------------------------------

const AMP_NOUNS = ["amplitude", "amplitudes", "oscillations", "vibrations", "swaying"];

const NATURAL = ["natural frequency", "resonant frequency", "natural frequency of the bridge", "natural frequency of the structure"];
const MATCHES = [
  ...NATURAL.flatMap((n) => [`equal to the ${n}`, `equals the ${n}`, `equalled the ${n}`, `matches the ${n}`, `matched the ${n}`, `match the ${n}`, `same as the ${n}`, `at the ${n}`, `close to the ${n}`, `near the ${n}`, `${n} is matched`, `${n} was matched`, `${n} equals`]),
  "same frequency as",
  "frequencies are equal|frequencies were equal|frequencies match|frequencies matched|frequencies are the same|frequencies were the same"
].join("|");

export const RESONANCE: Point[] = [
  { id: "match", text: "The driving frequency equals the natural frequency of the structure", accept: [[MATCHES]], reject: [["different from the natural frequency|far from the natural frequency|not equal to the natural frequency|natural frequency is higher|natural frequency is lower|natural frequency was higher|natural frequency was lower|higher than the natural frequency|lower than the natural frequency"]] },
  { id: "energy", text: "So energy is transferred to the structure most efficiently, and the amplitude builds up to a maximum (resonance)", accept: [[`${tied(AMP_NOUNS, "up")}|large amplitude|maximum amplitude|very large amplitude|biggest amplitude|amplitude builds|amplitude grows|builds up|maximum energy transfer|energy transfer is maximum|transfers energy efficiently|most efficient energy transfer|resonat*|resonance`]], reject: [[`${tied(AMP_NOUNS, "down")}|amplitude falls|amplitude is small|small amplitude`]] },
  { id: "driven", text: "The crowd, wind or motor pushes on the structure regularly: a periodic driving force, so it makes forced oscillations", accept: [["periodic|regular|regularly|repeated|repeatedly|in step|in time|rhythm*|steady rate|at a steady rate|every cycle|each cycle|over and over", "force|forces|push|pushes|pushed|pushing|driving|drives|drove|kick*|impulse*"], ["forced oscillation*|forced vibration*|driving force|forced to oscillate|forced to vibrate"]], reject: [["no driving force|not forced|free oscillation*|oscillates freely|natural oscillation*"]] }
];

type RS1 = { k: number; f: number };

export const rs1: Pattern<RS1> = {
  pick(rng) {
    return { k: rng.int(0, 3), f: rng.int(5, 40) / 10 };
  },
  build(p, difficulty): QuestionContent {
    const ex = pickOne("a", "(a)", "Which is an example of resonance?", ["A wine glass shattering when a singer holds a note", "A car's body rattling at one particular engine speed", "A child on a swing going higher when pushed in time with the swing", "A bridge swaying strongly when soldiers march across in step"][p.k], [["A ball bouncing lower each time", "That is damping: energy is lost each bounce."], ["A pendulum swinging freely at its own frequency", "That is a free oscillation, not a forced one at resonance."], ["A loudspeaker cone vibrating at the frequency of the signal", "That is a forced oscillation, but not necessarily at resonance."]], "Resonance: a driven system oscillates with large amplitude when the driving frequency equals its natural frequency.");
    const define = pickOne("b", "(b)", "What is resonance?", "A large increase in amplitude when the driving frequency equals the natural frequency", [["Oscillating at a frequency higher than the natural frequency", "Resonance happens when the frequencies are equal."], ["Oscillations dying away because of friction", "That is damping."]], "At resonance, driving frequency = natural frequency, so the amplitude is maximum.");
    if (difficulty === "easy") return { stem: "Systems can be made to oscillate by a periodic driving force.", parts: lettered([ex]) };
    if (difficulty === "medium") return { stem: "Systems can be made to oscillate by a periodic driving force.", parts: lettered([ex, define, pickOne("c", "(c)", `A bridge has a natural frequency of ${fmt(p.f)} Hz. At which driving frequency will it oscillate with the largest amplitude?`, `${fmt(p.f)} Hz`, [[`${fmt(2 * p.f)} Hz`, "The largest amplitude is at the natural frequency."], [`${fmt(p.f / 2)} Hz`, "The largest amplitude is at the natural frequency."]], `Resonance at ${fmt(p.f)} Hz.`)]) };
    const SCENES = [
      "A footbridge swayed dangerously when a large crowd walked across it in step.",
      "A tall chimney oscillated strongly when the wind made eddies peel off it at a steady rate.",
      "A part of a machine vibrated violently at one particular motor speed.",
      "A road bridge swayed strongly when a steady wind blew across it, making it oscillate."
    ];
    return {
      stem: SCENES[p.k],
      parts: lettered([explain("a", "(a)", "Explain why this happened.", RESONANCE, 3, "The crowd, wind or motor pushed on the structure regularly: a periodic driving force, so it made forced oscillations. The driving frequency equalled the natural frequency of the structure, so energy was transferred to it most efficiently and the amplitude built up to a maximum: resonance."), define, pickOne("c", "(c)", `The structure's natural frequency is ${fmt(p.f)} Hz. At which driving frequency is its amplitude largest?`, `${fmt(p.f)} Hz`, [[`${fmt(2 * p.f)} Hz`, "The largest amplitude is at the natural frequency."], [`${fmt(p.f / 2)} Hz`, "The largest amplitude is at the natural frequency."]], `Resonance at ${fmt(p.f)} Hz.`)])
    };
  }
};

// ---------------------------------------------------------------------------
// RS2 · Damping
// ---------------------------------------------------------------------------

type RS2 = { k: number; a1: number; a2: number };

export const rs2: Pattern<RS2> = {
  pick(rng) {
    return { k: rng.int(0, 3), a1: rng.int(8, 20), a2: rng.int(2, 7) };
  },
  build(p, difficulty): QuestionContent {
    const what = pickOne("a", "(a)", "What does damping do to an oscillation?", "It transfers energy away, so the amplitude decreases", [["It increases the frequency", "Damping mainly reduces amplitude; any change in frequency is small."], ["It adds energy, so the amplitude stays constant", "That would be a driving force, not damping."]], "Damping: resistive forces transfer energy to the surroundings, so the amplitude falls.");
    const why = pickOne("b", "(b)", ["A pendulum's swing gets smaller and smaller. Why?", "A mass bouncing on a spring in air gradually stops. Why?", "A guitar string's note dies away. Why?", "A car's suspension stops bouncing after a bump. Why?"][p.k], "Resistive forces do work against the motion, transferring energy to the surroundings as heat", [["The natural frequency falls to zero", "The frequency stays about the same; the energy drains away."], ["Energy is destroyed by friction", "Energy isn't destroyed: it is transferred to the surroundings."]], "Work done against air resistance or friction transfers energy out of the oscillator, so the amplitude falls.");
    const energy = calc("b", "(b)", `A damped pendulum's amplitude falls from ${p.a1} cm to ${p.a2} cm. The energy of an oscillator is proportional to the amplitude squared. What percentage of its energy is left?`, { label: "Energy left (%):", answer: plain((100 * p.a2 ** 2) / p.a1 ** 2, 2), errors: [{ match: plain((100 * p.a2) / p.a1, 2), feedback: "Square the amplitude ratio: E ∝ A²." }] }, 2, ["M1 E ∝ A²", `A1 ${pr((100 * p.a2 ** 2) / p.a1 ** 2, 2)}%`], `(${p.a2}/${p.a1})² × 100 = ${pr((100 * p.a2 ** 2) / p.a1 ** 2, 3)}%.`);
    if (difficulty === "easy") return { stem: "Real oscillations are damped.", parts: lettered([why, energy]) };
    if (difficulty === "medium") return { stem: "Real oscillations are damped.", parts: lettered([what, why]) };
    return {
      stem: "Buildings in earthquake zones are designed to avoid dangerous oscillations.",
      parts: lettered([
        pickOne("a", "(a)", "How does adding dampers to a building change its response to an earthquake?", "The maximum amplitude at resonance is smaller and the resonance peak is broader", [["The resonance peak becomes taller and sharper", "Damping lowers and widens the peak."], ["The natural frequency becomes zero", "The natural frequency changes only slightly with damping."]], "More damping: lower, broader resonance curve (and a slightly lower peak frequency)."),
        pickOne("b", "(b)", "Why are ductile materials, such as some steels, useful in such buildings?", "They deform plastically, absorbing energy from the oscillations", [["They are very stiff, so they never bend", "Stiffness changes the natural frequency; ductility absorbs energy."], ["They are brittle, so they break safely", "Brittle materials crack suddenly with little energy absorbed."]], "Plastic deformation absorbs energy, damping the oscillations."),
        why
      ])
    };
  }
};
