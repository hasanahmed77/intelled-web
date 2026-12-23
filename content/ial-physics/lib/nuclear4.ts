// Nuclear structure, alpha scattering and accelerators (pattern catalogue: content/ial-physics/analysis/patterns/nuclear-structure-and-accelerators.md). Unit 4, spec 4F.
import type { QuestionContent } from "@/features/content/template";
import { C_LIGHT, E_CHARGE, H_PLANCK, U_KG, calc, cap, errors, explain, fmt, lettered, lowerFirst, pickOne, plain, pr, qty, sf, sig, tied, type Pattern, type Point } from "./common";

// ---------------------------------------------------------------------------
// NA1 · Nucleon and proton numbers
// ---------------------------------------------------------------------------

const ISOTOPES: Array<[string, string, number, number]> = [
  ["carbon", "C", 6, 14], ["uranium", "U", 92, 235], ["uranium", "U", 92, 238], ["iodine", "I", 53, 131], ["cobalt", "Co", 27, 60], ["strontium", "Sr", 38, 90],
  ["caesium", "Cs", 55, 137], ["radium", "Ra", 88, 226], ["polonium", "Po", 84, 210], ["thorium", "Th", 90, 232], ["potassium", "K", 19, 40], ["americium", "Am", 95, 241]
];
const nuc = (s: string, Z: number, A: number) => `\\(^{${A}}_{${Z}}\\mathrm{${s}}\\)`;

type NA1 = { k: number; j: number; alpha: number };

export const na1: Pattern<NA1> = {
  pick(rng) {
    return { k: rng.int(0, ISOTOPES.length - 1), j: rng.int(0, ISOTOPES.length - 1), alpha: rng.int(0, 1) };
  },
  accept: (p) => p.j !== p.k && ISOTOPES[p.j][3] - ISOTOPES[p.j][2] !== ISOTOPES[p.k][3] - ISOTOPES[p.k][2],
  build(p, difficulty): QuestionContent {
    const [name, s, Z, A] = ISOTOPES[p.k];
    const neutrons = calc("a", "(a)", `How many neutrons are in a nucleus of ${nuc(s, Z, A)} (${name}-${A})?`, { label: "Neutrons:", answer: plain(A - Z), errors: [{ match: plain(A + Z), feedback: "Neutrons = nucleon number − proton number." }] }, 1, [`B1 ${A - Z}`], `${A} − ${Z} = ${A - Z}.`);
    if (difficulty === "easy") return { stem: "Nuclei are written as \\(^{A}_{Z}\\mathrm{X}\\).", parts: lettered([neutrons, pickOne("b", "(b)", "What do isotopes of an element have in common?", "The same number of protons", [["The same number of neutrons", "Isotopes differ in their numbers of neutrons."], ["The same nucleon number", "Isotopes have different nucleon numbers."]], "Isotopes: same proton number, different neutron numbers.")]) };
    const [n2, s2, Z2, A2] = ISOTOPES[p.j];
    const more = A - Z > A2 - Z2 ? `${name}-${A}` : `${n2}-${A2}`;
    const less = more === `${name}-${A}` ? `${n2}-${A2}` : `${name}-${A}`;
    const compare = pickOne("b", "(b)", `Which nucleus has more neutrons: ${nuc(s, Z, A)} or ${nuc(s2, Z2, A2)}?`, more === `${name}-${A}` ? `${nuc(s, Z, A)}` : `${nuc(s2, Z2, A2)}`, [[more === `${name}-${A}` ? `${nuc(s2, Z2, A2)}` : `${nuc(s, Z, A)}`, `Work out A − Z for each: ${A - Z} and ${A2 - Z2}.`]], `${cap(name)}-${A} has ${A - Z} neutrons and ${n2}-${A2} has ${A2 - Z2}, so ${more} has more than ${less}.`);
    if (difficulty === "medium") return { stem: "Nuclei are written as \\(^{A}_{Z}\\mathrm{X}\\).", parts: lettered([neutrons, compare]) };
    const alpha = p.alpha === 1;
    const dA = alpha ? A - 4 : A;
    const dZ = alpha ? Z - 2 : Z + 1;
    return {
      stem: `A nucleus of ${nuc(s, Z, A)} decays by ${alpha ? "alpha" : "beta-minus"} emission.`,
      parts: lettered([
        calc("a", "(a)", "What is the nucleon number of the daughter nucleus?", { label: "Nucleon number:", answer: plain(dA), errors: alpha ? [{ match: plain(A - 2), feedback: "An alpha particle has 4 nucleons." }] : [{ match: plain(A - 1), feedback: "In beta-minus decay a neutron becomes a proton: the nucleon number doesn't change." }] }, 1, [`B1 ${dA}`], alpha ? `${A} − 4 = ${dA}.` : `Unchanged: ${dA}.`),
        calc("b", "(b)", "What is the proton number of the daughter nucleus?", { label: "Proton number:", answer: plain(dZ), errors: alpha ? [{ match: plain(Z - 4), feedback: "An alpha particle has 2 protons." }] : [{ match: plain(Z - 1), feedback: "A neutron turns into a proton, so Z goes up by 1." }] }, 1, [`B1 ${dZ}`], alpha ? `${Z} − 2 = ${dZ}.` : `${Z} + 1 = ${dZ}.`)
      ])
    };
  }
};

// ---------------------------------------------------------------------------
// NA2 · Alpha scattering
// ---------------------------------------------------------------------------

export const ALPHA: Point[] = [
  { id: "straight", text: "Most alpha particles passed straight through the foil, so most of the atom is empty space", accept: [["most|majority|nearly all|almost all", "straight through|passed through|went through|undeflected|not deflected|weren't deflected|were not deflected|no deflection"], ["empty space|mostly empty|mainly empty|mostly space"]], reject: [["most were deflected|most bounced back|most came back|most were reflected|few passed straight through|most deflected"], ["solid|full of matter|dense atom|atom is dense|filled"]] },
  { id: "deflected", text: "Some were deflected through small angles, so the nucleus is charged (positive, repelling the alpha particles)", accept: [["some|a few|small number|small angle*|slightly", "deflect*|scatter*|repel*"], ["nucleus|centre", "positive*|charged|charge"]], reject: [["deflected by electrons|electrons deflect*|bounced off electrons|negative nucleus|nucleus is negative|attracted by the nucleus"]] },
  { id: "back", text: "A very few bounced back (deflected by more than 90°), so the positive charge and most of the mass are in a tiny, dense nucleus", accept: [["very few|tiny fraction|1 in|one in|small number|very small number|few", "back|backwards|more than 90|over 90|large angle*|reflected|rebound*|bounced"], ["small|tiny|dense|concentrated|very small", "nucleus|centre|core"]], reject: [["most bounced back|many bounced back|large nucleus|nucleus is large|nucleus is big|spread out|evenly spread|spread evenly|evenly distributed|distributed evenly|spread throughout|uniformly|uniform"]] }
];

type NA2 = { k: number; n: number };

export const na2: Pattern<NA2> = {
  pick(rng) {
    return { k: rng.int(0, 2), n: rng.int(0, 16) };
  },
  build(p, difficulty): QuestionContent {
    const obs = [
      ["Most alpha particles passed straight through", "Most of the atom is empty space", [["The nucleus is positive", "That comes from the deflections, not from particles passing straight through."], ["The nucleus contains most of the mass", "That comes from the few that bounced back."]]],
      ["A few alpha particles were deflected through small angles", "The nucleus carries a (positive) charge", [["Most of the atom is empty space", "That comes from the particles that went straight through."], ["Electrons have very little mass", "The electrons barely affect the heavy alpha particles."]]],
      ["A very small number bounced back from the foil", "The mass and positive charge are concentrated in a tiny nucleus", [["Most of the atom is empty space", "That comes from the particles that went straight through."], ["The atom has no overall charge", "Alpha scattering tells us about the nucleus, not the overall charge."]]]
    ][p.k] as [string, string, Array<[string, string]>];
    const which = pickOne("a", "(a)", "Which observation shows that the nucleus is very small and dense?", "A very small number of alpha particles bounced back from the foil", [["Most alpha particles passed straight through", "That shows the atom is mostly empty space."], ["A few alpha particles were deflected through small angles", "That shows the nucleus is charged."]], "Only a tiny, massive, positive nucleus could turn a fast alpha particle back, and rarely, because it is so small.");
    const link = pickOne("b", "(b)", `Observation: ${lowerFirst(obs[0])}. What does it show?`, obs[1], obs[2], `${obs[0]}: ${lowerFirst(obs[1])}.`);
    if (difficulty === "easy") return { stem: "In Rutherford's experiment, alpha particles were fired at a thin gold foil.", parts: lettered([which]) };
    if (difficulty === "medium") return { stem: "In Rutherford's experiment, alpha particles were fired at a thin gold foil.", parts: lettered([which, link]) };
    const N = 2000 + p.n * 500;
    const back = 1 + (p.n % 4);
    return {
      stem: "In Rutherford's experiment, alpha particles were fired at a thin gold foil.",
      parts: lettered([explain("a", "(a)", "Describe the observations and explain what each one shows about the structure of the atom.", ALPHA, 3, "Most alpha particles passed straight through, so the atom is mostly empty space. Some were deflected through small angles, showing the nucleus is positively charged. A very few bounced back, so the positive charge and most of the mass are concentrated in a tiny, dense nucleus."), calc("b", "(b)", `In one run, ${back} out of every ${N} alpha particles bounced back. What fraction is this, as a percentage?`, { label: "Percentage (%):", answer: plain((back / N) * 100, 2), errors: [{ match: plain(back / N, 2), feedback: "Multiply the fraction by 100 for a percentage." }] }, 1, [`B1 ${pr((back / N) * 100, 2)}%`], `${back} ÷ ${N} × 100 = ${fmt(sig((back / N) * 100, 3))}%: tiny, because the nucleus is so small.`)])
    };
  }
};

// ---------------------------------------------------------------------------
// NA3 · Thermionic emission and accelerators
// ---------------------------------------------------------------------------

const IONS = [
  { name: "a proton", q: 1, m: 1.0073 },
  { name: "an alpha particle", q: 2, m: 4.0015 },
  { name: "a deuteron", q: 1, m: 2.0136 },
  { name: "a carbon-12 ion with charge +e", q: 1, m: 12.0 }
];

type NA3 = { V: number; B: number; v: number; k: number };

export const na3: Pattern<NA3> = {
  pick(rng) {
    return { V: rng.int(1, 20) * 100, B: rng.int(10, 90) / 100, v: rng.int(10, 80) / 10, k: rng.int(0, IONS.length - 1) };
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const E = p.V * E_CHARGE;
      return {
        stem: `Electrons released from a heated filament are accelerated through a p.d. of ${p.V} V. e = ${sf(E_CHARGE, 3)} C.`,
        parts: lettered([
          pickOne("a", "(a)", "What is the name of the process that releases electrons from a heated filament?", "Thermionic emission", [["The photoelectric effect", "That needs light; here heat gives the electrons enough energy."], ["Ionisation", "Ionisation is removing electrons from atoms by collisions or radiation."]], "Heating gives free electrons enough energy to escape the metal surface: thermionic emission."),
          calc("b", "(b)", "Calculate the kinetic energy gained by each electron in joules.", { label: "Kinetic energy:", answer: qty(E, ["J"], { sf: 3 }), errors: errors(E, ["J"], [[p.V / E_CHARGE, "Energy = charge × p.d. = eV."]]) }, 1, [`B1 ${sf(E, 3)} J`], `E = eV = ${sf(E_CHARGE, 3)} × ${p.V} = ${sf(E, 3)} J.`)
        ])
      };
    }
    const I = IONS[p.k];
    const m = I.m * U_KG;
    const q = I.q * E_CHARGE;
    const v = p.v * 1e6;
    const r = (m * v) / (q * p.B);
    const stem = `In a cyclotron, ${I.name} (mass ${fmt(I.m)} u, charge +${I.q === 1 ? "" : I.q}e) moves at ${fmt(p.v)} × 10⁶ m s⁻¹ in a magnetic field of ${fmt(p.B)} T. 1 u = ${sf(U_KG, 3)} kg; e = ${sf(E_CHARGE, 3)} C.`;
    const rad = calc("a", "(a)", "Calculate the radius of its circular path.", { label: "Radius:", answer: qty(r, ["m"], { sf: 2 }), errors: errors(r, ["m"], [[(m * v) / (E_CHARGE * p.B), `Its charge is ${I.q}e.`], [(I.m * v) / (q * p.B), "Change the mass to kg."]]) }, 3, ["M1 Bqv = mv²/r", "M1 r = p/BQ", `A1 ${pr(r, 2)} m`], `r = mv/(BQ) = ${sf(m, 3)} × ${sf(v, 2)} ÷ (${fmt(p.B)} × ${sf(q, 3)}) = ${fmt(sig(r, 3))} m.`);
    const dees = pickOne("b", "(b)", "Why must the p.d. across the gap between the dees alternate?", "So the field across the gap always accelerates the particle, which crosses it in opposite directions on each half-turn", [["To keep the particle's speed constant", "The aim is to speed the particle up each time it crosses."], ["Because the magnetic field alternates", "The magnetic field is steady; it's the electric field that must reverse."]], "The particle crosses the gap in alternate directions, so the electric field must reverse each half-turn.");
    if (difficulty === "medium") return { stem, parts: lettered([rad, dees]) };
    return {
      stem,
      parts: lettered([
        rad,
        pickOne("b", "(b)", "Another particle moves at the same speed in the same field. Its path has twice the radius. What could it be?", I.q === 2 ? "A particle with the same charge and twice the mass" : "A particle with twice the mass and the same charge", [["A particle with twice the charge and the same mass", "r = mv/(BQ): doubling Q halves r."], ["A particle with half the mass and the same charge", "Halving m halves r."]], "r = mv/(BQ): at the same v and B, r ∝ m/Q, so twice the radius means twice m/Q."),
        dees
      ])
    };
  }
};

// ---------------------------------------------------------------------------
// NA4 · High energies for probing nucleons
// ---------------------------------------------------------------------------

export const HIGH_E: Point[] = [
  { id: "wavelength", text: "High-energy electrons have a large momentum, so their de Broglie wavelength is short (λ = h/p)", accept: [[tied(["wavelength", "de broglie wavelength", "λ"], "down")], ["wavelength is very short|wavelength is very small|wavelength is short|wavelength is small|wavelength is tiny|very short wavelength|very small wavelength|short wavelength|shorter wavelength|small wavelength|smaller wavelength|small de broglie wavelength|short de broglie wavelength|smaller de broglie wavelength"]], reject: [[`${tied(["wavelength", "de broglie wavelength"], "up")}|long wavelength|longer wavelength|large wavelength|larger wavelength`]] },
  { id: "size", text: "The wavelength must be about the size of a nucleon (about 10⁻¹⁵ m) for the electrons to be diffracted by it and show its structure", accept: [["size|similar|comparable|same order|about the same|10⁻¹⁵|10^-15|1 fm|diameter|width", "nucle*|proton*|neutron*|structure|quark*"], ["diffract*|resolv*|detail|structure"]], reject: [["much larger than the nucleus|much bigger than the nucleus|larger than the nucleus"]] }
];

type NA4 = { E: number };

export const na4: Pattern<NA4> = {
  pick(rng) {
    return { E: rng.int(5, 200) / 10 };
  },
  build(p, difficulty): QuestionContent {
    const EJ = p.E * 1e9 * E_CHARGE;
    const conv = calc("a", "(a)", `Convert ${fmt(p.E)} GeV to joules. e = ${sf(E_CHARGE, 3)} C.`, { label: "Energy:", answer: qty(EJ, ["J"], { sf: 3 }), errors: errors(EJ, ["J"], [[p.E * 1e6 * E_CHARGE, "1 GeV = 10⁹ eV."], [(p.E * 1e9) / E_CHARGE, "Multiply by e to change eV into J."]]) }, 1, [`B1 ${sf(EJ, 3)} J`], `${fmt(p.E)} × 10⁹ × ${sf(E_CHARGE, 3)} = ${sf(EJ, 3)} J.`);
    const stem = `Electrons with an energy of ${fmt(p.E)} GeV are scattered off nuclei to investigate the structure of nucleons.`;
    if (difficulty === "easy") return { stem, parts: lettered([conv]) };
    // at these energies p ≈ E/c
    const pm = EJ / 3e8;
    const lam = H_PLANCK / pm;
    const wl = calc("b", "(b)", `At this energy the electron's momentum is E/c. Calculate its de Broglie wavelength. h = ${sf(H_PLANCK, 3)} J s; c = ${sf(C_LIGHT, 3)} m s⁻¹.`, { label: "Wavelength:", answer: qty(lam, ["m"], { sf: 2 }), errors: errors(lam, ["m"], [[H_PLANCK / EJ, "Momentum = E/c: divide the energy by c first."]]) }, 2, ["M1 p = E/c", `A1 ${sf(lam, 2)} m`], `p = ${sf(EJ, 3)} ÷ (${sf(C_LIGHT, 3)}) = ${sf(pm, 3)} kg m s⁻¹. λ = h/p = ${sf(lam, 3)} m.`);
    if (difficulty === "medium") return { stem, parts: lettered([conv, wl]) };
    return { stem, parts: lettered([wl, explain("b", "(b)", "Explain why such high energies are needed to investigate the structure of nucleons.", HIGH_E, 2, "High-energy electrons have a large momentum, so their de Broglie wavelength is very short. It needs to be about the size of a nucleon, around 10⁻¹⁵ m, for the electrons to be diffracted by it and reveal its structure.")]) };
  }
};


