// Binding energy, fission and fusion; radioactive decay (pattern catalogues: content/ial-physics/analysis/patterns/binding-energy-fission-fusion.md, radioactive-decay.md). Unit 5, spec 5C and 5D.
import type { QuestionContent } from "@/features/content/template";
import { An, C_LIGHT, E_CHARGE, U_KG, calc, cap, errors, explain, fmt, lettered, pickOne, plain, pr, qty, sf, sig, tied, type Pattern, type Point } from "./common";

const MEV = ["MeV"];
const M_PROTON_U = 1.00728;
const M_NEUTRON_U = 1.00867;
const U_MEV = 931.5;

// ---------------------------------------------------------------------------
// BE1 · Binding energy and mass defect
// ---------------------------------------------------------------------------

const NUCLIDES: Array<{ name: string; sym: string; Z: number; A: number; m: number }> = [
  { name: "helium-4", sym: "He", Z: 2, A: 4, m: 4.00151 },
  { name: "carbon-12", sym: "C", Z: 6, A: 12, m: 11.99671 },
  { name: "oxygen-16", sym: "O", Z: 8, A: 16, m: 15.99052 },
  { name: "iron-56", sym: "Fe", Z: 26, A: 56, m: 55.92068 },
  { name: "lithium-7", sym: "Li", Z: 3, A: 7, m: 7.01436 },
  { name: "nitrogen-14", sym: "N", Z: 7, A: 14, m: 13.99923 }
];

const FISSIONS = [
  { fuel: " (uranium-235)", fm: 235.04393, eq: "²³⁵U + n → ¹⁴¹Ba + ⁹²Kr + 3n", before: 235.04393 + 1.00867, after: 140.91441 + 91.92616 + 3 * 1.00867 },
  { fuel: " (uranium-235)", fm: 235.04393, eq: "²³⁵U + n → ¹⁴⁴Ba + ⁸⁹Kr + 3n", before: 235.04393 + 1.00867, after: 143.92295 + 88.91763 + 3 * 1.00867 },
  { fuel: " (uranium-235)", fm: 235.04393, eq: "²³⁵U + n → ¹⁴⁰Xe + ⁹⁴Sr + 2n", before: 235.04393 + 1.00867, after: 139.92164 + 93.91536 + 2 * 1.00867 },
  { fuel: " (deuterium, with enough tritium)", fm: 2.01410, eq: "²H + ³H → ⁴He + n", before: 2.01410 + 3.01605, after: 4.00260 + 1.00867 }
];

type BE1 = { k: number; f: number; u: number; g: number };

export const be1: Pattern<BE1> = {
  pick(rng) {
    return { k: rng.int(0, NUCLIDES.length - 1), f: rng.int(0, FISSIONS.length - 1), u: rng.int(10, 990) / 100, g: rng.int(2, 90) / 10 };
  },
  build(p, difficulty): QuestionContent {
    const X = NUCLIDES[p.k];
    const N = X.A - X.Z;
    const defect = X.Z * M_PROTON_U + N * M_NEUTRON_U - X.m;
    const conv = calc("a", "(a)", `Convert a mass of ${fmt(p.u)} u to kilograms. 1 u = ${sf(U_KG, 3)} kg.`, { label: "Mass:", answer: qty(p.u * U_KG, ["kg"], { sf: 3 }), errors: errors(p.u * U_KG, ["kg"], [[p.u / U_KG, "Multiply by the mass of 1 u."]]) }, 1, [`B1 ${sf(p.u * U_KG, 3)} kg`], `${fmt(p.u)} × ${sf(U_KG, 3)} = ${sf(p.u * U_KG, 3)} kg.`);
    const md = calc("b", "(b)", `${An(X.name)} ${X.name} nucleus (${X.Z} protons, ${N} neutrons) has a mass of ${X.m} u. Proton mass = ${M_PROTON_U} u; neutron mass = ${M_NEUTRON_U} u. Calculate its mass defect in u.`, { label: "Mass defect (u):", answer: plain(defect, 3), errors: [{ match: plain(X.A * M_PROTON_U - X.m, 3), feedback: "Use the right numbers of protons and neutrons." }] }, 2, ["M1 total mass of separate nucleons − nuclear mass", `A1 ${pr(defect, 3)} u`], `${X.Z} × ${M_PROTON_U} + ${N} × ${M_NEUTRON_U} − ${X.m} = ${pr(defect, 3)} u.`);
    if (difficulty === "easy") return { stem: "Nuclear masses are often given in atomic mass units (u).", parts: lettered([conv, pickOne("b", "(b)", "What is the mass defect of a nucleus?", "The difference between the total mass of its separate nucleons and the mass of the nucleus", [["The mass lost when the nucleus decays", "The mass defect is about forming the nucleus from its nucleons."], ["The mass of the electrons", "Electrons aren't part of the nucleus."]], "Mass defect = (mass of separate protons and neutrons) − (mass of the nucleus).")]) };
    const BE = defect * U_MEV;
    const per = BE / X.A;
    if (difficulty === "medium") {
      return {
        stem: "1 u is equivalent to 931.5 MeV.",
        parts: lettered([conv, md, calc("c", "(c)", "Calculate the binding energy per nucleon in MeV.", { label: "Binding energy per nucleon:", answer: qty(per, MEV, { sf: 3 }), errors: errors(per, MEV, [[BE, "Divide by the number of nucleons."], [BE / X.Z, "Divide by the nucleon number, not the proton number."]]) }, 2, ["M1 BE = Δm × 931.5", `A1 ${pr(per, 3)} MeV`], `BE = ${pr(defect, 4)} × 931.5 = ${pr(BE, 4)} MeV; per nucleon ${pr(per, 3)} MeV.`)])
      };
    }
    const F = FISSIONS[p.f];
    const dm = F.before - F.after;
    const E = dm * U_MEV;
    const EJ = E * 1e6 * E_CHARGE;
    const nNuc = p.g / 1000 / (F.fm * U_KG);
    const Etot = nNuc * EJ;
    return {
      stem: `In the reaction ${F.eq}, the total mass before is ${pr(F.before, 7)} u and the total mass after is ${pr(F.after, 7)} u. 1 u is equivalent to 931.5 MeV; e = ${sf(E_CHARGE, 3)} C.`,
      parts: lettered([
        calc("a", "(a)", "Calculate the energy released, in MeV.", { label: "Energy:", answer: qty(E, MEV, { sf: 3 }), errors: errors(E, MEV, [[dm * U_KG * C_LIGHT ** 2, "Give the answer in MeV: 1 u = 931.5 MeV."]]) }, 2, ["M1 Δm = before − after", `A1 ${pr(E, 3)} MeV`], `Δm = ${pr(dm, 4)} u; E = ${pr(dm, 4)} × 931.5 = ${pr(E, 3)} MeV.`),
        calc("b", "(b)", "Convert this energy to joules.", { label: "Energy:", answer: qty(EJ, ["J"], { sf: 3 }), errors: errors(EJ, ["J"], [[E * E_CHARGE, "1 MeV = 10⁶ eV."]]) }, 1, [`B1 ${sf(EJ, 3)} J`], `${pr(E, 3)} × 10⁶ × ${sf(E_CHARGE, 3)} = ${sf(EJ, 3)} J.`),
        calc("c", "(c)", `Estimate the energy released if ${fmt(p.g)} g of the first reactant${F.fuel} reacts this way. 1 u = ${sf(U_KG, 3)} kg.`, { label: "Energy:", answer: qty(Etot, ["J"], { sf: 2 }), errors: errors(Etot, ["J"], [[Etot * 1000, "Change grams to kg."]]) }, 2, ["M1 number of nuclei = mass ÷ mass of one nucleus", `A1 ${sf(Etot, 2)} J`], `Nuclei = ${fmt(p.g / 1000)} ÷ (${F.fm} × ${sf(U_KG, 3)}) = ${sf(nNuc, 3)}. Energy = ${sf(nNuc, 3)} × ${sf(EJ, 3)} = ${sf(Etot, 3)} J.`),
        pickOne("d", "(d)", "Why is energy released?", "The products have a greater binding energy per nucleon, so their total mass is less", [["The products have a smaller binding energy per nucleon", "Energy is released when the binding energy per nucleon increases."], ["Mass is created in the reaction", "Mass decreases; the missing mass is released as energy."]], "The products are more tightly bound (higher binding energy per nucleon), so mass is lost and released as energy (E = mc²).")
      ])
    };
  }
};

// ---------------------------------------------------------------------------
// BE2 · Fission and fusion
// ---------------------------------------------------------------------------

const HOT_NOUNS = ["temperature", "speed", "speeds", "kinetic energy", "kinetic energies"];

export const FUSION: Point[] = [
  { id: "repel", text: "Nuclei are positively charged, so they repel each other (electrostatic repulsion)", accept: [["repel*|repulsion|push apart|push each other away|coulomb"], ["positive*|charged|like charges|same charge"]], reject: [["attract each other|nuclei attract|nuclei are negative|opposite charges"]] },
  { id: "hot", text: "A very high temperature gives the nuclei enough kinetic energy to get close enough for the strong force to act", accept: [[`${tied(HOT_NOUNS, "up")}|very high temperature|high temperature|extremely high temperature|very hot|extremely hot|millions of kelvin|millions of degrees`, "kinetic energy|energy|fast|faster|speed|speeds|velocity|velocities|close|closer|overcome|repulsion|repel*|within range"], ["high kinetic energy|enough kinetic energy|very fast|fast enough|high speed|high speeds|move fast|moving fast|move very fast", "close|closer|overcome|repulsion|repel*|within range|fuse|join"]], reject: [[`${tied(HOT_NOUNS, "down")}|low temperature|cold|slow`]] },
  { id: "dense", text: "A high density (pressure) makes collisions between nuclei frequent enough", accept: [["high density|very dense|dense|high pressure|very high pressure|large density|great density|densely|squeezed together|packed", "collid*|collision*|frequent*|often|more likely"]], reject: [["low density|low pressure"]] }
];

type BE2 = { k: number };

export const be2: Pattern<BE2> = {
  pick(rng) {
    return { k: rng.int(0, 3) };
  },
  build(p, difficulty): QuestionContent {
    const pair = [
      ["Two light nuclei join to make a heavier one", "Fusion"],
      ["A heavy nucleus splits into two smaller ones, releasing neutrons", "Fission"],
      ["Hydrogen nuclei join to form helium in the Sun's core", "Fusion"],
      ["A uranium-235 nucleus absorbs a neutron and splits", "Fission"]
    ][p.k];
    const which = pickOne("a", "(a)", `${pair[0]}. What is this process called?`, pair[1], [[pair[1] === "Fusion" ? "Fission" : "Fusion", pair[1] === "Fusion" ? "Fission is a heavy nucleus splitting." : "Fusion is light nuclei joining."], ["Radioactive decay", "Decay is a nucleus emitting radiation, not splitting or joining with another."]], `${pair[0]}: ${pair[1].toLowerCase()}.`);
    const curve = pickOne("b", "(b)", "On the graph of binding energy per nucleon against nucleon number, why do both fission of heavy nuclei and fusion of light nuclei release energy?", "Both move towards the peak near iron, where binding energy per nucleon is greatest", [["Both move away from iron, where binding energy per nucleon is lowest", "Iron is at the peak: the most tightly bound nuclei."], ["Both reduce the total number of nucleons", "The number of nucleons stays the same."]], "Products nearer iron are more tightly bound: binding energy per nucleon rises, mass falls, energy is released.");
    if (difficulty === "easy") return { stem: "Nuclear energy can come from fission or fusion.", parts: lettered([which, pickOne("b", "(b)", "Which nucleus has the greatest binding energy per nucleon?", "Iron-56", [["Uranium-235", "Uranium is a heavy nucleus, less tightly bound than iron."], ["Hydrogen-2", "Light nuclei have low binding energy per nucleon."]], "Iron-56 is near the peak of the binding energy curve.")]) };
    if (difficulty === "medium") return { stem: "Nuclear energy can come from fission or fusion.", parts: lettered([which, curve]) };
    return {
      stem: "Fusion happens in the cores of stars, but is very hard to achieve in a reactor on Earth.",
      parts: lettered([explain("a", "(a)", "Explain why fusion needs both a very high temperature and a very high density.", FUSION, 3, "Nuclei are positively charged, so they repel each other. A very high temperature gives the nuclei enough kinetic energy to get close enough for the strong force to act. A high density makes collisions between nuclei frequent enough for the reaction to keep going."), curve, { ...which, id: "c", label: "(c)" }])
    };
  }
};

// ---------------------------------------------------------------------------
// RD1 · Nature of radiation and background
// ---------------------------------------------------------------------------

const USES = [
  { job: "a smoke alarm, where the radiation must be stopped by a short gap of air and smoke", right: "An alpha source with a long half-life", wrongs: [["A gamma source with a short half-life", "Gamma isn't absorbed by smoke, and a short half-life means replacing it often."], ["A beta source with a half-life of a few days", "Beta passes through smoke too easily, and the source would soon run out."]] },
  { job: "controlling the thickness of paper as it is made", right: "A beta source with a long half-life", wrongs: [["An alpha source", "Alpha is stopped by paper completely, whatever its thickness."], ["A gamma source", "Gamma passes through paper almost unchanged, so the reading hardly changes."]] },
  { job: "a medical tracer injected into a patient and detected outside the body", right: "A gamma source with a half-life of a few hours", wrongs: [["An alpha source with a half-life of a few hours", "Alpha can't get out of the body, and is very ionising inside it."], ["A gamma source with a half-life of many years", "It would keep irradiating the patient long after the test."]] },
  { job: "sterilising surgical instruments sealed in plastic", right: "A strong gamma source", wrongs: [["An alpha source", "Alpha can't pass through the plastic packaging."], ["A weak beta source", "Beta wouldn't penetrate thick packaging well, and a weak source works too slowly."]] }
];

type RD1 = { k: number; c: number; b: number };

export const rd1: Pattern<RD1> = {
  pick(rng) {
    return { k: rng.int(0, USES.length - 1), c: rng.int(60, 400), b: rng.int(15, 40) };
  },
  build(p, difficulty): QuestionContent {
    const most = pickOne("a", "(a)", "Which radiation is the most ionising?", "Alpha", [["Beta", "Beta is less ionising than alpha, but more than gamma."], ["Gamma", "Gamma is the least ionising."]], "Alpha particles are heavy and doubly charged: the most ionising and least penetrating.");
    const back = calc("b", "(b)", `A GM tube near a source records ${p.c} counts per minute. With the source removed it records ${p.b} counts per minute. Calculate the corrected count rate from the source.`, { label: "Count rate (counts per minute):", answer: plain(p.c - p.b), errors: [{ match: plain(p.c + p.b), feedback: "Subtract the background count." }] }, 1, [`B1 ${p.c - p.b} counts per minute`], `${p.c} − ${p.b} = ${p.c - p.b} counts per minute.`);
    if (difficulty === "easy") return { stem: "Radioactive sources emit alpha, beta or gamma radiation.", parts: lettered([most, back]) };
    const U = USES[p.k];
    const use = pickOne("b", "(b)", `Which source is best for ${U.job}?`, U.right, U.wrongs as Array<[string, string]>, `${U.right}.`);
    if (difficulty === "medium") return { stem: "Radioactive sources emit alpha, beta or gamma radiation.", parts: lettered([use, { ...back, id: "c", label: "(c)" }]) };
    return {
      stem: "Radioactive sources emit alpha, beta or gamma radiation.",
      parts: lettered([
        use,
        pickOne("b", "(b)", "An alpha source is kept in a lead box and handled with tongs. Which statement about its hazard is correct?", "It is most dangerous if swallowed or breathed in, because all its alpha particles are absorbed by nearby cells", [["It is most dangerous from across the room, because alpha travels far in air", "Alpha travels only a few centimetres in air."], ["It is harmless, because alpha can't pass through skin", "Outside the body skin stops it, but inside the body it is very damaging."]], "Alpha is stopped by skin outside the body, but very ionising inside it."),
        { ...back, id: "c", label: "(c)" }
      ])
    };
  }
};

// ---------------------------------------------------------------------------
// RD2 · Nuclear equations
// ---------------------------------------------------------------------------

const PARENTS: Array<[string, number, number, string, string]> = [
  ["U", 92, 238, "Th", "Pa"], ["Ra", 88, 226, "Rn", "Ac"], ["Po", 84, 210, "Pb", "At"], ["Th", 90, 232, "Ra", "Pa"], ["Am", 95, 241, "Np", "Cm"], ["Rn", 86, 222, "Po", "Fr"]
];
const BETA_PARENTS: Array<[string, number, number, string]> = [["C", 6, 14, "N"], ["Sr", 38, 90, "Y"], ["Co", 27, 60, "Ni"], ["Cs", 55, 137, "Ba"], ["I", 53, 131, "Xe"], ["P", 15, 32, "S"]];
const nuc = (s: string, Z: number, A: number) => `\\(^{${A}}_{${Z}}\\mathrm{${s}}\\)`;

type RD2 = { k: number; j: number };

export const rd2: Pattern<RD2> = {
  pick(rng) {
    return { k: rng.int(0, PARENTS.length - 1), j: rng.int(0, BETA_PARENTS.length - 1) };
  },
  build(p, difficulty): QuestionContent {
    const [s, Z, A, d] = PARENTS[p.k];
    const [bs, bZ, bA, bd] = BETA_PARENTS[p.j];
    const alphaA = calc("a", "(a)", `${nuc(s, Z, A)} decays by alpha emission to ${d}. What is the nucleon number of the ${d} nucleus?`, { label: "Nucleon number:", answer: plain(A - 4), errors: [{ match: plain(A - 2), feedback: "An alpha particle has 4 nucleons." }] }, 1, [`B1 ${A - 4}`], `${A} − 4 = ${A - 4}.`);
    const alphaZ = calc("b", "(b)", `What is the proton number of the ${d} nucleus?`, { label: "Proton number:", answer: plain(Z - 2), errors: [{ match: plain(Z - 4), feedback: "An alpha particle has 2 protons." }] }, 1, [`B1 ${Z - 2}`], `${Z} − 2 = ${Z - 2}.`);
    if (difficulty === "easy") return { stem: "Nuclear equations must balance nucleon number and proton number.", parts: lettered([alphaA, alphaZ, calc("c", "(c)", `${nuc(bs, bZ, bA)} decays by beta-minus emission to ${bd}. What is the nucleon number of the ${bd} nucleus?`, { label: "Nucleon number:", answer: plain(bA), errors: [{ match: plain(bA - 1), feedback: "In beta decay a neutron becomes a proton: the nucleon number doesn't change." }] }, 1, [`B1 ${bA}`], `A neutron becomes a proton, so the nucleon number stays ${bA}.`)]) };
    const betaZ = calc("c", "(c)", `${nuc(bs, bZ, bA)} decays by beta-minus emission to ${bd}. What is the proton number of the ${bd} nucleus?`, { label: "Proton number:", answer: plain(bZ + 1), errors: [{ match: plain(bZ - 1), feedback: "In beta-minus decay a neutron becomes a proton: Z goes up by 1." }] }, 1, [`B1 ${bZ + 1}`], `${bZ} + 1 = ${bZ + 1}; the nucleon number stays ${bA}.`);
    const why = pickOne("d", "(d)", "What happens inside the nucleus in beta-minus decay?", "A neutron changes into a proton, an electron and an antineutrino", [["A proton changes into a neutron and a positron", "That is beta-plus decay."], ["An electron in the nucleus is thrown out", "There are no electrons in the nucleus: the electron is created when a neutron changes."]], "n → p + e⁻ + ν̄ₑ.");
    if (difficulty === "medium") return { stem: "Nuclear equations must balance nucleon number and proton number.", parts: lettered([alphaA, betaZ, why]) };
    // chain: alpha then two beta-minus
    const e = PARENTS[p.k][4];
    return {
      stem: `${nuc(s, Z, A)} decays by alpha emission, then its daughter decays by beta-minus emission twice.`,
      parts: lettered([
        calc("a", "(a)", "What is the nucleon number of the nucleus at the end of the chain?", { label: "Nucleon number:", answer: plain(A - 4), errors: [{ match: plain(A - 6), feedback: "Beta decay doesn't change the nucleon number." }] }, 1, [`B1 ${A - 4}`], `Alpha: −4; beta: no change. ${A - 4}.`),
        calc("b", "(b)", "What is its proton number?", { label: "Proton number:", answer: plain(Z), errors: [{ match: plain(Z - 4), feedback: "Each beta-minus decay adds 1 to Z." }, { match: plain(Z - 2), feedback: "Two beta-minus decays each add 1." }] }, 1, [`B1 ${Z}`], `${Z} − 2 + 1 + 1 = ${Z}: an isotope of the original element (${s}).`),
        pickOne("c", "(c)", "How is the final nucleus related to the original one?", "It is an isotope of the same element", [["It is the same nucleus", "It has 4 fewer nucleons."], [`It is an isotope of ${e}`, "It has the same proton number as the original."]], "Same Z, different A: an isotope.")
      ])
    };
  }
};

// ---------------------------------------------------------------------------
// RD3 · Half-life and activity
// ---------------------------------------------------------------------------

const SAMPLES = [
  { name: "iodine-131", half: 8.0, unit: "days", s: 8.0 * 86400 },
  { name: "cobalt-60", half: 5.3, unit: "years", s: 5.3 * 3.156e7 },
  { name: "technetium-99m", half: 6.0, unit: "hours", s: 6.0 * 3600 },
  { name: "strontium-90", half: 29, unit: "years", s: 29 * 3.156e7 },
  { name: "radon-222", half: 3.8, unit: "days", s: 3.8 * 86400 }
];

type RD3 = { k: number; N: number; ratio: number; n: number };

export const rd3: Pattern<RD3> = {
  pick(rng) {
    return { k: rng.int(0, SAMPLES.length - 1), N: rng.int(12, 95) / 10, ratio: rng.int(10, 80), n: rng.int(1, 4) };
  },
  build(p, difficulty): QuestionContent {
    const S = SAMPLES[p.k];
    const lam = Math.LN2 / S.s;
    const decay = calc("a", "(a)", `${cap(S.name)} has a half-life of ${fmt(S.half)} ${S.unit}. Calculate its decay constant in s⁻¹.`, { label: "Decay constant:", answer: qty(lam, ["s⁻¹", "s^-1"], { sf: 2 }), errors: errors(lam, ["s⁻¹", "s^-1"], [[Math.LN2 / S.half, `Change the half-life to seconds first.`], [1 / S.s, "λ = ln 2 ÷ t½."]]) }, 2, ["M1 λ = ln 2/t½ with t½ in s", `A1 ${sf(lam, 2)} s⁻¹`], `t½ = ${sf(S.s, 3)} s. λ = 0.693 ÷ ${sf(S.s, 3)} = ${sf(lam, 3)} s⁻¹.`);
    const left = calc("c", "(c)", `What percentage of the ${S.name} nuclei is left after ${fmt(p.n * S.half)} ${S.unit}?`, { label: "Percentage left (%):", answer: plain(100 / 2 ** p.n, 3), errors: p.n === 1 ? [] : [{ match: plain(100 - 100 / 2 ** p.n, 3), feedback: "That is the percentage that has decayed." }] }, 1, [`B1 ${fmt(100 / 2 ** p.n)}%`], `${fmt(p.n * S.half)} ${S.unit} is ${p.n} half-li${p.n === 1 ? "fe" : "ves"}: \\((\\tfrac{1}{2})^{${p.n}}\\) × 100% = ${fmt(100 / 2 ** p.n)}%.`);
    if (difficulty === "easy") return { stem: "Radioactive decay is random, but a large sample has a definite half-life.", parts: lettered([decay, left, pickOne("b", "(b)", "What does it mean to say radioactive decay is random?", "It is impossible to predict which nucleus will decay next, or when", [["Nuclei decay at a rate that changes randomly with temperature", "Decay isn't affected by temperature."], ["Each nucleus decays after exactly one half-life", "Half-life is a statistical average for a large number of nuclei."]], "Random: we can't predict when a particular nucleus will decay, only the probability per second (λ).")]) };
    const N = p.N * 1e18;
    const A = lam * N;
    const act = calc("b", "(b)", `A sample contains ${sf(N, 2)} nuclei of ${S.name}. Calculate its activity.`, { label: "Activity:", answer: qty(A, ["Bq"], { sf: 2 }), errors: errors(A, ["Bq"], [[N / S.s, "A = λN."]]) }, 2, ["M1 A = λN", `A1 ${sf(A, 2)} Bq`], `A = ${sf(lam, 3)} × ${sf(N, 2)} = ${sf(A, 3)} Bq.`);
    if (difficulty === "medium") return { stem: "Radioactive decay is random, but a large sample has a definite half-life.", parts: lettered([decay, act]) };
    // age from activity ratio, using carbon-14 style
    const r = p.ratio / 100;
    const t = (-Math.log(r) / Math.LN2) * S.half;
    return {
      stem: `The activity of a sample of ${S.name} (half-life ${fmt(S.half)} ${S.unit}) has fallen to ${p.ratio}% of its value when the sample was made.`,
      parts: lettered([
        calc("a", "(a)", `Calculate how long ago the sample was made, in ${S.unit}.`, { label: `Time (${S.unit}):`, answer: plain(t, 2), errors: [{ match: plain((-Math.log10(r) / Math.LN2) * S.half, 2), feedback: "Use natural logs: A = \\(A_0 e^{-\\lambda t}\\)." }] }, 3, ["M1 A/A₀ = \\(e^{-\\lambda t}\\)", "M1 t = −ln(A/A₀)/λ", `A1 ${pr(t, 2)} ${S.unit}`], `λ = ln 2 ÷ ${fmt(S.half)} = ${pr(Math.LN2 / S.half, 3)} per ${S.unit.replace(/s$/, "")}. t = −ln ${fmt(r)} ÷ λ = ${pr(t, 3)} ${S.unit}.`),
        pickOne("b", "(b)", "Why is activity proportional to the number of undecayed nuclei?", "Each nucleus has the same probability of decaying per second (λ), so A = λN", [["Because the nuclei decay one after another in order", "Decay is random, not in order."], ["Because older nuclei are more likely to decay", "The probability of decay doesn't depend on age."]], "A = λN: a fixed probability per nucleus per second.")
      ])
    };
  }
};


