// Diffraction, gratings, electron diffraction and pulse-echo (pattern catalogue: content/ial-physics/analysis/patterns/diffraction-and-wave-particle.md). Unit 2, spec 2D.
import type { QuestionContent } from "@/features/content/template";
import { E_CHARGE, H_PLANCK, M_E, calc, deg, errors, explain, fmt, lettered, pickOne, plain, pr, qty, sf, sig, sind, type Pattern, type Point } from "./common";

const MS = ["m s⁻¹", "m/s"];
const DEG = ["°"];

// ---------------------------------------------------------------------------
// DW1 · Diffraction
// ---------------------------------------------------------------------------

export const BRIGHT: Point[] = [
  { id: "spread", text: "Light diffracts (spreads out) as it passes through each slit of the grating", accept: [["diffract*|spread* out|spreads|spreading"]] },
  { id: "overlap", text: "The diffracted waves from different slits overlap and superpose (interfere)", accept: [["superpos*|interfer*|overlap*|meet|combine"]] },
  { id: "inphase", text: "Bright spots form where the path difference is a whole number of wavelengths, so the waves arrive in phase and interfere constructively", accept: [["in phase|constructive*|reinforc*|whole number of wavelengths|whole number of λ|integer number of wavelengths|nλ|crest meets a crest|crests meet crests|peak meets a peak|peaks meet peaks"]], reject: [["antiphase|anti-phase|out of phase|destructive*|half a wavelength|half wavelength|cancel*|crest meets a trough|crests meet troughs|peak meets a trough"]] }
];

type DW1 = { k: number; N: number; nm: number };

export const dw1: Pattern<DW1> = {
  pick(rng) {
    return { k: rng.int(0, 2), N: [200, 250, 300, 400, 500, 600, 750][rng.int(0, 6)], nm: rng.int(410, 690) };
  },
  // the top order is not borderline
  accept: (p) => { const r = 1e6 / p.N / p.nm; return r - Math.floor(r) > 0.05 && r - Math.floor(r) < 0.95; },
  build(p, difficulty): QuestionContent {
    const what = pickOne("a", "(a)", "What is diffraction?", "The spreading out of waves when they pass through a gap or around an obstacle", [["The bending of waves when they cross into a different medium", "That is refraction."], ["The bouncing of waves off a surface", "That is reflection."], ["The adding of two waves where they meet", "That is superposition (interference)."]], "Diffraction is the spreading out of waves as they pass through a gap or around an edge.");
    const gap = pickOne("b", "(b)", ["Water waves pass through a gap in a harbour wall.", "Sound waves pass through an open doorway.", "Microwaves pass through a gap between two metal plates."][p.k] + " When is the spreading greatest?", "When the gap is about the same size as the wavelength", [["When the gap is much larger than the wavelength", "A wide gap gives very little spreading."], ["Only when the gap is smaller than the wavelength", "Diffraction is greatest when the gap is similar to the wavelength; it still happens for larger gaps."]], "Diffraction is most noticeable when the gap width is similar to the wavelength.");
    if (difficulty === "easy") return { stem: "All waves can be diffracted.", parts: [what, gap] };
    const white = pickOne("c", "(c)", "White light shines through a diffraction grating onto a screen. Which describes the pattern?", "A white central maximum, with a spectrum on each side, red furthest from the centre", [["A white central maximum, with a spectrum on each side, violet furthest from the centre", "d sin θ = nλ: the longest wavelength (red) is diffracted through the largest angle."], ["A single spectrum at the centre with dark regions either side", "At the centre (n = 0) all wavelengths are in phase, so it is white."]], "At n = 0 all wavelengths overlap (white). In each order, sin θ ∝ λ, so red (longest λ) is furthest out.");
    if (difficulty === "medium") return { stem: "All waves can be diffracted.", parts: lettered([what, gap, white]) };
    return {
      stem: `Monochromatic light of wavelength ${p.nm} nm from a laser passes through a diffraction grating with ${p.N} lines per mm and forms a row of bright spots on a screen.`,
      parts: lettered([explain("a", "(a)", "Explain why bright spots form on the screen.", BRIGHT, 3, "The light diffracts as it passes through each slit. The waves from the different slits overlap and superpose. Where the path difference is a whole number of wavelengths they arrive in phase and interfere constructively, giving a bright spot."), calc("c", "(c)", "Calculate the total number of bright spots that can be formed.", { label: "Number of spots:", answer: plain(2 * Math.floor(1e6 / p.N / p.nm) + 1), errors: [{ match: plain(Math.floor(1e6 / p.N / p.nm)), feedback: "That is the highest order on one side. Count both sides and the central spot: 2n + 1." }] }, 3, ["M1 d = 1/N in m", "M1 n = d/λ rounded down", `A1 ${2 * Math.floor(1e6 / p.N / p.nm) + 1}`], `d = 1 mm ÷ ${p.N} = ${sf(1e-3 / p.N, 3)} m. d/λ = ${fmt(sig(1e6 / p.N / p.nm, 3))}, so the highest order is ${Math.floor(1e6 / p.N / p.nm)}. Spots: 2 × ${Math.floor(1e6 / p.N / p.nm)} + 1 = ${2 * Math.floor(1e6 / p.N / p.nm) + 1}.`), white])
    };
  }
};

// ---------------------------------------------------------------------------
// DW2 · Diffraction gratings (core practical 6)
// ---------------------------------------------------------------------------

const LASERS = [
  { name: "a red laser", nm: [630, 680] },
  { name: "a green laser", nm: [520, 545] },
  { name: "a blue-violet laser", nm: [400, 460] }
];

type DW2 = { N: number; w: number; nm: number; D: number };

export const dw2: Pattern<DW2> = {
  pick(rng) {
    const w = rng.int(0, LASERS.length - 1);
    const L = LASERS[w];
    return { N: [100, 200, 300, 400, 500, 600][rng.int(0, 5)], w, nm: rng.int(L.nm[0], L.nm[1]), D: rng.int(80, 250) / 100 };
  },
  build(p, difficulty): QuestionContent {
    const d = 1e-3 / p.N;
    const lam = p.nm * 1e-9;
    const th = deg(Math.asin(lam / d));
    const spacing = calc("a", "(a)", "Calculate the spacing between neighbouring lines of the grating.", { label: "Spacing:", answer: qty(d, ["m"], { sf: 3 }), errors: errors(d, ["m"], [[1 / p.N, "The grating has N lines per mm: d = 1 mm ÷ N, so change to metres."]]) }, 1, [`B1 d = ${sf(d, 3)} m`], `d = 1 mm ÷ ${p.N} = ${sf(d * 1000, 3)} mm = ${sf(d, 3)} m.`);
    const stem = `Light of wavelength ${p.nm} nm from ${LASERS[p.w].name} is shone at a diffraction grating with ${p.N} lines per mm.`;
    if (difficulty === "easy") return { stem, parts: [spacing, pickOne("b", "(b)", "The grating is replaced by one with more lines per mm. What happens to the spots on the screen?", "They move further apart.", [["They move closer together.", "More lines per mm means a smaller d, so sin θ = nλ/d is larger."], ["They stay in the same places.", "The angle depends on the line spacing d."]], "sin θ = nλ/d: a smaller d gives larger angles, so the spots spread out.")] };
    const nmax = Math.floor(d / lam);
    const first = calc("b", "(b)", "Calculate the angle between the first-order maximum and the central maximum.", { label: "Angle (degrees):", answer: qty(th, DEG, { sf: 3 }), errors: errors(th, DEG, [[deg(Math.asin(Math.min(1, (lam * 1e3) / (1 / p.N)))), "Check the units: d and λ must both be in metres."], [deg(Math.asin(Math.min(0.99, (2 * lam) / d))), "The first order has n = 1."]]) }, 2, ["M1 nλ = d sin θ with n = 1", `A1 ${pr(th, 3)}°`], `sin θ = ${sf(lam, 3)} ÷ ${sf(d, 3)} = ${fmt(sig(lam / d, 3))}, θ = ${fmt(sig(th, 3))}°.`);
    if (difficulty === "medium") {
      return {
        stem,
        parts: [spacing, first, calc("c", "(c)", "Calculate the highest order of maximum that can be seen.", { label: "Highest order:", answer: plain(nmax), errors: d / lam - nmax > 0.05 ? [{ match: plain(nmax + 1), feedback: "sin θ can't be more than 1: round d/λ down." }] : [] }, 2, ["M1 n = d/λ (sin θ = 1)", `A1 ${nmax} (rounded down)`], `n ≤ d/λ = ${fmt(sig(d / lam, 3))}, so the highest order is ${nmax}.`)]
      };
    }
    // hard: find the wavelength from spot spacing on a screen
    const x = p.D * Math.tan((th * Math.PI) / 180);
    const xr = sig(x, 3);
    const thm = deg(Math.atan(xr / p.D));
    const lamMeasured = d * sind(thm);
    return {
      stem: `A student shines light from ${LASERS[p.w].name} at a diffraction grating with ${p.N} lines per mm. On a screen ${fmt(p.D)} m from the grating, each first-order spot is ${fmt(sig(xr * 100, 3))} cm from the central spot.`,
      parts: lettered([
        spacing,
        calc("b", "(b)", "Calculate the wavelength of the light.", { label: "Wavelength:", answer: qty(lamMeasured, ["m"], { sf: 3 }), errors: errors(lamMeasured, ["m"], [[d * (xr / p.D), "tan θ = x/D gives θ; then use d sin θ (only roughly equal to d × x/D at small angles)."], [d * sind(deg(Math.atan(xr / (2 * p.D)))), "Use the distance from the central spot to one first-order spot."]]) }, 3, ["M1 tan θ = x/D", "M1 λ = d sin θ", `A1 ${sf(lamMeasured, 3)} m`], `tan θ = ${fmt(xr)} ÷ ${fmt(p.D)}, θ = ${fmt(sig(thm, 3))}°. λ = ${sf(d, 3)} × sin ${fmt(sig(thm, 3))}° = ${sf(lamMeasured, 3)} m (${fmt(sig(lamMeasured * 1e9, 3))} nm).`),
        pickOne("c", "(c)", "Why does the student measure the distance between the two first-order spots and halve it, rather than measure from the central spot?", "It gives a larger distance to measure, so a smaller percentage uncertainty.", [["The central spot is not bright enough to see.", "The central spot is the brightest."], ["The two first-order spots are different colours.", "With monochromatic light all the spots are the same colour."]], "Measuring across both spots doubles the distance, halving the percentage uncertainty, and avoids judging the centre of the central spot.")
      ])
    };
  }
};

// ---------------------------------------------------------------------------
// DW3 · Electron diffraction and the de Broglie wavelength
// ---------------------------------------------------------------------------

type DW3 = { v: number; V: number };

export const dw3: Pattern<DW3> = {
  pick(rng, difficulty) {
    // Hard asks why graphite diffracts them, so its voltages keep λ within a factor of about 3 of the atomic spacing.
    return { v: rng.int(10, 90) / 10, V: difficulty === "hard" ? rng.int(10, 60) * 10 : rng.int(10, 60) * 100 };
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const v = p.v * 1e6;
      const lam = H_PLANCK / (M_E * v);
      return {
        stem: `An electron travels at ${fmt(p.v)} × 10⁶ m s⁻¹. Electron mass = ${sf(M_E, 3)} kg; h = ${sf(H_PLANCK, 3)} J s.`,
        parts: [
          calc("a", "(a)", "Calculate the de Broglie wavelength of the electron.", { label: "Wavelength:", answer: qty(lam, ["m"], { sf: 2 }), errors: errors(lam, ["m"], [[H_PLANCK / (M_E * p.v), "Use the speed in m s⁻¹, including the × 10⁶."]]) }, 2, ["M1 λ = h/mv", `A1 ${sf(lam, 2)} m`], `λ = ${sf(H_PLANCK, 3)} ÷ (${sf(M_E, 3)} × ${sf(v, 2)}) = ${sf(lam, 3)} m.`),
          pickOne("b", "(b)", "Which observation shows that electrons behave as waves?", "A beam of electrons is diffracted by a thin layer of graphite.", [["Electrons are emitted from a metal by the photoelectric effect.", "The photoelectric effect is evidence for the particle nature of light."], ["Electrons are deflected by a magnetic field.", "That shows electrons are charged particles."]], "Diffraction is a wave property, so electron diffraction (rings from graphite) shows the wave nature of electrons.")
        ]
      };
    }
    const Ek = E_CHARGE * p.V;
    const pMom = Math.sqrt(2 * M_E * Ek);
    const lam = H_PLANCK / pMom;
    const calcLam = calc("a", "(a)", "Calculate the de Broglie wavelength of the electrons.", { label: "Wavelength:", answer: qty(lam, ["m"], { sf: 2 }), errors: errors(lam, ["m"], [[H_PLANCK / (M_E * Math.sqrt(Ek / M_E)), "Ek = ½mv², so v = √(2Ek/m): don't forget the 2."], [H_PLANCK / Math.sqrt(2 * M_E * p.V), "Change the energy to joules: Ek = eV."]]) }, 4, ["M1 Ek = eV", "M1 v from Ek = ½mv² (or p = √(2mEk))", "M1 λ = h/p", `A1 ${sf(lam, 2)} m`], `Ek = ${sf(E_CHARGE, 3)} × ${p.V} = ${sf(Ek, 3)} J. p = √(2mEk) = ${sf(pMom, 3)} kg m s⁻¹. λ = h/p = ${sf(lam, 3)} m.`);
    const stem = `Electrons are accelerated from rest through a potential difference of ${p.V} V, then pass through a thin layer of graphite. e = ${sf(E_CHARGE, 3)} C; electron mass = ${sf(M_E, 3)} kg; h = ${sf(H_PLANCK, 3)} J s.`;
    const ring = pickOne("b", "(b)", "The accelerating voltage is increased. What happens to the diffraction rings on the screen?", "They get smaller (closer to the centre).", [["They get larger.", "A higher voltage gives a faster electron, so a shorter wavelength and less diffraction."], ["They stay the same size.", "The wavelength depends on the electron's momentum."]], "More voltage, more momentum, shorter wavelength, smaller diffraction angle.");
    if (difficulty === "medium") return { stem, parts: [calcLam, ring] };
    return {
      stem,
      parts: [
        calcLam,
        pickOne("b", "(b)", "The accelerating voltage is made four times as large. What happens to the de Broglie wavelength?", "It halves.", [["It becomes a quarter.", "λ = h/√(2meV): λ ∝ 1/√V, so ×4 V gives ÷2 λ."], ["It doubles.", "A higher voltage gives a faster electron and a shorter wavelength."]], "λ = h/√(2meV), so λ ∝ 1/√V: four times the voltage halves the wavelength."),
        pickOne("c", "(c)", "Why can electrons with this energy be diffracted by graphite?", "Their wavelength is of the same order as the spacing between the atoms in graphite.", [["Their wavelength is much larger than the spacing between the atoms.", `The wavelength (${sf(lam, 2)} m) is about the size of atomic spacings (~10⁻¹⁰ m).`], ["They are attracted by the positive nuclei.", "Diffraction is a wave effect that depends on wavelength compared with the gap size."]], `λ ≈ ${sf(lam, 2)} m, the same order as the atomic spacing in graphite (about 10⁻¹⁰ m), so the atoms diffract the electrons noticeably.`)
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// DW4 · Pulse-echo
// ---------------------------------------------------------------------------

export const PULSE_ECHO: Point[] = [
  { id: "pulse", text: "A short pulse of ultrasound is sent into the material and part of it reflects from the crack (or the far side)", accept: [["pulse|pulses|burst|ultrasound|sound|wave|waves|signal", "sent|send|sends|emit*|transmit*|fired|fire|fires|direct*|produc*|into", "reflect*|echo*|bounce*|crack|far side"]] },
  { id: "time", text: "The time between sending the pulse and receiving the echo is measured", accept: [["time*|timing", "echo*|return*|receiv*|detect*|back|reflect*|sent|sending|emitt*"]] },
  { id: "distance", text: "The depth is speed × time, halved, because the pulse travels to the crack and back", accept: [["halve*|half|divided by 2|divided by two|divide by 2|divide by two|there and back|twice the distance|double the distance|two ways|both ways|to the crack and back"]] }
];

const MATERIALS = [
  { name: "steel", v: [5800, 6000] },
  { name: "aluminium", v: [6300, 6400] },
  { name: "concrete", v: [3400, 4000] }
];

type DW4 = { m: number; v: number; t: number; t2: number };

export const dw4: Pattern<DW4> = {
  pick(rng) {
    const m = rng.int(0, MATERIALS.length - 1);
    const M = MATERIALS[m];
    return { m, v: rng.int(M.v[0] / 10, M.v[1] / 10) * 10, t: rng.int(20, 90), t2: rng.int(15, 85) / 100 };
  },
  build(p, difficulty): QuestionContent {
    const M = MATERIALS[p.m];
    const depth = (p.v * p.t * 1e-6) / 2;
    const stem = `An ultrasound probe sends a pulse into a block of ${M.name}. The speed of ultrasound in ${M.name} is ${p.v} m s⁻¹. The echo from the far side of the block returns ${fmt(p.t)} μs after the pulse is sent.`;
    const thick = calc("a", "(a)", "Calculate the thickness of the block in mm.", { label: "Thickness:", answer: qty(depth * 1000, ["mm"], { sf: 2 }), errors: errors(depth * 1000, ["mm"], [[p.v * p.t * 1e-3, "The pulse goes there and back: halve the distance."]]) }, 2, ["M1 distance = speed × time, halved", `A1 ${pr(depth * 1000, 2)} mm`], `Distance there and back = ${p.v} × ${fmt(p.t)} × 10⁻⁶ = ${fmt(sig(2 * depth * 1000, 3))} mm, so the thickness is ${fmt(sig(depth * 1000, 3))} mm.`);
    if (difficulty === "easy") return { stem, parts: [thick, pickOne("b", "(b)", "Why is ultrasound used rather than audible sound?", "Its short wavelength gives more detail (less diffraction).", [["It travels faster than audible sound.", "In the same material all sound travels at the same speed."], ["It can't be reflected.", "Pulse-echo needs reflections."]], "Higher frequency means shorter wavelength, so small features reflect it and it spreads out less.")] };
    const tc = sig(p.t2 * p.t, 2);
    const crackPart = calc("b", "(b)", `An extra echo arrives ${fmt(tc)} μs after the pulse is sent. Calculate the depth of the crack below the probe in mm.`, { label: "Depth:", answer: qty((p.v * tc * 1e-3) / 2, ["mm"], { sf: 2 }), errors: errors((p.v * tc * 1e-3) / 2, ["mm"], [[p.v * tc * 1e-3, "The pulse goes to the crack and back: halve the distance."]]) }, 2, ["M1 depth = v × t ÷ 2", `A1 ${pr((p.v * tc * 1e-3) / 2, 2)} mm`], `Depth = ${p.v} × ${fmt(tc)} × 10⁻⁶ ÷ 2 = ${fmt(sig((p.v * tc * 1e-3) / 2, 3))} mm.`);
    if (difficulty === "medium") return { stem, parts: [thick, crackPart] };
    return { stem, parts: [thick, crackPart, explain("c", "(c)", "Explain how the pulse-echo technique finds the depth of a crack.", PULSE_ECHO, 3, "A short ultrasound pulse is sent into the block, and part of it is reflected back from the crack. The time between sending the pulse and receiving the echo is measured. The depth is speed × time, halved, because the pulse travels to the crack and back.")] };
  }
};
