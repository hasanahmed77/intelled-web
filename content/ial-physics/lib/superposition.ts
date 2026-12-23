// Superposition, stationary waves and waves on strings (pattern catalogue: content/ial-physics/analysis/patterns/superposition-and-stationary-waves.md). Unit 2, spec 2B.
import type { QuestionContent } from "@/features/content/template";
import { calc, errors, explain, fmt, lettered, pickOne, plain, pr, qty, sig, type Pattern, type Point } from "./common";

const MS = ["m s⁻¹", "m/s"];
const HZ = ["Hz", "s⁻¹"];

// ---------------------------------------------------------------------------
// SS1 · Coherence, path difference and phase difference
// ---------------------------------------------------------------------------

const IN_PHASE_WRONG = "arrive in phase|meet in phase|arrive in step|constructive*|reinforc*|whole number of wavelengths|whole number of λ|integer number of wavelengths|path difference is nλ|path difference is a whole";

export const MINIMUM: Point[] = [
  { id: "path", text: "The path difference is an odd number of half wavelengths (e.g. half a wavelength)", accept: [["path difference|difference in path|travelled further|travels further|extra distance|further than", "half|½|0.5|1.5|odd|(n + ½)|n + ½|(n+½)"]], reject: [[IN_PHASE_WRONG]] },
  { id: "antiphase", text: "The waves arrive in antiphase (phase difference of π rad or 180°)", accept: [["antiphase|anti-phase|out of phase|180|π|pi|opposite phase|crest meets a trough|crest arrives with a trough|peak meets a trough|crests meet troughs|crest and trough"]], reject: [[IN_PHASE_WRONG]] },
  { id: "cancel", text: "They interfere destructively, cancelling to give a minimum (quiet)", accept: [["destructive*|cancel*|minimum|quiet|zero amplitude|no sound|silent|silence"]], reject: [[IN_PHASE_WRONG]] }
];

type SS1 = { f: number; d1: number; n: number; half: number; deg: number };

export const ss1: Pattern<SS1> = {
  pick(rng) {
    return { f: rng.int(4, 17) * 50, d1: rng.int(20, 60) / 10, n: rng.int(1, 3), half: rng.int(0, 1), deg: [30, 45, 60, 90, 120, 135, 270][rng.int(0, 6)] };
  },
  build(p, difficulty): QuestionContent {
    const v = 340;
    const lam = v / p.f;
    const pd = (p.n + (p.half ? 0.5 : 0)) * lam;
    const d2 = p.d1 + pd;
    const coherent = pickOne("a", "(a)", "Two wave sources are coherent. What does this mean?", "They have a constant phase difference (so the same frequency).", [["They have the same amplitude.", "Coherence is about a constant phase relationship, not amplitude."], ["They are always exactly in phase.", "Coherent sources keep a constant phase difference; it need not be zero."], ["They travel at the same speed.", "All sound waves in air travel at the same speed; coherence is about phase."]], "Coherent sources have a constant phase difference, which needs the same frequency.");
    if (difficulty === "easy") {
      const r = (p.deg * Math.PI) / 180;
      return { stem: "Interference needs coherent sources.", parts: [coherent, calc("b", "(b)", `Convert a phase difference of ${p.deg}° into radians.`, { label: "Phase difference (rad):", answer: qty(r, ["rad"], { sf: 3 }), errors: errors(r, ["rad"], [[(p.deg * 180) / Math.PI, "Multiply by π/180 to change degrees into radians."]]) }, 1, [`B1 ${pr(r, 3)} rad`], `${p.deg}° × π/180 = ${fmt(sig(r, 3))} rad.`)] };
    }
    const stem = `Two loudspeakers connected to the same signal generator emit sound in phase at ${p.f} Hz. A microphone is ${fmt(p.d1)} m from one speaker and ${fmt(sig(d2, 3))} m from the other. The speed of sound is ${v} m s⁻¹.`;
    const pdPart = calc("a", "(a)", "Calculate the path difference in wavelengths.", { label: "Path difference (wavelengths):", answer: plain(pd / lam, 2), errors: Math.abs(pd - pd / lam) > 0.1 * pd ? [{ match: plain(pd, 2), feedback: "Divide the path difference in m by the wavelength." }] : [] }, 3, ["M1 λ = v/f", "M1 path difference = difference of the distances", `A1 ${pr(pd / lam, 2)}λ`], `λ = ${v} ÷ ${p.f} = ${fmt(sig(lam, 3))} m. Path difference = ${fmt(sig(d2, 3))} − ${fmt(p.d1)} = ${fmt(sig(pd, 3))} m = ${fmt(sig(pd / lam, 2))} wavelength${sig(pd / lam, 2) === 1 ? "" : "s"}.`);
    const verdict = pickOne("b", "(b)", "What does the microphone detect?", p.half ? "A minimum (quiet sound)" : "A maximum (loud sound)", [[p.half ? "A maximum (loud sound)" : "A minimum (quiet sound)", p.half ? "A path difference of a whole number plus a half wavelength gives antiphase: destructive interference." : "A whole number of wavelengths gives waves in phase: constructive interference."], ["A sound of the same loudness as from one speaker", "The two waves superpose: they interfere."]], p.half ? "The path difference is a whole number plus half a wavelength, so the waves arrive in antiphase and cancel." : "The path difference is a whole number of wavelengths, so the waves arrive in phase and reinforce.");
    if (difficulty === "medium") return { stem, parts: [pdPart, verdict] };
    return {
      stem: `Two loudspeakers connected to the same signal generator emit sound in phase at ${p.f} Hz. The speed of sound is ${v} m s⁻¹. A student walks along a line in front of them and hears loud and quiet regions.`,
      parts: lettered([
        coherent,
        explain("b", "(b)", "Explain why the sound is quiet at some points.", MINIMUM, 3, "At a quiet point the path difference from the two speakers is an odd number of half wavelengths, so the waves arrive in antiphase (phase difference π rad). They interfere destructively and cancel, giving a minimum."),
        calc("c", "(c)", "Calculate the smallest path difference that gives a quiet point.", { label: "Path difference:", answer: qty(lam / 2, ["m"], { sf: 2 }), errors: errors(lam / 2, ["m"], [[lam, "A whole wavelength gives waves in phase: a loud point."]]) }, 2, ["M1 λ = v/f", `A1 λ/2 = ${pr(lam / 2, 2)} m`], `λ = ${v} ÷ ${p.f} = ${fmt(sig(lam, 3))} m, so λ/2 = ${fmt(sig(lam / 2, 3))} m.`)
      ])
    };
  }
};

// ---------------------------------------------------------------------------
// SS2 · Stationary waves
// ---------------------------------------------------------------------------

/**
 * "Nodes … cancel" only when the cancelling is tied to the nodes in the words themselves: a sentence that names both nodes
 * and antinodes may give each the other's property ("nodes are where they're in phase, antinodes where they cancel"), so
 * a loose node + cancel match would be wrong; anything else with these words comes out unsure for the second opinion.
 */
const NODE_WORDS = ["nodes", "a node", "node", "the nodes"];
const NODE_LINKS = ["are where", "is where", "form where", "are formed where", "occur where", "are points where", "are the points where", "are places where", "is a point where", "where"];
const NODE_WHO = ["the waves", "the two waves", "they", "waves", "the two waves are always", "the waves are always", "they are always", "the waves always", "they always"];
const NODE_DO = ["cancel", "cancel out", "are in antiphase", "are out of phase", "are in anti-phase", "interfere destructively", "destructively interfere", "in antiphase", "out of phase", "antiphase"];
const CANCEL_FIRST = ["cancel", "cancel out", "cancels", "cancels out", "cancelling", "destructive interference", "interfere destructively", "are in antiphase", "always in antiphase", "always cancel"];
const NODE_TIED = [
  ...NODE_WORDS.flatMap((n) => NODE_LINKS.flatMap((l) => NODE_WHO.flatMap((w) => NODE_DO.map((d) => `${n} ${l} ${w} ${d}`)))),
  ...NODE_WORDS.flatMap((n) => ["have zero amplitude", "are points of zero amplitude", "are points of no displacement", "have no displacement", "don't move", "do not move", "never move", "are always at rest", "are stationary", "have zero displacement"].map((d) => `${n} ${d}`)),
  ...CANCEL_FIRST.flatMap((c) => ["at the nodes", "at nodes", "at a node", "forming nodes", "to form nodes", "producing nodes", "giving nodes", "creating nodes", "forming a node", "making nodes"].map((t) => `${c} ${t}`)),
  "at the nodes the waves cancel", "at the nodes the waves always cancel", "at the nodes the two waves cancel", "at the nodes the two waves always cancel", "at the nodes they cancel", "at the nodes they always cancel", "at nodes the waves cancel", "at a node the waves cancel",
  "zero amplitude at the nodes", "no displacement at the nodes", "nodes are formed by destructive interference", "nodes form by destructive interference", "nodes are caused by destructive interference"
].join("|");

export const STATIONARY: Point[] = [
  { id: "reflect", text: "The wave is reflected at the fixed end", accept: [["reflect*|bounces back|bounce back|bounces off|bounced"]] },
  { id: "opposite", text: "Two waves of the same frequency travel along the string in opposite directions and superpose", accept: [["opposite direction*|both directions|two directions|other direction|other way|travelling back|travels back|travel back|back along|towards each other|reverse direction"]], reject: [["same direction|in the same direction"]] },
  { id: "nodes", text: "Nodes form where the two waves are always in antiphase and cancel (destructive interference); antinodes where they reinforce", accept: [[NODE_TIED]], reject: [["nodes are where the waves reinforce|nodes are where it is constructive|nodes are maximum|nodes have maximum|nodes are the points of maximum|antinodes are where the waves cancel|antinodes have zero|antinodes don't move|antinodes do not move|antinodes are stationary"]] }
];

const STRINGS = ["a string between a vibration generator and a pulley", "a rubber cord fixed at both ends", "a guitar string", "a wire fixed at both ends"];

type SS2 = { w: number; L: number; loops: number; f: number };

export const ss2: Pattern<SS2> = {
  pick(rng) {
    return { w: rng.int(0, STRINGS.length - 1), L: rng.int(50, 160) / 100, loops: rng.int(2, 5), f: rng.int(20, 120) };
  },
  build(p, difficulty): QuestionContent {
    const lam = (2 * p.L) / p.loops;
    const v = p.f * lam;
    const stem = `A stationary wave is set up on ${STRINGS[p.w]}, ${fmt(p.L)} m long between its fixed ends. There are ${p.loops} loops (${p.loops} antinodes) on the string, and the frequency is ${p.f} Hz.`;
    const wl = calc("a", "(a)", "Calculate the wavelength.", { label: "Wavelength:", answer: qty(lam, ["m"], { sf: 3 }), errors: errors(lam, ["m"], [[p.L / p.loops, "Each loop is half a wavelength, so λ = 2 × loop length."], [p.L, "The string holds more than one wavelength."]]) }, 2, ["M1 loop length = λ/2", `A1 ${pr(lam, 3)} m`], `Each loop is ${fmt(sig(p.L / p.loops, 3))} m = λ/2, so λ = ${fmt(sig(lam, 3))} m.`);
    const nodeGap = pickOne("b", "(b)", "What is the distance between neighbouring nodes?", "Half a wavelength", [["One wavelength", "Node to node is one loop, which is half a wavelength."], ["A quarter of a wavelength", "That is node to the nearest antinode."]], "Neighbouring nodes are λ/2 apart; a node and the next antinode are λ/4 apart.");
    const speed = calc("b", "(b)", "Calculate the speed of the waves on the string.", { label: "Speed:", answer: qty(v, MS, { sf: 3 }), errors: errors(v, MS, [[p.f * (p.L / p.loops), "Use the wavelength (two loops), not one loop."]]) }, 2, ["M1 v = fλ", `A1 ${pr(v, 3)} m s⁻¹`], `v = ${p.f} × ${fmt(sig(lam, 3))} = ${fmt(sig(v, 3))} m s⁻¹.`);
    if (difficulty === "easy") return { stem, parts: [wl, nodeGap] };
    if (difficulty === "medium") return { stem, parts: [wl, speed] };
    const f1 = v / (2 * p.L);
    return {
      stem,
      parts: lettered([
        explain("a", "(a)", "Explain how the stationary wave forms on the string.", STATIONARY, 3, "The wave is reflected at the fixed end, so two waves of the same frequency travel in opposite directions along the string and superpose. Where they are always in antiphase they cancel, forming nodes; where they reinforce there are antinodes."),
        wl,
        calc("c", "(c)", "The tension is unchanged. Calculate the lowest frequency that gives a stationary wave on the string.", { label: "Frequency:", answer: qty(f1, HZ, { sf: 3 }), errors: errors(f1, HZ, [[v / p.L, "The fundamental has one loop: λ = 2L."], [p.f / (p.loops + 1), "With the same speed, f is proportional to the number of loops: divide by the number of loops."]]) }, 2, ["M1 λ = 2L for one loop (same wave speed)", `A1 ${pr(f1, 3)} Hz`], `The wave speed is ${fmt(sig(v, 3))} m s⁻¹. With one loop λ = 2 × ${fmt(p.L)} = ${fmt(2 * p.L)} m, so f = ${fmt(sig(v, 3))} ÷ ${fmt(2 * p.L)} = ${fmt(sig(f1, 3))} Hz (the original frequency ÷ ${p.loops}).`)
      ])
    };
  }
};

// ---------------------------------------------------------------------------
// SS3 · Waves on strings: v = √(T/μ) (core practical 5)
// ---------------------------------------------------------------------------

type SS3 = { T: number; mu: number; L: number; loops: number };

export const ss3: Pattern<SS3> = {
  pick(rng) {
    return { T: rng.int(20, 150) / 10, mu: rng.int(5, 60) / 10000, L: rng.int(50, 120) / 100, loops: rng.int(1, 4) };
  },
  build(p, difficulty): QuestionContent {
    const v = Math.sqrt(p.T / p.mu);
    const muG = p.mu * 1000;
    if (difficulty === "easy") {
      return {
        stem: `A string has a mass per unit length of ${fmt(sig(muG, 2))} g m⁻¹ and is under a tension of ${fmt(p.T)} N.`,
        parts: [
          calc("a", "(a)", "Calculate the speed of transverse waves on the string.", { label: "Speed:", answer: qty(v, MS, { sf: 2 }), errors: errors(v, MS, [[Math.sqrt(p.T / muG), "Change g m⁻¹ to kg m⁻¹."], [p.T / p.mu, "v = √(T/μ): take the square root."]]) }, 2, ["M1 v = √(T/μ) with μ in kg m⁻¹", `A1 ${pr(v, 2)} m s⁻¹`], `v = √(${fmt(p.T)} ÷ ${fmt(p.mu)}) = ${fmt(sig(v, 3))} m s⁻¹.`),
          pickOne("b", "(b)", "The tension is made four times as large. What happens to the wave speed?", "It doubles.", [["It becomes four times as large.", "v ∝ √T: four times the tension gives √4 = 2 times the speed."], ["It halves.", "More tension gives faster waves."]], "v = √(T/μ), so ×4 tension gives ×2 speed.")
        ]
      };
    }
    const f = (p.loops * v) / (2 * p.L);
    const fr = sig(f, 3);
    const muMeasured = p.T / (((2 * p.L * fr) / p.loops) ** 2);
    if (difficulty === "medium") {
      return {
        stem: `In an experiment, a string of vibrating length ${fmt(p.L)} m is under a tension of ${fmt(p.T)} N. A stationary wave with ${p.loops === 1 ? "a single loop" : `${p.loops} loops`} forms at ${fmt(fr)} Hz.`,
        parts: [
          calc("a", "(a)", "Calculate the speed of the waves on the string.", { label: "Speed:", answer: qty((2 * p.L * fr) / p.loops, MS, { sf: 3 }), errors: errors((2 * p.L * fr) / p.loops, MS, [[p.L * fr, "λ = 2L ÷ number of loops."]]) }, 2, ["M1 λ from the pattern, v = fλ", `A1 ${pr((2 * p.L * fr) / p.loops, 3)} m s⁻¹`], `λ = 2 × ${fmt(p.L)} ÷ ${p.loops} = ${fmt(sig((2 * p.L) / p.loops, 3))} m. v = ${fmt(fr)} × ${fmt(sig((2 * p.L) / p.loops, 3))} = ${fmt(sig((2 * p.L * fr) / p.loops, 3))} m s⁻¹.`),
          calc("b", "(b)", "Calculate the mass per unit length of the string.", { label: "Mass per unit length:", answer: qty(muMeasured, ["kg m⁻¹", "kg/m"], { sf: 2 }), errors: errors(muMeasured, ["kg m⁻¹", "kg/m"], [[p.T / ((2 * p.L * fr) / p.loops), "μ = T/v²: square the speed."]]) }, 2, ["M1 μ = T/v²", `A1 ${pr(muMeasured, 2)} kg m⁻¹`], `μ = ${fmt(p.T)} ÷ ${fmt(sig((2 * p.L * fr) / p.loops, 3))}² = ${fmt(sig(muMeasured, 3))} kg m⁻¹.`)
        ]
      };
    }
    // hard: tension needed for a target fundamental
    const target = sig(f, 2);
    const Tneed = p.mu * (2 * p.L * target) ** 2;
    return {
      stem: `A wire of vibrating length ${fmt(p.L)} m has a mass per unit length of ${fmt(sig(muG, 2))} g m⁻¹.`,
      parts: [
        calc("a", "(a)", `Calculate the tension needed for the wire's lowest (fundamental) frequency to be ${fmt(target)} Hz.`, { label: "Tension:", answer: qty(Tneed, ["N"], { sf: 2 }), errors: errors(Tneed, ["N"], [[p.mu * (p.L * target) ** 2, "For the fundamental, λ = 2L."], [p.mu * 2 * p.L * target, "T = μv²: square the speed."]]) }, 3, ["M1 λ = 2L, v = fλ", "M1 T = μv²", `A1 ${pr(Tneed, 2)} N`], `λ = ${fmt(2 * p.L)} m, v = ${fmt(target)} × ${fmt(2 * p.L)} = ${fmt(sig(2 * p.L * target, 3))} m s⁻¹. T = ${fmt(p.mu)} × ${fmt(sig(2 * p.L * target, 3))}² = ${fmt(sig(Tneed, 3))} N.`),
        pickOne("b", "(b)", "A student plots the fundamental frequency f against √T for several tensions. What shape is the graph?", "A straight line through the origin", [["A straight line with a positive intercept on the f axis", "f = √T / (2L√μ): there is no constant term."], ["A curve getting steeper", "f is proportional to √T, so f against √T is a straight line."]], "f = v/2L = (1/2L)√(T/μ), so f ∝ √T: a straight line through the origin with gradient 1/(2L√μ).")
      ]
    };
  }
};
