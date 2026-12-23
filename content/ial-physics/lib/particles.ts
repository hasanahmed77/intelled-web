// Particle physics (pattern catalogue: content/ial-physics/analysis/patterns/particle-physics.md). Unit 4, spec 4G.
import type { QuestionContent } from "@/features/content/template";
import { C_LIGHT, E_CHARGE, M_E, M_P, calc, cap, errors, explain, fmt, lettered, pickOne, pr, qty, sf, sig, tied, type Pattern, type Point } from "./common";

// ---------------------------------------------------------------------------
// PP1 · Mass-energy, MeV and GeV
// ---------------------------------------------------------------------------

const PARTICLES = [
  { name: "an electron", pair: "an electron and a positron", m: M_E },
  { name: "a proton", pair: "a proton and an antiproton", m: M_P },
  { name: "a muon", pair: "a muon and an antimuon", m: 1.88e-28 }
];

type PP1 = { k: number; E: number; x: number };

export const pp1: Pattern<PP1> = {
  pick(rng) {
    return { k: rng.int(0, PARTICLES.length - 1), E: rng.int(110, 300) / 100, x: rng.int(5, 950) };
  },
  build(p, difficulty): QuestionContent {
    const P = PARTICLES[p.k];
    const E0 = P.m * C_LIGHT ** 2;
    const MeV = E0 / E_CHARGE / 1e6;
    const rest = calc("a", "(a)", `Calculate the rest energy of ${P.name} (mass ${sf(P.m, 3)} kg) in MeV. c = ${sf(C_LIGHT, 3)} m s⁻¹; e = ${sf(E_CHARGE, 3)} C.`, { label: "Rest energy:", answer: qty(MeV, ["MeV"], { sf: 3 }), errors: errors(MeV, ["MeV"], [[E0 / E_CHARGE, "1 MeV = 10⁶ eV."], [(P.m * C_LIGHT) / E_CHARGE / 1e6, "E = mc²: square c."]]) }, 2, ["M1 E = mc²", `A1 ${pr(MeV, 3)} MeV`], `E = ${sf(P.m, 3)} × (${sf(C_LIGHT, 3)})² = ${sf(E0, 3)} J = ${fmt(sig(MeV, 3))} MeV.`);
    const XJ = p.x * 1e6 * E_CHARGE;
    const conv = calc("b", "(b)", `A particle has a kinetic energy of ${p.x} MeV. Convert this to joules.`, { label: "Energy:", answer: qty(XJ, ["J"], { sf: 3 }), errors: errors(XJ, ["J"], [[p.x * E_CHARGE, "1 MeV = 10⁶ eV."], [(p.x * 1e6) / E_CHARGE, "Multiply by e to change eV into J."]]) }, 1, [`B1 ${sf(XJ, 3)} J`], `${p.x} × 10⁶ × ${sf(E_CHARGE, 3)} = ${sf(XJ, 3)} J.`);
    if (difficulty === "easy") return { stem: "Mass and energy are related by E = mc².", parts: lettered([rest, conv]) };
    const pair = calc("b", "(b)", `Calculate the minimum photon energy, in MeV, needed to create ${P.pair}.`, { label: "Minimum energy:", answer: qty(2 * MeV, ["MeV"], { sf: 3 }), errors: errors(2 * MeV, ["MeV"], [[MeV, "Two particles are created: twice the rest energy."]]) }, 1, [`B1 ${pr(2 * MeV, 3)} MeV`], `2 × ${fmt(sig(MeV, 4))} = ${fmt(sig(2 * MeV, 4))} MeV, so ${fmt(sig(2 * MeV, 3))} MeV.`);
    if (difficulty === "medium") return { stem: "Mass and energy are related by E = mc².", parts: lettered([rest, pair, conv]) };
    const Eph = sig(2 * MeV * p.E, 3);
    const ke = (Eph - 2 * MeV) / 2;
    return {
      stem: `A photon of energy ${fmt(Eph)} MeV creates ${P.pair}.`,
      parts: lettered([
        rest,
        calc("b", "(b)", "The two particles share the extra energy equally. Calculate the kinetic energy of each, in MeV.", { label: "Kinetic energy:", answer: qty(ke, ["MeV"], { sf: 2 }), errors: errors(ke, ["MeV"], [[Eph - 2 * MeV, "Share the extra energy between the two particles."], [(Eph - MeV) / 2, "Subtract the rest energy of both particles."]]) }, 3, ["M1 rest energy of the pair", "M1 extra = photon energy − 2mc²", `A1 ${pr(ke, 2)} MeV`], `Rest energy of the pair = 2 × ${fmt(sig(MeV, 4))} = ${fmt(sig(2 * MeV, 4))} MeV. Extra energy = ${fmt(Eph)} − ${fmt(sig(2 * MeV, 4))} = ${fmt(sig(Eph - 2 * MeV, 4))} MeV; each gets ${fmt(sig(ke, 3))} MeV.`),
        pickOne("c", "(c)", "Why can't a single photon in empty space create just one electron?", "Charge would not be conserved", [["The photon doesn't have enough energy", "Even with enough energy, one charged particle alone breaks charge conservation."], ["Photons can only create protons", "Photons create particle–antiparticle pairs of any kind, given the energy."]], "A photon has no charge, so the particles created must have total charge zero: a particle and its antiparticle.")
      ])
    };
  }
};

// ---------------------------------------------------------------------------
// PP2 · Quarks, leptons and hadrons
// ---------------------------------------------------------------------------

const CHARGE_WORDS: Record<string, string> = { "+1": "+1 (positive)", "0": "0 (neutral)", "−1": "−1 (negative)", "+2": "+2 (doubly positive)" };
const HADRONS: Array<{ name: string; q: string; charge: string; type: "baryon" | "meson" }> = [
  { name: "proton", q: "uud", charge: "+1", type: "baryon" },
  { name: "neutron", q: "udd", charge: "0", type: "baryon" },
  { name: "π⁺ (pion)", q: "u d̄", charge: "+1", type: "meson" },
  { name: "π⁻ (pion)", q: "ū d", charge: "−1", type: "meson" },
  { name: "K⁺ (kaon)", q: "u s̄", charge: "+1", type: "meson" },
  { name: "Λ⁰ (lambda)", q: "uds", charge: "0", type: "baryon" },
  { name: "Σ⁺ (sigma)", q: "uus", charge: "+1", type: "baryon" },
  { name: "antiproton", q: "ū ū d̄", charge: "−1", type: "baryon" }
];

type PP2 = { k: number; j: number };

export const pp2: Pattern<PP2> = {
  pick(rng) {
    return { k: rng.int(0, HADRONS.length - 1), j: rng.int(0, 3) };
  },
  build(p, difficulty): QuestionContent {
    const H = HADRONS[p.k];
    const cls = pickOne("a", "(a)", `The ${H.name} is a hadron. Is it a baryon or a meson?`, H.type === "baryon" ? "A baryon (three quarks or three antiquarks)" : "A meson (a quark and an antiquark)", [[H.type === "baryon" ? "A meson (a quark and an antiquark)" : "A baryon (three quarks or three antiquarks)", `Its quark content is ${H.q}.`], ["A lepton", "Leptons are fundamental and contain no quarks."]], `${cap(H.name)}: ${H.q}, so a ${H.type}.`);
    const fundamental = pickOne("b", "(b)", "Which of these is a fundamental particle?", ["An electron", "A muon", "A neutrino", "An up quark"][p.j], [["A proton", "A proton is made of three quarks."], ["A neutron", "A neutron is made of three quarks."], ["A pion", "A pion is a quark and an antiquark."]], "Leptons (electron, muon, neutrinos) and quarks are fundamental; hadrons are made of quarks.");
    if (difficulty === "easy") return { stem: "Particles can be classified as hadrons or leptons.", parts: lettered([cls, fundamental]) };
    const charge = pickOne("b", "(b)", `What is the charge of a particle with quark content ${H.q}? (u: +⅔, d: −⅓, s: −⅓; antiquarks opposite)`, CHARGE_WORDS[H.charge], (["+1", "0", "−1", "+2"].filter((c) => c !== H.charge).slice(0, 3).map((c) => [CHARGE_WORDS[c], "Add the quark charges, remembering antiquarks have the opposite charge."] as [string, string])), `${H.q} gives a total charge of ${H.charge}.`);
    if (difficulty === "medium") return { stem: "Particles can be classified as hadrons or leptons.", parts: lettered([cls, charge]) };
    return {
      stem: "Particles can be classified as hadrons or leptons.",
      parts: lettered([cls, charge, pickOne("c", "(c)", "How does an antiparticle differ from its particle?", "Same mass, opposite charge (and opposite quantum numbers)", [["Opposite mass, same charge", "Antiparticles have the same (positive) mass."], ["Same mass and charge, opposite spin only", "The charge is opposite too."]], "An antiparticle has the same mass but opposite charge, baryon number and lepton number.")])
    };
  }
};

// ---------------------------------------------------------------------------
// PP3 · Conservation laws
// ---------------------------------------------------------------------------

type Rx = { eq: string; Q: [number, number]; B: [number, number]; L: [number, number]; missing?: string; missingWrong?: Array<[string, string]>; eqMissing?: string };

const REACTIONS: Rx[] = [
  { eq: "n → p + e⁻ + ν̄ₑ", Q: [0, 0], B: [1, 1], L: [0, 0], eqMissing: "n → p + e⁻ + X", missing: "an electron antineutrino", missingWrong: [["an electron neutrino", "Lepton number: the electron has L = +1, so X needs L = −1: an antineutrino."], ["a positron", "Charge is already balanced, so X must be neutral."]] },
  { eq: "p → n + e⁺ + νₑ", Q: [1, 1], B: [1, 1], L: [0, 0], eqMissing: "p → n + e⁺ + X", missing: "an electron neutrino", missingWrong: [["an electron antineutrino", "The positron has L = −1, so X needs L = +1: a neutrino."], ["an electron", "Charge is already balanced, so X must be neutral."]] },
  { eq: "π⁻ + p → n + π⁰", Q: [0, 0], B: [1, 1], L: [0, 0] },
  { eq: "p + p → p + p + π⁰", Q: [2, 2], B: [2, 2], L: [0, 0] },
  { eq: "p + p → p + n + π⁺", Q: [2, 2], B: [2, 2], L: [0, 0] },
  { eq: "μ⁻ → e⁻ + ν̄ₑ + ν_μ", Q: [-1, -1], B: [0, 0], L: [1, 1] },
  { eq: "p + e⁻ → n + νₑ", Q: [0, 0], B: [1, 1], L: [1, 1] },
  { eq: "p → π⁺ + π⁰", Q: [1, 1], B: [1, 0], L: [0, 0] },
  { eq: "n → p + e⁻", Q: [0, 0], B: [1, 1], L: [0, 1] },
  { eq: "p + p → p + π⁺", Q: [2, 1], B: [2, 1], L: [0, 0] }
];

type PP3 = { k: number; m: number };

export const pp3: Pattern<PP3> = {
  pick(rng) {
    return { k: rng.int(0, REACTIONS.length - 1), m: rng.int(0, 1) };
  },
  build(p, difficulty): QuestionContent {
    const R = REACTIONS[p.k];
    const ok = (x: [number, number]) => x[0] === x[1];
    const n = (x: number) => (x < 0 ? `−${-x}` : String(x));
    const pair = (x: [number, number]) => `${n(x[0])} → ${n(x[1])}`;
    const all = ok(R.Q) && ok(R.B) && ok(R.L);
    const qPart = pickOne("a", "(a)", `Is charge conserved in ${R.eq}?`, ok(R.Q) ? "Yes" : "No", [[ok(R.Q) ? "No" : "Yes", `Total charge: ${n(R.Q[0])} before and ${n(R.Q[1])} after.`]], `Charge: ${pair(R.Q)}.`);
    if (difficulty === "easy") return { stem: "Particle interactions must conserve charge, baryon number and lepton number.", parts: lettered([qPart]) };
    if (difficulty === "medium") {
      const M = REACTIONS[p.m];
      return {
        stem: "Particle interactions must conserve charge, baryon number and lepton number.",
        parts: lettered([qPart, pickOne("b", "(b)", `In the decay ${M.eqMissing}, what is particle X?`, M.missing as string, M.missingWrong as Array<[string, string]>, `X must balance charge, baryon number and lepton number: ${M.missing}.`)])
      };
    }
    return {
      stem: `Consider the interaction ${R.eq}.`,
      parts: lettered([
        pickOne("a", "(a)", "Is baryon number conserved?", ok(R.B) ? "Yes" : "No", [[ok(R.B) ? "No" : "Yes", `Baryon number: ${n(R.B[0])} before and ${n(R.B[1])} after (baryons +1, mesons and leptons 0).`]], `Baryon number: ${pair(R.B)}.`),
        pickOne("b", "(b)", "Is lepton number conserved?", ok(R.L) ? "Yes" : "No", [[ok(R.L) ? "No" : "Yes", `Lepton number: ${n(R.L[0])} before and ${n(R.L[1])} after (leptons +1, antileptons −1).`]], `Lepton number: ${pair(R.L)}.`),
        pickOne("c", "(c)", "Can this interaction happen?", all ? "Yes: charge, baryon number and lepton number are all conserved" : "No: it breaks at least one conservation law", [[all ? "No: it breaks at least one conservation law" : "Yes: charge, baryon number and lepton number are all conserved", `Charge ${pair(R.Q)}, baryon number ${pair(R.B)}, lepton number ${pair(R.L)}.`]], all ? "All three are conserved, so it is allowed." : "At least one quantity isn't conserved, so it can't happen.")
      ])
    };
  }
};

// ---------------------------------------------------------------------------
// PP4 · Relativistic lifetime
// ---------------------------------------------------------------------------

const LIFETIME_NOUNS = ["lifetime", "half-life", "half life", "time", "clock", "clocks"];

export const MUONS: Point[] = [
  { id: "dilate", text: "The muons move at almost the speed of light, so in the Earth's frame their lifetime (half-life) is longer: time dilation", accept: [["time dilation|dilat*"], [`${tied(LIFETIME_NOUNS, "up")}|lives longer|live longer|last longer|lasts longer|clocks run slow|time runs slow|time passes more slowly|time slows down|slower for the muon`]], reject: [[`${tied(["lifetime", "half-life", "half life"], "down")}|faster than light|faster than the speed of light|lives shorter|shorter lifetime`]] },
  { id: "further", text: "So they travel a longer distance before decaying, and more reach the ground than expected", accept: [["further|farther|longer distance|more distance|enough time|reach the ground|reach the surface|reach the earth|more of them reach|more muons reach|more reach"]], reject: [["fewer reach|fewer muons reach|less reach|don't reach|do not reach"]] }
];

type PP4 = { v: number; h: number; t: number };

export const pp4: Pattern<PP4> = {
  pick(rng) {
    return { v: rng.int(980, 998) / 1000, h: rng.int(5, 15), t: 22 };
  },
  build(p, difficulty): QuestionContent {
    const dist = p.v * C_LIGHT * 2.2e-6;
    const stem = `Muons are made high in the atmosphere, about ${p.h} km up, and travel down at ${fmt(p.v)}c. A muon at rest has a mean lifetime of 2.2 μs. c = ${sf(C_LIGHT, 3)} m s⁻¹.`;
    const d = calc("a", "(a)", "Ignoring relativity, calculate how far a muon would travel in one mean lifetime.", { label: "Distance:", answer: qty(dist, ["m"], { sf: 2 }), errors: errors(dist, ["m"], [[p.v * C_LIGHT * 2.2, "Change μs to s."]]) }, 2, ["M1 d = vt", `A1 ${pr(dist, 2)} m`], `d = ${fmt(p.v)} × ${sf(C_LIGHT, 3)} × 2.2 × 10⁻⁶ = ${fmt(sig(dist, 3))} m.`);
    if (difficulty === "easy") return { stem, parts: lettered([d, pickOne("b", "(b)", "Measured in the Earth's frame, how does the lifetime of a fast muon compare with 2.2 μs?", "It is longer", [["It is shorter", "Moving clocks run slow (time dilation), so the lifetime measured from the Earth is longer."], ["It is the same", "At speeds close to c, time dilation is large."]], "Time dilation: a fast-moving muon's lifetime, measured from the Earth, is longer.")]) };
    const why = explain("b", "(b)", "Many more muons reach the ground than this distance suggests. Explain why.", MUONS, 2, "The muons travel close to the speed of light, so time dilation makes their lifetime longer in the Earth's frame. So they travel further before decaying, and many more reach the ground.");
    if (difficulty === "medium") return { stem, parts: lettered([d, why]) };
    const gamma = 1 / Math.sqrt(1 - p.v ** 2);
    return {
      stem,
      parts: lettered([
        d,
        calc("b", "(b)", "Calculate the mean lifetime in the Earth's frame, using t = t₀/√(1 − v²/c²).", { label: "Lifetime:", answer: qty(2.2e-6 * gamma, ["s"], { sf: 2 }), errors: errors(2.2e-6 * gamma, ["s"], [[2.2e-6 / gamma, "The moving muon's lifetime is longer: multiply by γ = 1/√(1 − v²/c²)."]]) }, 2, ["M1 γ = 1/√(1 − v²/c²)", `A1 ${sf(2.2e-6 * gamma, 2)} s`], `γ = 1/√(1 − ${fmt(p.v)}²) = ${fmt(sig(gamma, 3))}; t = ${fmt(sig(gamma, 3))} × 2.2 μs = ${sf(2.2e-6 * gamma, 3)} s.`),
        why
      ])
    };
  }
};
