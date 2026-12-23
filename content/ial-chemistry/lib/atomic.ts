// Atomic structure and mass spectra (pattern catalogue: content/ial-chemistry/analysis/patterns/atomic-structure.md).
// Spec 1D, Unit 1.
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import { ATOMIC_NUMBER, ELEMENT_NAME, cap, explain, fmt, nuclide, perr, pickOne, plain, tickOne, type Pattern, type Point } from "./common";

const nameOf = (s: string) => ELEMENT_NAME[s];

// ---------------------------------------------------------------------------
// AS1 · Subatomic particles and isotopes
// ---------------------------------------------------------------------------

const ATOMS: Array<[string, number]> = [
  ["Li", 7], ["B", 11], ["N", 15], ["O", 18], ["F", 19], ["Na", 23], ["Mg", 26], ["Al", 27], ["P", 31], ["S", 34], ["Cl", 37], ["K", 41], ["Ca", 44],
  ["Ti", 48], ["Cr", 52], ["Fe", 57], ["Co", 59], ["Cu", 65], ["Zn", 66], ["Ga", 71], ["Se", 80], ["Br", 81], ["Sr", 88], ["Ag", 109], ["Sn", 120], ["I", 127]
];
const IONS: Array<[string, number, number]> = [
  ["Na", 23, 1], ["K", 39, 1], ["Mg", 24, 2], ["Ca", 40, 2], ["Al", 27, 3], ["F", 19, -1], ["Cl", 35, -1], ["O", 16, -2], ["S", 32, -2], ["N", 14, -3],
  ["Fe", 56, 3], ["Fe", 54, 2], ["Cu", 63, 2], ["Zn", 64, 2], ["Br", 79, -1], ["Se", 78, -2], ["Cr", 52, 3], ["Co", 59, 2], ["Sr", 88, 2], ["P", 31, -3]
];
const chargeText = (q: number) => `${Math.abs(q) === 1 ? "" : Math.abs(q)}${q > 0 ? "+" : "-"}`;

function counts(id: string, label: string, stem: string, p: number, n: number, e: number, explanation: string, eErr?: [number, string]): QuestionPart {
  return {
    id,
    label,
    stem,
    boxes: [
      { id: "p", label: "Protons:", answer: plain(p) },
      { id: "n", label: "Neutrons:", answer: plain(n), ...(p + n !== n ? { commonErrors: [{ match: plain(p + n), feedback: "The mass number counts protons and neutrons together: subtract the atomic number." }] } : {}) },
      { id: "e", label: "Electrons:", answer: plain(e), ...(eErr && eErr[0] !== e ? { commonErrors: [{ match: plain(eErr[0]), feedback: eErr[1] }] } : {}) }
    ],
    rule: { kind: "each", marks: { p: 1, n: 1, e: 1 } },
    markScheme: [`B1 ${p} protons`, `B1 ${n} neutrons`, `B1 ${e} electrons`],
    explanation
  };
}

const ISOTOPE_POINTS: Point[] = [
  { id: "same", text: "Similarity: the same number of protons (the same atomic number)", accept: [["same number of protons|same numbers of protons|same proton number|same atomic number|equal number of protons|same protons|same no of protons|same number of electrons|same electron*"]], reject: [["different number of protons|different numbers of protons|different atomic number*|different protons"]] },
  { id: "diff", text: "Difference: a different number of neutrons (a different mass number)", accept: [["different number of neutrons|different numbers of neutrons|different neutron number*|different mass number*|different neutrons|more neutrons|fewer neutrons|less neutrons|different no of neutrons"]], reject: [["same number of neutrons|same numbers of neutrons|same neutrons|same mass number"]] }
];

type AS1 = { a: number; i: number; t: number[] };

export const as1: Pattern<AS1> = {
  pick(rng) {
    return { a: rng.int(0, ATOMS.length - 1), i: rng.int(0, IONS.length - 1), t: [rng.int(0, IONS.length - 1), rng.int(0, IONS.length - 1), rng.int(0, ATOMS.length - 1), rng.int(0, ATOMS.length - 1), rng.int(0, 3)] };
  },
  accept(p, difficulty) {
    if (difficulty !== "hard") return true;
    const [i1, i2, a1, a2] = p.t;
    return i1 !== i2 && a1 !== a2 && IONS[i1][0] !== IONS[i2][0] && Math.sign(IONS[i1][2]) !== Math.sign(IONS[i2][2]);
  },
  build(p, difficulty): QuestionContent {
    const [s, A] = ATOMS[p.a];
    const Z = ATOMIC_NUMBER[s];
    const atom = counts("a", "(a)", `State the number of protons, neutrons and electrons in an atom of \\(${nuclide(A, s)}\\).`, Z, A - Z, Z, `The atomic number, ${Z}, is the number of protons, and a neutral atom has as many electrons. Neutrons = ${A} − ${Z} = ${A - Z}.`);
    const [is, iA, q] = IONS[p.i];
    const iZ = ATOMIC_NUMBER[is];
    const ion = counts(
      "b",
      "(b)",
      `State the number of protons, neutrons and electrons in the ion \\(${nuclide(iA, is, chargeText(q))}\\).`,
      iZ,
      iA - iZ,
      iZ - q,
      `Protons = ${iZ}; neutrons = ${iA} − ${iZ} = ${iA - iZ}. A ${Math.abs(q)}${q > 0 ? "+" : "−"} charge means ${Math.abs(q)} electron${Math.abs(q) > 1 ? "s" : ""} ${q > 0 ? "lost" : "gained"}, so electrons = ${iZ} ${q > 0 ? "−" : "+"} ${Math.abs(q)} = ${iZ - q}.`,
      [iZ + q, q > 0 ? "A positive ion has lost electrons: it has fewer electrons than protons." : "A negative ion has gained electrons: it has more electrons than protons."]
    );
    if (difficulty === "easy") {
      const [s2] = ATOMS[(p.a + 1) % ATOMS.length];
      return { stem: "This question is about the particles in atoms.", parts: [atom, pickOne("b", "(b)", `Which particles are present in equal numbers in a neutral atom of ${nameOf(s2)}?`, "protons and electrons", [["protons and neutrons", "The numbers of protons and neutrons are often different: check the mass number."], ["neutrons and electrons", "Neutrons have no charge, so they don't balance the electrons."], ["only protons", "Name a pair: a neutral atom has equal numbers of two kinds of particle."]], "An atom is neutral, so its positive protons and negative electrons are equal in number.")] };
    }
    if (difficulty === "medium") return { stem: "This question is about atoms and ions.", parts: [atom, ion] };
    // Hard: a table of species; which are atoms, positive ions and negative ions; then isotopes.
    const [i1, i2, a1, a2, order] = p.t;
    const species: Array<[number, number, number, string]> = [];
    for (const k of [i1, i2]) {
      const [sy, ma, ch] = IONS[k];
      const z = ATOMIC_NUMBER[sy];
      species.push([z, ma - z, z - ch, ch > 0 ? "positive ion" : "negative ion"]);
    }
    for (const k of [a1, a2]) {
      const [sy, ma] = ATOMS[k];
      const z = ATOMIC_NUMBER[sy];
      species.push([z, ma - z, z, "atom"]);
    }
    const rot = [...species.slice(order), ...species.slice(0, order)];
    const rows: Array<[string, string]> = rot.map(([pp, nn, ee, kind]) => [`${pp} protons, ${nn} neutrons, ${ee} electrons`, kind]);
    return {
      stem: "The table gives the numbers of subatomic particles in four species.",
      parts: [
        tickOne("a", "(a)", "Tick one box in each row to show whether the species is an atom, a positive ion or a negative ion.", ["atom", "positive ion", "negative ion"], rows, 2, "Compare protons with electrons: equal means an atom, fewer electrons means a positive ion, more electrons means a negative ion. Neutrons don't affect the charge."),
        (() => {
          const P = TWO[p.a % TWO.length];
          const z = ATOMIC_NUMBER[P.s];
          return explain("b", "(b)", `\\(${nuclide(P.m[0], P.s)}\\) and \\(${nuclide(P.m[1], P.s)}\\) are isotopes of ${nameOf(P.s)}. Give one similarity and one difference between the atoms of these isotopes, in terms of subatomic particles.`, ISOTOPE_POINTS, 2, `Isotopes are atoms of the same element: the same number of protons (${z}) and electrons, but different numbers of neutrons (${P.m[0] - z} and ${P.m[1] - z}).`);
        })()
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// AS2 · Relative atomic mass from abundances
// ---------------------------------------------------------------------------

const TWO: Array<{ s: string; m: [number, number]; a: number }> = [
  { s: "Li", m: [6, 7], a: 7.6 }, { s: "B", m: [10, 11], a: 19.8 }, { s: "Cl", m: [35, 37], a: 75.8 }, { s: "Cu", m: [63, 65], a: 69.2 },
  { s: "Br", m: [79, 81], a: 50.7 }, { s: "Ga", m: [69, 71], a: 60.1 }, { s: "Rb", m: [85, 87], a: 72.2 }, { s: "Ag", m: [107, 109], a: 51.8 },
  { s: "Sb", m: [121, 123], a: 57.2 }
];
const MANY: Array<{ s: string; m: number[]; a: number[] }> = [
  { s: "Cr", m: [50, 52, 53, 54], a: [4.35, 83.79, 9.50, 2.36] },
  { s: "Fe", m: [54, 56, 57, 58], a: [5.85, 91.75, 2.12, 0.28] },
  { s: "Sr", m: [84, 86, 87, 88], a: [0.56, 9.86, 7.00, 82.58] },
  { s: "Pb", m: [204, 206, 207, 208], a: [1.4, 24.1, 22.1, 52.4] },
  { s: "Zn", m: [64, 66, 67, 68, 70], a: [49.2, 27.7, 4.0, 18.5, 0.6] },
  { s: "Zr", m: [90, 91, 92, 94, 96], a: [51.5, 11.2, 17.1, 17.4, 2.8] },
  { s: "Ge", m: [70, 72, 73, 74, 76], a: [20.5, 27.4, 7.8, 36.5, 7.8] },
  { s: "Ni", m: [58, 60, 61, 62, 64], a: [68.1, 26.2, 1.1, 3.6, 1.0] },
  { s: "Ti", m: [46, 47, 48, 49, 50], a: [8.3, 7.4, 73.7, 5.4, 5.2] }
];
const THREE: Array<{ s: string; m: [number, number, number]; a: [number, number, number] }> = [
  { s: "Mg", m: [24, 25, 26], a: [79.0, 10.0, 11.0] }, { s: "Si", m: [28, 29, 30], a: [92.2, 4.7, 3.1] }, { s: "Ne", m: [20, 21, 22], a: [90.5, 0.3, 9.2] },
  { s: "K", m: [39, 40, 41], a: [93.3, 0.1, 6.6] }, { s: "O", m: [16, 17, 18], a: [99.0, 0.4, 0.6] }, { s: "Ar", m: [36, 38, 40], a: [0.3, 0.1, 99.6] }
];

const sfSpec = (v: number, sf: number) => plain(v, sf);
const show = (v: number, sf: number) => Number(v.toPrecision(sf)).toPrecision(sf);
const pct = (k: number) => `${fmt(k)}%`;

type AS2 = { two: number; many: number; three: number; nudge: number[]; sf: number };

export const as2: Pattern<AS2> = {
  pick(rng) {
    return { two: rng.int(0, TWO.length - 1), many: rng.int(0, MANY.length - 1), three: rng.int(0, THREE.length - 1), nudge: [rng.int(-25, 25), rng.int(-15, 15), rng.int(-10, 10)], sf: rng.pick([3, 4]) };
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const I = TWO[p.two];
      const a1 = Math.round((I.a + p.nudge[0] / 10) * 10) / 10;
      const a2 = Math.round((100 - a1) * 10) / 10;
      const total = I.m[0] * a1 + I.m[1] * a2;
      const ar = total / 100;
      return {
        stem: `A sample of ${nameOf(I.s)} contains ${pct(a1)} of \\(${nuclide(I.m[0], I.s)}\\) and ${pct(a2)} of \\(${nuclide(I.m[1], I.s)}\\).`,
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: `Calculate the relative atomic mass of the ${nameOf(I.s)}, to ${p.sf === 3 ? "three" : "four"} significant figures.`,
            boxes: [
              { id: "w", label: "Total of mass × abundance:", answer: { ...plain(total), accuracy: { kind: "range", min: total - 0.05, max: total + 0.05 } } },
              { id: "v", label: "\\(A_r\\) =", answer: sfSpec(ar, p.sf), commonErrors: perr(ar, [[(I.m[0] + I.m[1]) / 2, "Weight each mass by its abundance; don't just average the mass numbers."]]) }
            ],
            rule: { kind: "final", final: "v", marks: 2, method: [{ box: "w", marks: 1 }] },
            markScheme: [`M1 (${I.m[0]} × ${fmt(a1)} + ${I.m[1]} × ${fmt(a2)}) ÷ 100`, `A1 ${show(ar, p.sf)}`],
            explanation: `Multiply each mass number by its percentage abundance and add: ${I.m[0]} × ${fmt(a1)} + ${I.m[1]} × ${fmt(a2)} = ${fmt(total)}. Divide by 100: ${fmt(ar)}, which is ${show(ar, p.sf)} to ${p.sf} significant figures.`
          },
          pickOne("b", "(b)", `Which isotope of ${nameOf(I.s)} is more abundant in this sample?`, `${I.m[a1 > a2 ? 0 : 1]}${I.s}`, [[`${I.m[a1 > a2 ? 1 : 0]}${I.s}`, `Compare the percentages: ${pct(Math.max(a1, a2))} is the larger.`], ["they are equally abundant", "The two percentages are different."]], `The relative atomic mass, ${show(ar, p.sf)}, is closer to ${I.m[a1 > a2 ? 0 : 1]}, the mass of the more abundant isotope.`)
        ]
      };
    }
    if (difficulty === "medium") {
      const I = MANY[p.many];
      const total = I.m.reduce((s, m, j) => s + m * I.a[j], 0);
      const sum = I.a.reduce((s, x) => s + x, 0);
      const ar = total / sum;
      const sf = 4;
      const dp = Math.max(...I.a.map((x) => (String(x).split(".")[1] ?? "").length), 1);
      const table = I.m.map((m, j) => `\\(${nuclide(m, I.s)}\\): ${I.a[j].toFixed(dp)}%`).join("; ");
      return {
        stem: `The mass spectrum of a sample of ${nameOf(I.s)} shows these isotopes and percentage abundances. ${table}`,
        parts: [{
          id: "a",
          label: "(a)",
          stem: `Calculate the relative atomic mass of ${nameOf(I.s)}. Give your answer to four significant figures.`,
          boxes: [
            { id: "w", label: "Total of mass × abundance:", answer: { ...plain(total), accuracy: { kind: "range", min: total - 0.5, max: total + 0.5 } } },
            { id: "v", label: "\\(A_r\\) =", answer: sfSpec(ar, sf), commonErrors: perr(ar, [[I.m.reduce((s, m) => s + m, 0) / I.m.length, "Weight each mass by its abundance; don't just average the mass numbers."], [total / I.m.length, "Divide by the total abundance (100), not by the number of isotopes."]]) }
          ],
          rule: { kind: "final", final: "v", marks: 2, method: [{ box: "w", marks: 1 }] },
          markScheme: [`M1 Σ(mass × abundance) ÷ ${fmt(sum)}`, `A1 ${show(ar, sf)} (4 sf only)`],
          explanation: `Σ(mass × abundance) = ${I.m.map((m, j) => `${m} × ${fmt(I.a[j])}`).join(" + ")} = ${fmt(total)}. Divide by the total abundance, ${fmt(sum)}: ${fmt(ar, 8)}, which is ${show(ar, sf)} to four significant figures.`
        }, pickOne("b", "(b)", `Why does a sample of ${nameOf(I.s)} have a relative atomic mass that is not a whole number?`, "it is a weighted mean of the masses of its isotopes", [["its atoms contain fractions of neutrons", "Atoms contain whole numbers of protons and neutrons."], ["electrons add a fraction to the mass", "Electrons have very little mass; the non-whole number comes from the mixture of isotopes."], ["the mass spectrometer is not accurate", "The value is a real average over the isotopes present."]], "Relative atomic mass is the weighted mean mass of the atoms of an element compared with 1/12 of the mass of a carbon-12 atom; a mixture of isotopes gives a non-whole number.")]
      };
    }
    // Hard: three isotopes, Ar and one abundance given, the other two abundances to find.
    const I = THREE[p.three];
    const [m1, m2, m3] = I.m;
    // Known abundance: the middle isotope (nudged a little); the other two from the total and Ar.
    const a2 = Math.max(0.1, Math.round((I.a[1] + p.nudge[2] / 10) * 10) / 10);
    const a1 = Math.round((I.a[0] + p.nudge[1] / 10) * 10) / 10;
    const a3 = Math.round((100 - a1 - a2) * 10) / 10;
    const ar = Math.round(((m1 * a1 + m2 * a2 + m3 * a3) / 100) * 1000) / 1000;
    const rest = 100 - a2;
    // m1 x + m3 (rest − x) = 100 ar − m2 a2
    const rhs = 100 * ar - m2 * a2;
    const x = (m3 * rest - rhs) / (m3 - m1);
    const y = rest - x;
    return {
      stem: `${cap(nameOf(I.s))} has three isotopes, \\(${nuclide(m1, I.s)}\\), \\(${nuclide(m2, I.s)}\\) and \\(${nuclide(m3, I.s)}\\). A sample has a relative atomic mass of ${fmt(ar)} and contains ${pct(a2)} of \\(${nuclide(m2, I.s)}\\).`,
      parts: [{
        id: "a",
        label: "(a)",
        stem: `Calculate the percentage abundances of \\(${nuclide(m1, I.s)}\\) and \\(${nuclide(m3, I.s)}\\). Give each to one decimal place.`,
        boxes: [
          { id: "w", label: `Total of mass × abundance for \\(${nuclide(m1, I.s)}\\) and \\(${nuclide(m3, I.s)}\\):`, answer: { ...plain(rhs), accuracy: { kind: "range", min: rhs - 0.5, max: rhs + 0.5 } } },
          { id: "x", label: `\\(${nuclide(m1, I.s)}\\) / %:`, answer: { ...plain(x), accuracy: { kind: "dp", dp: 1 } }, commonErrors: perr(x, [[y, `That is the abundance of ${m3}${I.s}.`]]).map((e) => ({ ...e, match: { ...e.match, accuracy: { kind: "dp" as const, dp: 1 } } })) },
          { id: "y", label: `\\(${nuclide(m3, I.s)}\\) / %:`, answer: { ...plain(y), accuracy: { kind: "dp", dp: 1 } } }
        ],
        rule: { kind: "final", final: ["x", "y"], marks: 3, method: [{ box: "w", marks: 1 }] },
        markScheme: [`M1 ${m1}x + ${m3}(${fmt(rest)} − x) = ${fmt(100 * ar)} − ${m2} × ${fmt(a2)} = ${fmt(rhs)}`, `A1 A1 ${x.toFixed(1)}% and ${y.toFixed(1)}% (both needed for the A marks)`],
        explanation: `Let the abundance of ${m1}${I.s} be \\(x\\)%; then ${m3}${I.s} is (${fmt(rest)} − \\(x\\))%. Mass of 100 atoms: ${m1}\\(x\\) + ${m2} × ${fmt(a2)} + ${m3}(${fmt(rest)} − \\(x\\)) = ${fmt(100 * ar)}, so ${m1}\\(x\\) + ${m3}(${fmt(rest)} − \\(x\\)) = ${fmt(rhs)}. Then ${m3 - m1}\\(x\\) = ${fmt(m3 * rest)} − ${fmt(rhs)}, so \\(x\\) = ${x.toFixed(1)} and ${m3}${I.s} = ${y.toFixed(1)}%.`
      }]
    };
  }
};

// ---------------------------------------------------------------------------
// AS3 · Mass spectrometry
// ---------------------------------------------------------------------------

const STAGES: Array<[string, string]> = [
  ["ionisation", "the sample is bombarded with high-energy electrons, knocking an electron off each particle to form positive ions"],
  ["acceleration", "the positive ions are accelerated by an electric field"],
  ["deflection", "the ions are deflected by a magnetic field, by an amount that depends on their mass-to-charge ratio"],
  ["detection", "the ions hit a detector, which records their mass-to-charge ratio and abundance"]
];
const DIATOMIC: Array<{ s: string; m: [number, number]; ratio: [number, number] }> = [
  { s: "Cl", m: [35, 37], ratio: [3, 1] }, { s: "Br", m: [79, 81], ratio: [1, 1] }, { s: "Cl", m: [35, 37], ratio: [3, 1] }, { s: "Br", m: [79, 81], ratio: [1, 1] },
  { s: "X", m: [10, 11], ratio: [1, 4] }, { s: "X", m: [50, 52], ratio: [2, 1] }, { s: "X", m: [60, 62], ratio: [1, 2] }, { s: "X", m: [14, 15], ratio: [3, 2] },
  { s: "X", m: [69, 71], ratio: [3, 2] }, { s: "X", m: [20, 22], ratio: [1, 3] }, { s: "X", m: [39, 41], ratio: [4, 1] }, { s: "X", m: [6, 7], ratio: [1, 1] }
];
const SPEC_ELEMENTS: Array<[string, number[]]> = [["Mg", [24, 25, 26]], ["Ne", [20, 21, 22]], ["Si", [28, 29, 30]], ["Cu", [63, 65]], ["Ga", [69, 71]], ["Zr", [90, 91, 92]], ["Cr", [50, 52, 53]]];

const VACUUM: Point[] = [{ id: "collide", text: "Otherwise air molecules would collide with the ions (stopping them reaching the detector)", accept: [["collid*|collision*|hit*|bump*|crash*|interact*", "air|molecule*|particle*|gas"]], reject: [["so that the ions collide|so the ions collide|so that ions collide|so ions collide|to collide with|ions can collide with air|so they collide|so that they collide"]] }];
const DEFLECT: Point[] = [{ id: "mz", text: "It has a smaller mass, so a smaller m/z (the charges are the same)", accept: [["smallest mass|lowest mass|least mass|lightest|smallest m/z|lowest m/z|smallest mass to charge|lowest mass to charge|smaller mass|lower mass|less mass|lighter|smaller m/z|lower m/z|least massive"]], reject: [["heaviest|largest mass|greatest mass|highest mass|biggest mass|largest m/z|highest m/z"]] }];

type AS3 = { st: number; e: number; d: number; twoPlus: number };

export const as3: Pattern<AS3> = {
  pick(rng) {
    return { st: rng.int(0, STAGES.length - 1), e: rng.int(0, SPEC_ELEMENTS.length - 1), d: rng.int(0, DIATOMIC.length - 1), twoPlus: rng.int(0, 2) };
  },
  build(p, difficulty): QuestionContent {
    const [stage, what] = STAGES[p.st];
    if (difficulty === "easy") {
      return {
        stem: "This question is about a mass spectrometer, which has four stages: ionisation, acceleration, deflection and detection.",
        parts: [
          pickOne("a", "(a)", `In which stage does this happen? ${cap(what)}.`, stage, STAGES.filter(([s]) => s !== stage).map(([s, w]) => [s, `In ${s}, ${w}.`] as [string, string]), `This is ${stage}: ${what}.`),
          explain("b", "(b)", "Explain why the inside of a mass spectrometer is kept under a vacuum.", VACUUM, 1, "Without a vacuum the ions would collide with air molecules, which would deflect them or stop them reaching the detector.")
        ]
      };
    }
    const [s, masses] = SPEC_ELEMENTS[p.e];
    const light = masses[0];
    const heavy = masses[masses.length - 1];
    const ionLabel = (m: number, c = "+") => `\\(${nuclide(m, s, c)}\\)`;
    if (difficulty === "medium") {
      const m2 = masses[p.twoPlus % masses.length];
      return {
        stem: `A sample of ${nameOf(s)} is analysed in a magnetic-sector mass spectrometer. ${cap(nameOf(s))} has the isotopes ${masses.map((m) => ionLabel(m, "").replace("^{}", "")).join(", ")}.`,
        parts: [
          pickOne("a", "(a)", "Which of these ions is deflected most in the magnetic field?", `${light}${s}+`, masses.slice(1).map((m) => [`${m}${s}+`, "Heavier ions, with a larger m/z, are deflected less."] as [string, string]).concat([[`${heavy}${s}2+`, `A 2+ ion of mass ${heavy} has m/z = ${heavy / 2}, which is larger than ${light} only if ${heavy / 2} > ${light}; here compare the m/z values.`]]).filter(([t]) => !(t === `${heavy}${s}2+` && heavy / 2 < light)), `Deflection depends on m/z: the smaller the m/z, the greater the deflection. Of these, ${light}${s}+ has the smallest m/z, ${light}.`),
          explain("b", "(b)", `Give a reason why the \\(${nuclide(light, s, "+")}\\) ion is deflected more than the \\(${nuclide(heavy, s, "+")}\\) ion.`, DEFLECT, 1, `Both ions have the same charge, so the lighter ${light}${s}+ ion has the smaller m/z and is deflected more.`),
          {
            id: "c",
            label: "(c)",
            stem: `The spectrum also shows a small peak caused by \\(${nuclide(m2, s, "2+")}\\) ions. At what m/z value is this peak?`,
            boxes: [{ id: "v", label: "m/z =", answer: plain(m2 / 2), commonErrors: [{ match: plain(m2), feedback: "m/z is mass divided by charge: a 2+ ion appears at half its mass." }] }],
            rule: { kind: "all", marks: 1 },
            markScheme: [`B1 ${fmt(m2 / 2)}`],
            explanation: `m/z = mass ÷ charge = ${m2} ÷ 2 = ${fmt(m2 / 2)}.`
          }
        ]
      };
    }
    // Hard: molecular-ion peaks of a diatomic element with two isotopes.
    const D = DIATOMIC[p.d];
    const [ma, mb] = D.m;
    const [ra, rb] = D.ratio;
    const peaks = [2 * ma, ma + mb, 2 * mb];
    const heights = [ra * ra, 2 * ra * rb, rb * rb];
    const g = heights.reduce((a, b) => { let x = a, y = b; while (y) [x, y] = [y, x % y]; return x; });
    const h = heights.map((x) => x / g);
    const options = [...new Set([ma, mb, 2 * ma, ma + mb, 2 * mb, 2 * ma - 1, 2 * mb + 1])].sort((a, b) => a - b);
    return {
      stem: D.s === "X"
        ? `An element X forms diatomic molecules, \\(\\mathrm{X_{2}}\\). It has two isotopes, of mass numbers ${ma} and ${mb}, in the ratio ${ra} : ${rb}. Its mass spectrum shows peaks for \\(\\mathrm{X^{+}}\\) ions and for molecular ions, \\(\\mathrm{X_{2}^{+}}\\).`
        : `${cap(nameOf(D.s))} has two isotopes, \\(${nuclide(ma, D.s)}\\) and \\(${nuclide(mb, D.s)}\\), in the ratio ${ra} : ${rb}. The mass spectrum of ${nameOf(D.s)} gas, \\(\\mathrm{${D.s}_{2}}\\), shows peaks for \\(\\mathrm{${D.s}^{+}}\\) ions and for molecular ions, \\(\\mathrm{${D.s}_{2}^{+}}\\).`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: `Select the m/z values of all the peaks caused by \\(\\mathrm{${D.s}_{2}^{+}}\\) ions.`,
          boxes: [{ id: "s", label: "m/z values:", answer: { type: "select", options: options.map((m) => ({ id: `m${m}`, text: String(m) })), answers: peaks.map((m) => `m${m}`) } }],
          rule: { kind: "regions", box: "s", marks: 2, partial: [{ minCorrect: 2, marks: 1 }] },
          markScheme: ["2 marks for exactly the three molecular-ion peaks", "1 mark for two (each wrong tick cancels a right one)", `Peaks: ${peaks.join(", ")}`],
          explanation: `A molecule has two atoms, each ${ma} or ${mb}: ${ma}+${ma} = ${peaks[0]}, ${ma}+${mb} = ${peaks[1]} and ${mb}+${mb} = ${peaks[2]}. ${ma} and ${mb} are the single-atom ions.`
        },
        {
          id: "b",
          label: "(b)",
          stem: `Work out the ratio of the heights of the molecular-ion peaks at m/z ${peaks[0]}, ${peaks[1]} and ${peaks[2]}, as the smallest whole numbers.`,
          boxes: peaks.map((m, j) => ({ id: `h${j + 1}`, label: `Height at ${m}:`, answer: plain(h[j]) })),
          rule: { kind: "final", final: ["h1", "h2", "h3"], marks: 1 },
          markScheme: [`B1 ${h.join(" : ")} (all three needed)`],
          explanation: `The chance of each pair is the product of the abundances: ${ma}–${ma}: ${ra} × ${ra} = ${ra * ra}; ${ma}–${mb}: 2 × ${ra} × ${rb} = ${2 * ra * rb} (it can form two ways); ${mb}–${mb}: ${rb} × ${rb} = ${rb * rb}. As the smallest whole numbers: ${h.join(" : ")}.`
        }
      ]
    };
  }
};
