// Gravitational fields, stars and cosmology (pattern catalogues: content/ial-physics/analysis/patterns/gravitational-fields.md, stars.md, cosmology.md). Unit 5, spec 5G, 5H and 5I.
import type { QuestionContent } from "@/features/content/template";
import { C_LIGHT, G_GRAV, SIGMA, WIEN, calc, errors, fmt, lettered, lowerFirst, pickOne, pr, qty, sf, sig, type Pattern } from "./common";

const NKG = ["N kg⁻¹", "N/kg", "m s⁻²", "m/s²"];
const JKG = ["J kg⁻¹", "J/kg"];
const MS = ["m s⁻¹", "m/s"];

const BODIES = [
  { name: "the Earth", M: 5.97e24, R: 6.37e6 },
  { name: "Mars", M: 6.42e23, R: 3.39e6 },
  { name: "the Moon", M: 7.35e22, R: 1.74e6 },
  { name: "Jupiter", M: 1.9e27, R: 6.99e7 },
  { name: "Venus", M: 4.87e24, R: 6.05e6 }
];
const DATA = (B: (typeof BODIES)[number]) => `Take ${B.name} as a uniform sphere of radius ${sf(B.R, 3)} m with a mass of ${sf(B.M, 3)} kg. G = ${sf(G_GRAV, 3)} N m² kg⁻².`;

// ---------------------------------------------------------------------------
// GF1 · Newton's law of gravitation and g
// ---------------------------------------------------------------------------

type GF1 = { k: number; m: number; h: number; rr: number; mr: number };

export const gf1: Pattern<GF1> = {
  pick(rng) {
    return { k: rng.int(0, BODIES.length - 1), m: rng.int(2, 90) * 50, h: rng.int(2, 40) * 100, rr: rng.int(2, 6), mr: rng.int(2, 12) };
  },
  build(p, difficulty): QuestionContent {
    const B = BODIES[p.k];
    const g = (G_GRAV * B.M) / B.R ** 2;
    const surface = calc("a", "(a)", `Calculate the gravitational field strength at the surface of ${B.name}.`, { label: "Field strength:", answer: qty(g, NKG, { sf: 3 }), errors: errors(g, NKG, [[(G_GRAV * B.M) / B.R, "Square the radius: g = GM/r²."]]) }, 2, ["M1 g = GM/r²", `A1 ${pr(g, 3)} N kg⁻¹`], `g = ${sf(G_GRAV, 3)} × ${sf(B.M, 3)} ÷ (${sf(B.R, 3)})² = ${fmt(sig(g, 3))} N kg⁻¹.`);
    if (difficulty === "easy") return { stem: DATA(B), parts: lettered([surface, calc("b", "(b)", `Calculate the weight of a ${p.m} kg lander on the surface.`, { label: "Weight:", answer: qty(p.m * g, ["N"], { sf: 2 }), errors: errors(p.m * g, ["N"], [[p.m * 9.81, `Use g for ${B.name}, not the value for the Earth.`]]) }, 1, [`B1 ${pr(p.m * g, 2)} N`], `W = mg = ${p.m} × ${fmt(sig(g, 3))} = ${fmt(sig(p.m * g, 3))} N.`), pickOne("c", "(c)", "Gravitational field strength is defined as…", "the force per unit mass on a small mass placed in the field", [["the force on any object in the field", "It is force per unit mass (N kg⁻¹)."], ["the energy per unit mass in the field", "That is gravitational potential."]], "g = F/m.")]) };
    const r = B.R + p.h * 1000;
    const F = (G_GRAV * B.M * p.m) / r ** 2;
    const force = calc("b", "(b)", `A ${p.m} kg satellite orbits ${p.h} km above the surface. Calculate the gravitational force on it.`, { label: "Force:", answer: qty(F, ["N"], { sf: 3 }), errors: errors(F, ["N"], [[(G_GRAV * B.M * p.m) / (p.h * 1000) ** 2, "r is measured from the centre: add the radius."], [(G_GRAV * B.M * p.m) / B.R ** 2, "Use the distance from the centre to the satellite, not the surface."]]) }, 3, ["M1 r = R + h", "M1 F = GMm/r²", `A1 ${pr(F, 3)} N`], `r = ${sf(r, 3)} m. F = ${sf(G_GRAV, 3)} × ${sf(B.M, 3)} × ${p.m} ÷ (${sf(r, 3)})² = ${fmt(sig(F, 3))} N.`);
    if (difficulty === "medium") return { stem: DATA(B), parts: lettered([surface, force]) };
    const ratio = p.mr / p.rr ** 2;
    return {
      stem: `A planet has ${p.mr} times the mass of the Earth and ${p.rr} times its radius. g at the Earth's surface = 9.81 N kg⁻¹.`,
      parts: lettered([
        calc("a", "(a)", "Calculate the gravitational field strength at the planet's surface.", { label: "Field strength:", answer: qty(9.81 * ratio, NKG, { sf: 2 }), errors: errors(9.81 * ratio, NKG, [[(9.81 * p.mr) / p.rr, "g ∝ M/r²: square the radius ratio."]]) }, 2, ["M1 g ∝ M/r²", `A1 ${pr(9.81 * ratio, 2)} N kg⁻¹`], `g = 9.81 × ${p.mr} ÷ ${p.rr}² = ${fmt(sig(9.81 * ratio, 3))} N kg⁻¹.`),
        pickOne("b", "(b)", "A satellite moves from 2R to 4R from the centre of a planet. What happens to the gravitational force on it?", "It becomes a quarter", [["It halves", "F ∝ 1/r²."], ["It doubles", "The force gets weaker further away."]], "Inverse square: twice the distance, a quarter of the force.")
      ])
    };
  }
};

// ---------------------------------------------------------------------------
// GF2 · Gravitational potential
// ---------------------------------------------------------------------------

type GF2 = { k: number; h1: number; h2: number; m: number };

export const gf2: Pattern<GF2> = {
  pick(rng) {
    return { k: rng.int(0, BODIES.length - 1), h1: rng.int(2, 20) * 100, h2: rng.int(25, 400) * 100, m: rng.int(5, 80) * 50 };
  },
  build(p, difficulty): QuestionContent {
    const B = BODIES[p.k];
    const Vs = (-G_GRAV * B.M) / B.R;
    const surf = calc("a", "(a)", `Calculate the gravitational potential at the surface of ${B.name}.`, { label: "Potential:", answer: qty(Vs, JKG, { sf: 3 }), errors: errors(-Vs, JKG, [[(G_GRAV * B.M) / B.R ** 2, "V = −GM/r: not squared."]]) }, 2, ["M1 V = −GM/r", `A1 ${pr(Vs, 3)} J kg⁻¹ (negative)`], `V = −${sf(G_GRAV, 3)} × ${sf(B.M, 3)} ÷ ${sf(B.R, 3)} = ${sf(Vs, 3)} J kg⁻¹.`);
    if (difficulty === "easy") return { stem: DATA(B), parts: lettered([surf, calc("b", "(b)", `Calculate the gravitational potential energy of a ${p.m} kg probe on the surface.`, { label: "Potential energy:", answer: qty(p.m * Vs, ["J"], { sf: 3 }), errors: errors(p.m * Vs, ["J"], [[-p.m * 9.81 * B.R, "E = mV, with V = −GM/r."]]) }, 1, [`B1 ${sf(p.m * Vs, 3)} J`], `E = mV = ${p.m} × (${sf(Vs, 3)}) = ${sf(p.m * Vs, 3)} J.`), pickOne("c", "(c)", "Why is gravitational potential negative?", "It is zero at infinity, and work must be done to move a mass out to infinity", [["Because gravity pulls downwards", "The sign comes from the zero being at infinity."], ["Because the mass of the planet is negative", "Masses are positive."]], "V = 0 at infinity; anywhere closer, energy is needed to escape, so V < 0.")]) };
    const r1 = B.R + p.h1 * 1000;
    const r2 = B.R + p.h2 * 1000;
    const dE = G_GRAV * B.M * p.m * (1 / r1 - 1 / r2);
    const lift = calc("b", "(b)", `A ${p.m} kg satellite is moved from ${p.h1} km to ${p.h2} km above the surface. Calculate the increase in its gravitational potential energy.`, { label: "Energy:", answer: qty(dE, ["J"], { sf: 2 }), errors: errors(dE, ["J"], [[p.m * 9.81 * (p.h2 - p.h1) * 1000, "g isn't constant over these heights: use ΔE = GMm(1/r₁ − 1/r₂)."], [G_GRAV * B.M * p.m * (1 / (p.h1 * 1000) - 1 / (p.h2 * 1000)), "Measure r from the centre of the planet."]]) }, 3, ["M1 r = R + h for both", "M1 ΔE = GMm(1/r₁ − 1/r₂)", `A1 ${sf(dE, 2)} J`], `r₁ = ${sf(r1, 3)} m, r₂ = ${sf(r2, 3)} m. ΔE = GMm(1/r₁ − 1/r₂) = ${sf(dE, 3)} J.`);
    if (difficulty === "medium") return { stem: DATA(B), parts: lettered([surf, lift]) };
    const vesc = Math.sqrt((2 * G_GRAV * B.M) / B.R);
    return {
      stem: DATA(B),
      parts: lettered([
        surf,
        calc("b", "(b)", "Calculate the escape speed from the surface (ignore air resistance).", { label: "Escape speed:", answer: qty(vesc, MS, { sf: 2 }), errors: errors(vesc, MS, [[Math.sqrt((G_GRAV * B.M) / B.R), "½mv² = GMm/r gives v = √(2GM/r)."]]) }, 2, ["M1 ½mv² = GMm/r", `A1 ${sf(vesc, 2)} m s⁻¹`], `v = √(2 × ${sf(G_GRAV, 3)} × ${sf(B.M, 3)} ÷ ${sf(B.R, 3)}) = ${sf(vesc, 3)} m s⁻¹.`),
        lift
      ])
    };
  }
};

// ---------------------------------------------------------------------------
// GF3 · Orbits
// ---------------------------------------------------------------------------

type GF3 = { h: number; T: number };

export const gf3: Pattern<GF3> = {
  pick(rng) {
    return { h: rng.int(3, 40) * 100, T: rng.int(18, 240) * 10 };
  },
  build(p, difficulty): QuestionContent {
    const B = BODIES[0];
    const r = B.R + p.h * 1000;
    const v = Math.sqrt((G_GRAV * B.M) / r);
    const T = (2 * Math.PI * r) / v;
    const stem = `A satellite orbits the Earth ${p.h} km above the surface. ${DATA(B)}`;
    const speed = calc("a", "(a)", "Calculate its orbital speed.", { label: "Speed:", answer: qty(v, MS, { sf: 3 }), errors: errors(v, MS, [[Math.sqrt((G_GRAV * B.M) / (p.h * 1000)), "r is from the centre of the Earth."]]) }, 3, ["M1 GMm/r² = mv²/r", "M1 r = R + h", `A1 ${sf(v, 3)} m s⁻¹`], `v = √(GM/r) = √(${sf(G_GRAV, 3)} × ${sf(B.M, 3)} ÷ ${sf(r, 3)}) = ${sf(v, 3)} m s⁻¹.`);
    if (difficulty === "easy") return { stem, parts: lettered([speed]) };
    const period = calc("b", "(b)", "Calculate its orbital period in minutes.", { label: "Period (minutes):", answer: qty(T / 60, ["min", "minutes"], { sf: 3 }), errors: errors(T / 60, ["min", "minutes"], [[T, "Change seconds to minutes."]]) }, 2, ["M1 T = 2πr/v", `A1 ${pr(T / 60, 3)} min`], `T = 2π × ${sf(r, 3)} ÷ ${sf(v, 3)} = ${fmt(sig(T, 3))} s = ${fmt(sig(T / 60, 3))} min.`);
    if (difficulty === "medium") return { stem, parts: lettered([speed, period]) };
    const Ts = p.T * 60;
    const r3 = Math.cbrt((G_GRAV * B.M * Ts ** 2) / (4 * Math.PI ** 2));
    const h = (r3 - B.R) / 1000;
    return {
      stem: `A satellite orbits the Earth once every ${p.T} minutes. ${DATA(B)}`,
      parts: lettered([
        calc("a", "(a)", "Calculate its height above the Earth's surface, in km.", { label: "Height (km):", answer: qty(h, ["km"], { sf: 2 }), errors: errors(h, ["km"], [[r3 / 1000, "That is the orbital radius; subtract the Earth's radius."], [(Math.cbrt((G_GRAV * B.M * p.T ** 2) / (4 * Math.PI ** 2)) - B.R) / 1000, "Use the period in seconds."]]) }, 4, ["M1 T in s", "M1 r³ = GMT²/4π²", "M1 h = r − R", `A1 ${pr(h, 2)} km`], `T = ${fmt(Ts)} s. r = ∛(GMT²/4π²) = ${sf(r3, 3)} m. h = r − R = ${fmt(sig(h, 3))} km.`),
        pickOne("b", "(b)", "Astronauts in an orbiting space station feel weightless. Why?", "They and the station are falling together with the same acceleration, so there is no contact force", [["There is no gravity in orbit", "g at that height is still most of its surface value."], ["They are too far from the Earth to be attracted", "Gravity keeps them in orbit."]], "Everything in the station is in free fall together, so nothing pushes on the astronauts.")
      ])
    };
  }
};

// ---------------------------------------------------------------------------
// GF4 · Comparing gravitational and electric fields
// ---------------------------------------------------------------------------

type GF4 = { k: number; m1: number; m2: number; r: number };

export const gf4: Pattern<GF4> = {
  pick(rng) {
    return { k: rng.int(0, 2), m1: rng.int(20, 900), m2: rng.int(20, 900), r: rng.int(5, 80) / 10 };
  },
  build(p, difficulty): QuestionContent {
    const Fg = (G_GRAV * p.m1 * p.m2) / p.r ** 2;
    const grav = calc("c", "(c)", `Calculate the gravitational force between two spheres of mass ${p.m1} kg and ${p.m2} kg whose centres are ${fmt(p.r)} m apart. G = ${sf(G_GRAV, 3)} N m² kg⁻².`, { label: "Force:", answer: qty(Fg, ["N"], { sf: 2 }), errors: errors(Fg, ["N"], [[(G_GRAV * p.m1 * p.m2) / p.r, "Square the distance."]]) }, 2, ["M1 F = Gm₁m₂/r²", `A1 ${sf(Fg, 2)} N`], `F = ${sf(G_GRAV, 3)} × ${p.m1} × ${p.m2} ÷ ${fmt(p.r)}² = ${sf(Fg, 3)} N.`);
    const sim = pickOne("a", "(a)", "Which is a similarity between the gravitational field of a point mass and the electric field of a point charge?", ["Both field strengths follow an inverse square law", "Both have radial field lines", "Both potentials are proportional to 1/r"][p.k], [["Both can be attractive or repulsive", "Gravity is only ever attractive."], ["Both depend on the charge of the object", "Gravity depends on mass, not charge."]], "Both are radial inverse-square fields: E = kQ/r² and g = GM/r².");
    const diff = pickOne("b", "(b)", "Which is a difference between them?", "Gravitational forces are always attractive, but electric forces can be attractive or repulsive", [["Gravitational fields follow an inverse square law, but electric fields don't", "Both are inverse square."], ["Electric fields act only in a vacuum", "Electric fields act through materials and a vacuum."]], "Mass has one sign; charge has two.");
    if (difficulty === "easy") return { stem: "Gravitational and electric fields are both radial around a point.", parts: lettered([sim, grav]) };
    if (difficulty === "medium") return { stem: "Gravitational and electric fields are both radial around a point.", parts: lettered([sim, diff, grav]) };
    return {
      stem: "Gravitational and electric fields are both radial around a point.",
      parts: lettered([
        grav,
        diff,
        pickOne("c", "(c)", "Which statement is wrong?", "The gravitational force between two protons is larger than the electric force between them", [["Both forces between two protons follow an inverse square law", "This is true."], ["The electric force between two protons is repulsive", "This is true: both are positive."]], "Gravity between protons is about 10³⁶ times weaker than the electric repulsion.")
      ])
    };
  }
};

// ---------------------------------------------------------------------------
// ST1 · Black bodies, Stefan-Boltzmann and Wien
// ---------------------------------------------------------------------------

type ST1 = { T: number; R: number; L: number; d: number };

export const st1: Pattern<ST1> = {
  pick(rng) {
    return { T: rng.int(25, 300) * 100, R: rng.int(2, 60) / 10, L: rng.int(2, 90), d: rng.int(2, 60) };
  },
  build(p, difficulty): QuestionContent {
    const lam = WIEN / p.T;
    const wien = calc("a", "(a)", `A star has a surface temperature of ${fmt(p.T)} K. Calculate the wavelength at which its emission peaks. Wien constant = ${sf(WIEN, 4)} m K.`, { label: "Wavelength:", answer: qty(lam, ["m"], { sf: 3 }), errors: errors(lam, ["m"], [[WIEN * p.T, "λ_max = 2.898 × 10⁻³ ÷ T."]]) }, 2, ["M1 λ_max T = constant", `A1 ${sf(lam, 3)} m`], `λ_max = ${sf(WIEN, 4)} ÷ ${fmt(p.T)} = ${sf(lam, 3)} m.`);
    if (difficulty === "easy") return { stem: "Stars behave approximately as black bodies.", parts: lettered([wien, pickOne("b", "(b)", "A star appears red. Compared with a blue star, it is…", "cooler", [["hotter", "Wien's law: longer peak wavelength means lower temperature."], ["larger", "Colour depends on temperature, not size."]], "Red light has a longer wavelength, so the peak wavelength is longer and the star is cooler.")]) };
    const R = p.R * 6.96e8;
    const L = 4 * Math.PI * R ** 2 * SIGMA * p.T ** 4;
    const lum = calc("b", "(b)", `The star's radius is ${sf(R, 3)} m. Calculate its luminosity. σ = ${sf(SIGMA, 3)} W m⁻² K⁻⁴.`, { label: "Luminosity:", answer: qty(L, ["W"], { sf: 2 }), errors: errors(L, ["W"], [[Math.PI * R ** 2 * SIGMA * p.T ** 4, "The surface area of a sphere is 4πr²."], [4 * Math.PI * R ** 2 * SIGMA * p.T, "T to the fourth power."]]) }, 2, ["M1 L = 4πr²σT⁴", `A1 ${sf(L, 2)} W`], `L = 4π × (${sf(R, 3)})² × ${sf(SIGMA, 3)} × ${fmt(p.T)}⁴ = ${sf(L, 3)} W.`);
    if (difficulty === "medium") return { stem: "Stars behave approximately as black bodies.", parts: lettered([wien, lum]) };
    // radius from intensity and distance
    const Lsun = 3.83e26;
    const Ls = p.L * Lsun;
    const d = p.d * 9.46e15;
    const I = Ls / (4 * Math.PI * d ** 2);
    const Rr = Math.sqrt(Ls / (4 * Math.PI * SIGMA * p.T ** 4));
    return {
      stem: `A star ${sf(d, 3)} m away has a surface temperature of ${fmt(p.T)} K and a luminosity of ${sf(Ls, 3)} W. σ = ${sf(SIGMA, 3)} W m⁻² K⁻⁴.`,
      parts: lettered([
        calc("a", "(a)", "Calculate the intensity of its radiation at the Earth.", { label: "Intensity:", answer: qty(I, ["W m⁻²", "W/m²", "W/m^2"], { sf: 2 }), errors: errors(I, ["W m⁻²", "W/m²", "W/m^2"], [[Ls / (4 * Math.PI * d), "Square the distance."]]) }, 2, ["M1 I = L/4πd²", `A1 ${sf(I, 2)} W m⁻²`], `I = ${sf(Ls, 3)} ÷ (4π × (${sf(d, 3)})²) = ${sf(I, 3)} W m⁻².`),
        calc("b", "(b)", "Calculate the radius of the star.", { label: "Radius:", answer: qty(Rr, ["m"], { sf: 2 }), errors: errors(Rr, ["m"], [[Ls / (4 * Math.PI * SIGMA * p.T ** 4), "Take the square root."]]) }, 3, ["M1 L = 4πr²σT⁴", "M1 rearranged for r", `A1 ${sf(Rr, 2)} m`], `r = √(L / 4πσT⁴) = ${sf(Rr, 3)} m.`)
      ])
    };
  }
};

// ---------------------------------------------------------------------------
// ST2 · Distances: parallax and standard candles
// ---------------------------------------------------------------------------

type ST2 = { p: number; L: number; I: number };

export const st2: Pattern<ST2> = {
  pick(rng) {
    return { p: rng.int(5, 90) / 100, L: rng.int(2, 90), I: rng.int(10, 99) };
  },
  build(p, difficulty): QuestionContent {
    const dpc = 1 / p.p;
    const par = calc("a", "(a)", `A star has a parallax angle of ${fmt(p.p)} arcseconds. Calculate its distance in parsecs.`, { label: "Distance:", answer: qty(dpc, ["pc"], { sf: 2 }), errors: errors(dpc, ["pc"], [[p.p, "d (pc) = 1 ÷ p (arcseconds)."]]) }, 1, [`B1 ${pr(dpc, 2)} pc`], `d = 1 ÷ ${fmt(p.p)} = ${fmt(sig(dpc, 3))} pc.`);
    const Lsun = 3.83e26;
    const L = p.L * Lsun;
    const I = p.I * 1e-10;
    const d = Math.sqrt(L / (4 * Math.PI * I));
    const intensity = calc("b", "(b)", `A star of luminosity ${sf(L, 3)} W is observed with an intensity of ${sf(I, 2)} W m⁻² at the Earth. Calculate its distance.`, { label: "Distance:", answer: qty(d, ["m"], { sf: 2 }), errors: errors(d, ["m"], [[L / (4 * Math.PI * I), "Take the square root."]]) }, 2, ["M1 I = L/4πd²", `A1 ${sf(d, 2)} m`], `d = √(L/4πI) = √(${sf(L, 3)} ÷ (4π × ${sf(I, 2)})) = ${sf(d, 3)} m.`);
    if (difficulty === "easy") return { stem: "Astronomers measure distances to stars in several ways.", parts: lettered([par, pickOne("b", "(b)", "Why can trigonometric parallax only be used for relatively near stars?", "For distant stars the parallax angle is too small to measure accurately", [["Distant stars don't move", "All stars show parallax, but distant ones show a tiny angle."], ["Distant stars are too bright", "Brightness isn't the problem: the angle is."]], "Parallax angle ∝ 1/distance: far stars have angles too small to measure.")]) };
    if (difficulty === "medium") return { stem: "Astronomers measure distances to stars in several ways.", parts: lettered([par, intensity]) };
    return {
      stem: "Astronomers measure distances to stars in several ways.",
      parts: lettered([
        intensity,
        pickOne("b", "(b)", "How is a standard candle used to find the distance to a galaxy?", "Its luminosity is known, so measuring its intensity at the Earth gives the distance from I = L/4πd²", [["Its parallax angle is measured from opposite sides of the Earth's orbit", "That is trigonometric parallax."], ["Its redshift gives its luminosity directly", "Redshift gives the recession speed, not the luminosity."]], "A standard candle (e.g. a Type 1a supernova) has a known luminosity; measured intensity then gives d."),
        par
      ])
    };
  }
};

// ---------------------------------------------------------------------------
// ST3 · Hertzsprung-Russell diagram and stellar evolution
// ---------------------------------------------------------------------------

type ST3 = { k: number };

const REGIONS: Array<[string, string, Array<[string, string]>]> = [
  ["High luminosity and low surface temperature (top right)", "Red giants and supergiants", [["White dwarfs", "White dwarfs are hot and dim: bottom left."], ["Main-sequence stars like the Sun", "The main sequence runs from top left to bottom right."]]],
  ["Low luminosity and high surface temperature (bottom left)", "White dwarfs", [["Red giants", "Red giants are cool and luminous: top right."], ["Red dwarfs on the main sequence", "Red dwarfs are cool: bottom right."]]],
  ["The diagonal band from top left to bottom right", "Main-sequence stars, fusing hydrogen in their cores", [["White dwarfs", "White dwarfs are below the main sequence."], ["Red giants", "Red giants are above it, on the right."]]]
];

export const st3: Pattern<ST3> = {
  pick(rng) {
    return { k: rng.int(0, REGIONS.length - 1) };
  },
  build(p, difficulty): QuestionContent {
    const R = REGIONS[p.k];
    const region = pickOne("a", "(a)", `On a Hertzsprung–Russell diagram, which stars are found here: ${lowerFirst(R[0])}?`, R[1], R[2], `${R[0]}: ${lowerFirst(R[1])}.`);
    const axes = pickOne("b", "(b)", "Which way does surface temperature increase on the horizontal axis of an H–R diagram?", "From right to left", [["From left to right", "By convention, hotter stars are on the left."], ["From bottom to top", "Luminosity is on the vertical axis."]], "The temperature axis runs backwards: hot on the left, cool on the right (logarithmic).");
    if (difficulty === "easy") return { stem: "The Hertzsprung–Russell diagram plots luminosity against surface temperature.", parts: lettered([region, axes]) };
    const old = pickOne("c", "(c)", "In a star cluster, the main sequence stops at a point and there are many red giants. What does this show?", "The cluster is old: the most massive stars have already left the main sequence", [["The cluster is young: its stars are still forming", "A young cluster has stars all along the main sequence."], ["All the stars have the same mass", "The stars in a cluster have a range of masses."]], "Massive stars leave the main sequence first, so a turn-off point shows the cluster's age.");
    if (difficulty === "medium") return { stem: "The Hertzsprung–Russell diagram plots luminosity against surface temperature.", parts: lettered([region, old]) };
    return {
      stem: "The Hertzsprung–Russell diagram plots luminosity against surface temperature.",
      parts: lettered([
        region,
        old,
        pickOne("c", "(c)", "Which describes the path of a Sun-like star on the H–R diagram after the main sequence?", "It moves up and to the right to become a red giant, then down and to the left to become a white dwarf", [["It moves down and to the right to become a white dwarf, then up to become a red giant", "The red giant comes first, then the white dwarf."], ["It moves up and to the left to become a supernova", "Sun-like stars don't become supernovae."]], "Main sequence → red giant (cooler, more luminous) → planetary nebula → white dwarf (hot, dim).")
      ])
    };
  }
};

// ---------------------------------------------------------------------------
// CO1 · Doppler shift and redshift
// ---------------------------------------------------------------------------

const LINES = [
  { name: "hydrogen-alpha", lam: 656.3 },
  { name: "hydrogen-beta", lam: 486.1 },
  { name: "calcium K", lam: 393.4 },
  { name: "sodium D", lam: 589.0 }
];

type CO1 = { k: number; z: number; f: number; v: number };

export const co1: Pattern<CO1> = {
  pick(rng) {
    return { k: rng.int(0, LINES.length - 1), z: rng.int(5, 120) / 1000, f: rng.int(10, 40), v: rng.int(15, 45) };
  },
  build(p, difficulty): QuestionContent {
    const Lx = LINES[p.k];
    const obs = sig(Lx.lam * (1 + p.z), 4);
    const z = (obs - Lx.lam) / Lx.lam;
    const stem = `The ${Lx.name} line has a wavelength of ${fmt(Lx.lam)} nm in the laboratory. In the spectrum of a galaxy it is observed at ${fmt(obs)} nm.`;
    const zPart = calc("a", "(a)", "Calculate the redshift z of the galaxy.", { label: "Redshift:", answer: { type: "number", value: Number(z.toPrecision(10)), accuracy: { kind: "sf", sf: 2 } }, errors: [] }, 2, ["M1 z = Δλ/λ", `A1 ${pr(z, 2)}`], `z = (${fmt(obs)} − ${fmt(Lx.lam)}) ÷ ${fmt(Lx.lam)} = ${fmt(sig(z, 3))}.`);
    if (difficulty === "easy") return { stem, parts: lettered([zPart, pickOne("b", "(b)", "What does a redshift show about the galaxy?", "It is moving away from us", [["It is moving towards us", "That would give a blueshift (shorter wavelengths)."], ["It is a red star", "Redshift is a shift of all the lines, not a colour."]], "Longer observed wavelengths mean the source is receding.")]) };
    const v = z * C_LIGHT;
    const vPart = calc("b", "(b)", `Calculate the speed at which the galaxy is moving away. c = ${sf(C_LIGHT, 3)} m s⁻¹.`, { label: "Speed:", answer: qty(v, MS, { sf: 2 }), errors: errors(v, MS, [[C_LIGHT / z, "v = zc."]]) }, 2, ["M1 v = zc", `A1 ${sf(v, 2)} m s⁻¹`], `v = ${fmt(sig(z, 3))} × ${sf(C_LIGHT, 3)} = ${sf(v, 3)} m s⁻¹.`);
    if (difficulty === "medium") return { stem, parts: lettered([zPart, vPart]) };
    // radar speed camera
    const f = p.f * 1e9;
    const vcar = p.v;
    const df = (2 * vcar * f) / C_LIGHT;
    return {
      stem: `A radar speed camera sends microwaves of frequency ${p.f} GHz at a car approaching at ${vcar} m s⁻¹. The reflected waves are Doppler shifted twice (once on reaching the car, once on reflection). c = ${sf(C_LIGHT, 3)} m s⁻¹.`,
      parts: lettered([
        calc("a", "(a)", "Calculate the change in frequency of the reflected waves (Δf = 2vf/c).", { label: "Frequency change:", answer: qty(df, ["Hz"], { sf: 2 }), errors: errors(df, ["Hz"], [[(vcar * f) / C_LIGHT, "The shift happens twice: include the factor 2."]]) }, 2, ["M1 Δf = 2vf/c", `A1 ${pr(df, 2)} Hz`], `Δf = 2 × ${vcar} × ${sf(f, 2)} ÷ ${sf(C_LIGHT, 3)} = ${fmt(sig(df, 3))} Hz.`),
        pickOne("b", "(b)", "Is the reflected frequency higher or lower than the transmitted frequency?", "Higher, because the car is approaching", [["Lower, because the car is approaching", "An approaching reflector shortens the wavelength: higher frequency."], ["The same, because microwaves travel at c", "The speed is c, but the frequency is shifted."]], "Approaching source/reflector: frequency increases.")
      ])
    };
  }
};

// ---------------------------------------------------------------------------
// CO2 · Hubble's law, age and fate of the universe
// ---------------------------------------------------------------------------

type CO2 = { H: number; d: number; k: number };

export const co2: Pattern<CO2> = {
  pick(rng) {
    return { H: rng.int(60, 80), d: rng.int(20, 900), k: rng.int(0, 2) };
  },
  build(p, difficulty): QuestionContent {
    const Mpc = 3.09e22;
    const H = (p.H * 1000) / Mpc; // s⁻¹
    const age = 1 / H;
    const ageYr = age / 3.156e7;
    const agePart = calc("a", "(a)", `The Hubble constant is ${p.H} km s⁻¹ Mpc⁻¹. Convert it to s⁻¹ and estimate the age of the universe in years. 1 Mpc = ${sf(Mpc, 3)} m; 1 year = ${sf(3.156e7, 4)} s.`, { label: "Age (years):", answer: qty(ageYr, ["years", "yr", "y"], { sf: 2 }), errors: errors(ageYr, ["years", "yr", "y"], [[age, "Change seconds to years."], [1 / ((p.H * 1000) / Mpc) / 3.156e7 / 1000, "Change km s⁻¹ to m s⁻¹."]]) }, 3, ["M1 H₀ in s⁻¹", "M1 t = 1/H₀", `A1 ${sf(ageYr, 2)} years`], `H₀ = ${p.H} × 10³ ÷ ${sf(Mpc, 3)} = ${sf(H, 3)} s⁻¹. t = 1/H₀ = ${sf(age, 3)} s = ${sf(ageYr, 3)} years.`);
    const v = p.H * p.d;
    const hub = calc("b", "(b)", `A galaxy is ${p.d} Mpc away. Using H₀ = ${p.H} km s⁻¹ Mpc⁻¹, calculate its recession speed in km s⁻¹.`, { label: "Speed:", answer: qty(v, ["km s⁻¹", "km/s"], { sf: 2 }), errors: errors(v, ["km s⁻¹", "km/s"], [[p.d / p.H, "v = H₀d."]]) }, 1, [`B1 ${pr(v, 2)} km s⁻¹`], `v = ${p.H} × ${p.d} = ${fmt(v)} km s⁻¹.`);
    if (difficulty === "easy") return { stem: "Hubble's law: v = H₀d.", parts: lettered([hub, pickOne("b", "(b)", "What does Hubble's law suggest about the universe?", "It is expanding", [["It is shrinking", "Galaxies are moving away from us, faster the further they are."], ["It is not changing in size", "Redshifts show the galaxies are receding."]], "Recession speed ∝ distance: the universe is expanding.")]) };
    if (difficulty === "medium") return { stem: "Hubble's law: v = H₀d.", parts: lettered([hub, { ...agePart, id: "b", label: "(b)" }]) };
    return {
      stem: "The ultimate fate of the universe depends on its density.",
      parts: lettered([
        agePart,
        pickOne("b", "(b)", "If the mean density of the universe is greater than the critical density, what will happen?", "Gravity will eventually stop the expansion and the universe will contract (a closed universe)", [["The universe will expand forever, getting faster", "That is an open universe, with density below the critical value."], ["The universe will stay the same size", "That needs exactly the critical density, and then expansion only slows towards zero."]], "Above the critical density gravity wins: closed universe, ending in a big crunch."),
        pickOne("c", "(c)", "Why is it hard to predict the fate of the universe?", "Much of its mass is dark matter, which can't be seen, so its density is uncertain", [["The Hubble constant is known exactly", "That wouldn't make prediction hard; H₀ is in fact uncertain too."], ["Galaxies are too far away to have mass", "All galaxies have mass."]], "Dark matter (and dark energy) make the mean density hard to measure.")
      ])
    };
  }
};
