// Photons, the photoelectric effect and energy levels (pattern catalogue: content/ial-physics/analysis/patterns/photons-and-photoelectric-effect.md). Unit 2, spec 2E.
import type { QuestionContent } from "@/features/content/template";
import { C_LIGHT, E_CHARGE, H_PLANCK, calc, errors, explain, fmt, lettered, pickOne, pr, qty, sf, sig, type Pattern, type Point } from "./common";

const J = ["J"];
const HZ = ["Hz", "s⁻¹"];
const CONSTS = `h = ${sf(H_PLANCK, 3)} J s; c = ${sf(C_LIGHT, 3)} m s⁻¹; e = ${sf(E_CHARGE, 3)} C.`;

// ---------------------------------------------------------------------------
// PH1 · Photon energy and number of photons
// ---------------------------------------------------------------------------

const SOURCES = [
  { name: "a red laser pointer", nm: [630, 670], P: [1, 5], unit: "mW" },
  { name: "a green laser pointer", nm: [520, 540], P: [1, 5], unit: "mW" },
  { name: "an ultraviolet lamp", nm: [250, 370], P: [5, 40], unit: "W" },
  { name: "an infrared LED", nm: [850, 950], P: [10, 80], unit: "mW" }
];

type PH1 = { w: number; nm: number; P: number; f: number; I: number; A: number };

export const ph1: Pattern<PH1> = {
  pick(rng) {
    const w = rng.int(0, SOURCES.length - 1);
    const s = SOURCES[w];
    return { w, nm: rng.int(s.nm[0], s.nm[1]), P: rng.int(s.P[0], s.P[1]), f: rng.int(40, 90) / 10, I: rng.int(20, 120) * 10, A: rng.int(5, 60) };
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const f = p.f * 1e14;
      const E = H_PLANCK * f;
      return {
        stem: `Light has a frequency of ${fmt(p.f)} × 10¹⁴ Hz. ${CONSTS}`,
        parts: [
          calc("a", "(a)", "Calculate the energy of one photon of this light.", { label: "Energy:", answer: qty(E, J, { sf: 3 }), errors: errors(E, J, [[H_PLANCK / f, "E = hf: multiply."]]) }, 2, ["M1 E = hf", `A1 ${sf(E, 3)} J`], `E = ${sf(H_PLANCK, 3)} × ${sf(f, 2)} = ${sf(E, 3)} J.`),
          calc("b", "(b)", "Give this energy in electronvolts.", { label: "Energy:", answer: qty(E / E_CHARGE, ["eV"], { sf: 3 }), errors: errors(E / E_CHARGE, ["eV"], [[E * E_CHARGE, "1 eV = 1.60 × 10⁻¹⁹ J: divide by e to change joules into eV."]]) }, 1, [`B1 ${pr(E / E_CHARGE, 3)} eV`], `${sf(E, 3)} ÷ ${sf(E_CHARGE, 3)} = ${fmt(sig(E / E_CHARGE, 3))} eV.`)
        ]
      };
    }
    const s = SOURCES[p.w];
    const lam = p.nm * 1e-9;
    const E = (H_PLANCK * C_LIGHT) / lam;
    const P = s.unit === "mW" ? p.P / 1000 : p.P;
    const N = P / E;
    const stem = `${s.name[0].toUpperCase() + s.name.slice(1)} emits light of wavelength ${p.nm} nm with an output power of ${p.P} ${s.unit}. ${CONSTS}`;
    const ePart = calc("a", "(a)", "Calculate the energy of one photon.", { label: "Energy:", answer: qty(E, J, { sf: 3 }), errors: errors(E, J, [[(H_PLANCK * C_LIGHT) / p.nm, "Change nm to m: × 10⁻⁹."], [H_PLANCK * lam, "E = hc/λ: divide by the wavelength."]]) }, 2, ["M1 E = hc/λ with λ in m", `A1 ${sf(E, 3)} J`], `E = ${sf(H_PLANCK, 3)} × ${sf(C_LIGHT, 3)} ÷ ${sf(lam, 3)} = ${sf(E, 3)} J.`);
    const nPart = calc("b", "(b)", "Calculate the number of photons emitted each second.", { label: "Photons per second:", answer: qty(N, ["s⁻¹"], { sf: 2 }), errors: errors(N, ["s⁻¹"], [[P * E, "Number per second = power ÷ energy per photon."], ...(s.unit === "mW" ? [[p.P / E, "Change mW to W."] as [number, string]] : [])]) }, 2, ["M1 N = P/E", `A1 ${sf(N, 2)} s⁻¹`], `N = ${sf(P, 2)} ÷ ${sf(E, 3)} = ${sf(N, 3)} photons per second.`);
    if (difficulty === "medium") return { stem, parts: [ePart, nPart] };
    // hard: sunlight on a solar panel (intensity × area)
    const Pin = p.I * (p.A / 100);
    const Np = Pin / ((H_PLANCK * C_LIGHT) / 550e-9);
    return {
      stem: `Sunlight of intensity ${p.I} W m⁻² falls on a solar cell of area ${p.A} cm × 10 cm. Take the light to be all of wavelength 550 nm. ${CONSTS}`,
      parts: [
        calc("a", "(a)", "Calculate the power of the light falling on the cell.", { label: "Power:", answer: qty(Pin / 10, ["W"], { sf: 2 }), errors: errors(Pin / 10, ["W"], [[p.I * p.A * 10, "Change the area to m²: 1 cm² = 10⁻⁴ m²."]]) }, 2, ["M1 area in m²", `A1 ${pr(Pin / 10, 2)} W`], `Area = ${p.A} × 10 cm² = ${sf(p.A * 10 * 1e-4, 2)} m². P = ${p.I} × ${sf(p.A * 10 * 1e-4, 2)} = ${fmt(sig(Pin / 10, 3))} W.`),
        calc("b", "(b)", "Calculate the number of photons reaching the cell each second.", { label: "Photons per second:", answer: qty(Np / 10, ["s⁻¹"], { sf: 2 }), errors: errors(Np / 10, ["s⁻¹"], [[(Pin / 10) * ((H_PLANCK * C_LIGHT) / 550e-9), "Number per second = power ÷ energy of one photon."]]) }, 3, ["M1 E = hc/λ", "M1 N = P/E", `A1 ${sf(Np / 10, 2)} s⁻¹`], `E = hc/λ = ${sf((H_PLANCK * C_LIGHT) / 550e-9, 3)} J. N = ${fmt(sig(Pin / 10, 3))} ÷ ${sf((H_PLANCK * C_LIGHT) / 550e-9, 3)} = ${sf(Np / 10, 3)} s⁻¹.`)
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// PH2 · The photoelectric effect
// ---------------------------------------------------------------------------

export const PHOTOELECTRIC: Point[] = [
  { id: "one", text: "Each photon gives all its energy to one electron (one-to-one interaction)", accept: [["one electron|single electron|one photon|single photon|1 photon|1 electron|one to one|one-to-one", "one|single|1|all its energy|all of its energy|absorb*|transfer*|gives|interact*"]], reject: [["build* up|over time|several photons|many photons are absorbed by one electron|electron absorbs energy gradually|gradually absorbs|accumulat*"]] },
  { id: "hf", text: "The energy of each photon is hf, so it depends on the frequency, not the intensity", accept: [["hf|planck"], ["photon energy|energy of a photon|energy of each photon|energy of the photon|photon's energy|photons energy|energy of one photon", "frequency|wavelength"]], reject: [["energy depends on the intensity|energy of a photon depends on intensity|photon energy depends on intensity|brighter light has more energetic photons|intensity increases the photon energy|depends on brightness"]] },
  { id: "threshold", text: "An electron is released only if the photon energy is at least the work function (f at or above the threshold frequency)", accept: [["work function|threshold", "greater|more|larger|bigger|exceed*|at least|enough|equal|above|higher|minimum"]], reject: [["less than the work function|below the work function|smaller than the work function|below the threshold frequency an electron is released|lower than the threshold frequency releases"]] },
  { id: "intensity", text: "Below the threshold frequency no electrons are emitted however intense the light, because one photon still has too little energy", accept: [["intens*|bright*|more photons|number of photons", "no electrons|not emitted|no emission|doesn't matter|does not matter|still|however|no matter|won't|will not|can't|cannot|only increases the number|only more electrons|more electrons|number of electrons"]], reject: [["intense light gives faster electrons|brighter light gives faster electrons|more intense light gives more energy to each electron|intensity increases the kinetic energy|intensity increases the speed|brighter light makes the electrons faster|electrons faster with intensity"]] }
];

const METALS = [
  { name: "caesium", phi: 2.1 },
  { name: "potassium", phi: 2.3 },
  { name: "sodium", phi: 2.4 },
  { name: "calcium", phi: 2.9 },
  { name: "zinc", phi: 4.3 },
  { name: "copper", phi: 4.7 }
];

type PH2 = { m: number; nm: number };

export const ph2: Pattern<PH2> = {
  pick(rng) {
    return { m: rng.int(0, METALS.length - 1), nm: rng.int(150, 450) };
  },
  // the light must release electrons, with a clear margin over the work function
  accept: (p) => (H_PLANCK * C_LIGHT) / (p.nm * 1e-9) / E_CHARGE > METALS[p.m].phi + 0.3,
  build(p, difficulty): QuestionContent {
    const M = METALS[p.m];
    const phiJ = M.phi * E_CHARGE;
    const E = (H_PLANCK * C_LIGHT) / (p.nm * 1e-9);
    const Ek = E - phiJ;
    const stem = `Ultraviolet light of wavelength ${p.nm} nm shines on a clean ${M.name} surface. The work function of ${M.name} is ${M.phi} eV. ${CONSTS}`;
    const ek = calc("a", "(a)", "Calculate the maximum kinetic energy of the emitted electrons.", { label: "Maximum kinetic energy:", answer: qty(Ek, J, { sf: 2 }), errors: errors(Ek, J, [[E, "Subtract the work function: hf = φ + Ek(max)."], [E - M.phi, "Change the work function from eV to J before subtracting."], [E + phiJ, "hf = φ + Ek(max), so Ek(max) = hf − φ."]]) }, 3, ["M1 E = hc/λ", "M1 φ in J", `A1 ${sf(Ek, 2)} J`], `E = hc/λ = ${sf(E, 3)} J. φ = ${M.phi} × ${sf(E_CHARGE, 3)} = ${sf(phiJ, 3)} J. Ek(max) = ${sf(Ek, 3)} J.`);
    const f0 = phiJ / H_PLANCK;
    const thr = calc("b", "(b)", `Calculate the threshold frequency for ${M.name}.`, { label: "Threshold frequency:", answer: qty(f0, HZ, { sf: 2 }), errors: errors(f0, HZ, [[M.phi / H_PLANCK, "Change the work function to joules first."]]) }, 2, ["M1 φ = hf₀", `A1 ${sf(f0, 2)} Hz`], `f₀ = φ/h = ${sf(phiJ, 3)} ÷ ${sf(H_PLANCK, 3)} = ${sf(f0, 3)} Hz.`);
    if (difficulty === "easy") return { stem, parts: [ek, pickOne("b", "(b)", "The intensity of the light is doubled. What happens to the maximum kinetic energy of the electrons?", "It stays the same.", [["It doubles.", "More intense light means more photons per second, not more energetic photons."], ["It halves.", "The energy per photon is unchanged."]], "Each electron gets the energy of one photon, hf; intensity changes only the number of photons per second.")] };
    if (difficulty === "medium") return { stem, parts: [ek, thr] };
    return {
      stem: `Light of different frequencies is shone on a metal surface in turn. Above a certain frequency electrons are emitted straight away, however dim the light; below it, none are emitted, however bright. ${CONSTS}`,
      parts: lettered([
        explain("a", "(a)", "Explain these observations using the photon model of light.", PHOTOELECTRIC, 4, "Light arrives as photons, each of energy hf. One photon gives all its energy to one electron. An electron can escape only if hf is at least the work function, so there is a threshold frequency. Below it, a brighter light only means more photons, each still with too little energy, so no electrons are emitted."),
        { ...thr, stem: `The work function of ${M.name} is ${M.phi} eV. Calculate its threshold frequency.` },
        { ...ek, stem: `Light of wavelength ${p.nm} nm shines on the ${M.name}. Calculate the maximum kinetic energy of the emitted electrons.` }
      ])
    };
  }
};

// ---------------------------------------------------------------------------
// PH3 · Energy levels and line spectra
// ---------------------------------------------------------------------------

export const LINES: Point[] = [
  { id: "levels", text: "Electrons in atoms can only have certain (discrete) energy levels", accept: [["discrete energy levels|discrete energy level|discrete levels|discrete energies|discrete energy states|discrete values of energy|discrete amounts of energy|certain energy levels|certain energy level|certain levels|certain energies|certain energy states|certain values of energy|certain amounts of energy|fixed energy levels|fixed energy level|fixed levels|fixed energies|fixed energy states|fixed values of energy|fixed amounts of energy|specific energy levels|specific energy level|specific levels|specific energies|specific energy states|specific values of energy|specific amounts of energy|particular energy levels|particular energy level|particular levels|particular energies|particular energy states|particular values of energy|particular amounts of energy|definite energy levels|definite energy level|definite levels|definite energies|definite energy states|definite values of energy|definite amounts of energy|quantised energy levels|quantised energy level|quantised levels|quantised energies|quantised energy states|quantised values of energy|quantised amounts of energy|quantized energy levels|quantized energy level|quantized levels|quantized energies|quantized energy states|quantized values of energy|quantized amounts of energy|only have energy levels|only have energy level|only have levels|only have energies|only have energy states|only have values of energy|only have amounts of energy|only certain energy levels|only certain energy level|only certain levels|only certain energies|only certain energy states|only certain values of energy|only certain amounts of energy|only specific energy levels|only specific energy level|only specific levels|only specific energies|only specific energy states|only specific values of energy|only specific amounts of energy"]] },
  { id: "difference", text: "A photon is emitted when an electron falls to a lower level, with energy equal to the difference between the levels", accept: [["difference|gap|between", "level*|energy"], ["drop*|fall*|falls|moves down|de-excit*|lower level|lower energy level|returns to a lower"]], reject: [["moves up to a higher level and emits|rises to a higher level and emits|jumps up and emits|moves to a higher level and gives out"]] },
  { id: "frequency", text: "Only certain photon energies, and so certain frequencies (wavelengths), are produced: E = hf", accept: [["frequenc*|wavelength*|colour*|lines", "certain|specific|particular|only|discrete|fixed|definite"], ["E = hf|hf|ΔE = hf|E=hf"]] }
];

const LEVELS = [
  [-13.6, -3.4, -1.51, -0.85],
  [-10.4, -5.5, -3.7, -1.6],
  [-5.1, -3.0, -1.9, -1.4],
  [-8.8, -4.2, -2.6, -1.1],
  [-6.4, -3.6, -2.2, -0.9]
];

type PH3 = { a: number; i: number; j: number };

export const ph3: Pattern<PH3> = {
  pick(rng) {
    const a = rng.int(0, LEVELS.length - 1);
    const [i, j] = rng.shuffle([0, 1, 2, 3]).slice(0, 2).sort((x, y) => x - y);
    return { a, i, j };
  },
  build(p, difficulty): QuestionContent {
    const L = LEVELS[p.a];
    const low = L[p.i];
    const high = L[p.j];
    const dE = high - low;
    const dJ = dE * E_CHARGE;
    const lam = (H_PLANCK * C_LIGHT) / dJ;
    const m = (x: number) => `−${Math.abs(x)}`;
    const stem = `Some energy levels of an atom are ${L.map((x) => `${m(x)} eV`).join(", ")}. An electron falls from the ${m(high)} eV level to the ${m(low)} eV level. ${CONSTS}`;
    const eV = calc("a", "(a)", "Calculate the energy of the photon emitted, in eV.", { label: "Energy:", answer: qty(dE, ["eV"], { sf: 3 }), errors: errors(dE, ["eV"], [[Math.abs(low), "Use the difference between the two levels."], [Math.abs(high + low), "Subtract the levels: ΔE = E₂ − E₁."]]) }, 1, [`B1 ${pr(dE, 3)} eV`], `ΔE = ${m(high)} − (${m(low)}) = ${fmt(sig(dE, 3))} eV.`);
    const wl = calc("b", "(b)", "Calculate the wavelength of the photon.", { label: "Wavelength:", answer: qty(lam, ["m"], { sf: 3 }), errors: errors(lam, ["m"], [[(H_PLANCK * C_LIGHT) / dE, "Change the energy from eV to J first."]]) }, 3, ["M1 ΔE in J", "M1 λ = hc/ΔE", `A1 ${sf(lam, 3)} m`], `ΔE = ${fmt(sig(dE, 3))} × ${sf(E_CHARGE, 3)} = ${sf(dJ, 3)} J. λ = hc/ΔE = ${sf(lam, 3)} m.`);
    if (difficulty === "easy") return { stem, parts: [eV, pickOne("b", "(b)", "Why are the energy levels given as negative values?", "Zero is the energy of a free electron, and a bound electron has less energy than that.", [["Because the electron has a negative charge.", "The sign is about energy, not charge: energy is needed to free the electron."], ["Because energy is given out when the electron moves up.", "Energy is absorbed to move up; levels are negative because zero is for a free electron."]], "Zero is defined as the energy of an electron that has just escaped; bound electrons have less, so their energies are negative.")] };
    if (difficulty === "medium") return { stem, parts: [eV, wl] };
    return {
      stem,
      parts: lettered([eV, wl, explain("c", "(c)", "Explain why the light from these atoms forms a line spectrum rather than a continuous spectrum.", LINES, 3, "The electrons in the atoms can only have certain discrete energy levels. When an electron falls to a lower level it emits a photon whose energy equals the difference between the levels. So only certain photon energies, and so only certain frequencies (E = hf), are produced: a line spectrum.")])
    };
  }
};

