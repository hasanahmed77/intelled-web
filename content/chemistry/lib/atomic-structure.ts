// Atomic structure and isotopes (pattern catalogue: content/chemistry/analysis/patterns/atomic-structure.md).
// Spec 1E (1.14–1.17), both papers. Nuclide symbols are inline LaTeX; counts are number boxes.
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import { calc, s3, errors, explain, fmt, nuclide, pickOne, plain, sig, tex, tickOne, ELEMENT_NAME, ATOMIC_NUMBER, type Pattern, type Point } from "./common";

// ---------------------------------------------------------------------------
// AS1 · Protons, neutrons and electrons
// ---------------------------------------------------------------------------

const ATOMS: Array<[string, number]> = [
  ["Li", 7], ["Be", 9], ["B", 11], ["N", 14], ["O", 16], ["F", 19], ["Na", 23], ["Mg", 24], ["Al", 27], ["P", 31], ["S", 32], ["K", 39], ["Ca", 40],
  ["Fe", 56], ["Cu", 63], ["Zn", 65], ["Br", 79], ["Ag", 107], ["I", 127], ["Ba", 137]
];
const IONS: Array<[string, number, number]> = [
  ["Na", 23, 1], ["K", 39, 1], ["Mg", 24, 2], ["Ca", 40, 2], ["Al", 27, 3], ["F", 19, -1], ["Cl", 35, -1], ["Cl", 37, -1], ["O", 16, -2], ["S", 32, -2],
  ["Li", 7, 1], ["Br", 81, -1], ["N", 14, -3], ["Ba", 138, 2], ["Fe", 56, 3]
];
const chargeText = (q: number) => `${Math.abs(q) === 1 ? "" : Math.abs(q)}${q > 0 ? "+" : "-"}`;
const chargeWords = (q: number) => `${Math.abs(q)}${q > 0 ? "+" : "−"}`;

function countsPart(id: string, label: string, stem: string, p: number, n: number, e: number, what: string): QuestionPart {
  return {
    id,
    label,
    stem,
    boxes: [
      { id: "p", label: "Protons:", answer: plain(p) },
      { id: "n", label: "Neutrons:", answer: plain(n), commonErrors: [{ match: plain(p + n), feedback: "The mass number is protons + neutrons: subtract the atomic number." }].filter(() => p + n !== n) },
      { id: "e", label: "Electrons:", answer: plain(e) }
    ],
    rule: { kind: "each", marks: { p: 1, n: 1, e: 1 } },
    markScheme: [`B1 ${p} protons`, `B1 ${n} neutrons`, `B1 ${e} electrons`],
    explanation: what
  };
}

const PARTICLES = [
  { name: "proton", mass: "1", charge: "+1 (positive)", place: "in the nucleus" },
  { name: "neutron", mass: "1", charge: "0 (no charge)", place: "in the nucleus" },
  { name: "electron", mass: "1/1836", charge: "−1 (negative)", place: "in shells around the nucleus" }
];

type AS1 = { a: number; i: number; q: number; v: number };

export const as1: Pattern<AS1> = {
  pick(rng) {
    return { a: rng.int(0, ATOMS.length - 1), i: rng.int(0, IONS.length - 1), q: rng.int(0, 2), v: rng.int(0, 2) };
  },
  build(p, difficulty): QuestionContent {
    const [sym, A] = ATOMS[p.a];
    const Z = ATOMIC_NUMBER[sym];
    const P = PARTICLES[p.q];
    const atom = countsPart("a", "(a)", `An atom of ${ELEMENT_NAME[sym]} is shown by the symbol \\(${nuclide(A, sym)}\\). Give the number of protons, neutrons and electrons in this atom.`, Z, A - Z, Z, `The atomic number ${Z} is the number of protons; an atom has the same number of electrons. Neutrons = mass number − atomic number = ${A} − ${Z} = ${A - Z}.`);
    const charge = pickOne("b", "(b)", `What is the relative charge of ${P.name === "electron" ? "an" : "a"} ${P.name}?`, P.charge, PARTICLES.filter((x) => x.charge !== P.charge).map((x) => [x.charge, `That is the charge of ${x.name === "electron" ? "an" : "a"} ${x.name}.`] as [string, string]).concat([["+2 (positive)", "Each subatomic particle has a charge of +1, 0 or −1."]]), `Protons +1, neutrons 0, electrons −1.`);
    const place = pickOne("b", "(b)", `Where in an atom ${P.name === "electron" ? "are electrons" : `are ${P.name}s`} found?`, P.place, [P.place === "in the nucleus" ? ["in shells around the nucleus", "Only electrons are in shells; protons and neutrons make up the nucleus."] : ["in the nucleus", "The nucleus holds the protons and neutrons; electrons are in shells around it."], ["spread evenly through the atom", "Almost all the mass is in the tiny nucleus at the centre."], ["between the atoms", "Subatomic particles are inside atoms."]], "Protons and neutrons are in the nucleus; electrons are in shells around it.");
    const mass = pickOne("b", "(b)", "Which particle has the smallest mass?", "electron", [["proton", "A proton has a relative mass of 1."], ["neutron", "A neutron has a relative mass of 1."], ["they all have the same mass", "An electron's mass is about 1/1836 of a proton's."]], "An electron's relative mass is about 1/1836 (almost zero); protons and neutrons are 1 each.");
    if (difficulty === "easy") {
      return { stem: "This question is about the structure of atoms.", parts: [atom, [charge, place, mass][p.v]] };
    }
    const [isym, iA, iq] = IONS[p.i];
    const iZ = ATOMIC_NUMBER[isym];
    const ion = countsPart(
      "b",
      "(b)",
      `The ion \\(${nuclide(iA, isym)}^{${chargeText(iq)}}\\) forms when an atom of ${ELEMENT_NAME[isym]} ${iq > 0 ? "loses" : "gains"} electrons. Give the number of protons, neutrons and electrons in this ion.`,
      iZ,
      iA - iZ,
      iZ - iq,
      `Protons = atomic number = ${iZ}; neutrons = ${iA} − ${iZ} = ${iA - iZ}. The charge ${chargeWords(iq)} means ${Math.abs(iq)} electron${Math.abs(iq) > 1 ? "s" : ""} ${iq > 0 ? "lost" : "gained"}: ${iZ} ${iq > 0 ? "−" : "+"} ${Math.abs(iq)} = ${iZ - iq} electrons.`
    );
    ion.boxes[2].commonErrors = [{ match: plain(iZ + iq), feedback: iq > 0 ? "A positive ion has lost electrons, so it has fewer electrons than protons." : "A negative ion has gained electrons, so it has more electrons than protons." }];
    if (difficulty === "medium") {
      return { stem: "This question is about atoms and ions.", parts: [atom, ion] };
    }
    const rows: Array<[string, string]> = [
      ["The nucleus contains protons and neutrons.", "true"],
      ["Electrons have a relative charge of +1.", "false"],
      ["Most of the mass of an atom is in its nucleus.", "true"],
      ["A neutron has a relative mass of 0.", "false"],
      ["An atom has equal numbers of protons and electrons.", "true"],
      ["The mass number is the number of protons in an atom.", "false"],
      ["Atoms of the same element always have the same number of protons.", "true"],
      ["Most of the volume of an atom is empty space.", "true"]
    ];
    const pickRows = [0, 1, 2, 3, 4, 5, 6, 7].filter((k) => (k + p.v) % 2 === 0 || k === p.q + 4).slice(0, 4).map((k) => rows[k]);
    return {
      stem: "This question is about atoms and ions.",
      parts: [ion, tickOne("c", "(c)", "Tick one box in each row to show whether the statement is true or false.", ["true", "false"], pickRows, 2, "Protons and neutrons (relative mass 1 each) are in the tiny nucleus; electrons (charge −1, almost no mass) are in shells. Atoms are neutral, so protons = electrons.")].map((x, k) => ({ ...x, id: ["a", "b"][k], label: ["(a)", "(b)"][k] }))
    };
  }
};

// ---------------------------------------------------------------------------
// AS2 · Isotopes and relative atomic mass
// ---------------------------------------------------------------------------

const ISOTOPES: Array<{ sym: string; masses: number[]; base: number[] }> = [
  { sym: "Li", masses: [6, 7], base: [7.5, 92.5] },
  { sym: "B", masses: [10, 11], base: [19.9, 80.1] },
  { sym: "Cl", masses: [35, 37], base: [75.8, 24.2] },
  { sym: "Cu", masses: [63, 65], base: [69.2, 30.8] },
  { sym: "Br", masses: [79, 81], base: [50.7, 49.3] },
  { sym: "Ga", masses: [69, 71], base: [60.1, 39.9] },
  { sym: "Rb", masses: [85, 87], base: [72.2, 27.8] },
  { sym: "Ag", masses: [107, 109], base: [51.8, 48.2] },
  { sym: "Mg", masses: [24, 25, 26], base: [79.0, 10.0, 11.0] },
  { sym: "Si", masses: [28, 29, 30], base: [92.2, 4.7, 3.1] },
  { sym: "Ne", masses: [20, 21, 22], base: [90.5, 0.3, 9.2] },
  { sym: "S", masses: [32, 33, 34], base: [95.0, 0.8, 4.2] }
];

export const ISOTOPE_DEF: Point[] = [
  { id: "protons", text: "Atoms with the same number of protons (the same atomic number, the same element)", accept: [["same number of protons|same numbers of protons|same proton number|same atomic number|same element|one element|of an element|the same chemical element|same type of element|equal number of protons|same amount of protons|same protons|same no of protons"]], reject: [["different number of protons|different numbers of protons|different proton number*|different atomic number*|different protons"]] },
  { id: "neutrons", text: "but different numbers of neutrons (different mass numbers)", accept: [["different number of neutrons|different numbers of neutrons|different neutron number*|different mass number*|different amount of neutrons|different neutrons|more neutrons|fewer neutrons|less neutrons|different no of neutrons"]], reject: [["same number of neutrons|same numbers of neutrons|same neutrons|same mass number"]] }
];

const SAME_REACTIONS: Point[] = [
  { id: "electrons", text: "They have the same number of electrons (the same electronic configuration, the same outer electrons)", accept: [["same number of electrons|same electron*|same electronic|same outer|same number of outer|same arrangement of electrons|same configuration|equal number of electrons"]] }
];

type AS2 = { e: number; k: number[]; acc: number; v: number };

export const as2: Pattern<AS2> = {
  pick(rng) {
    return { e: rng.int(0, ISOTOPES.length - 1), k: [rng.int(-30, 30), rng.int(-20, 20)], acc: rng.int(0, 2), v: rng.int(0, 1) };
  },
  accept(p, difficulty) {
    const three = ISOTOPES[p.e].masses.length === 3;
    return difficulty === "hard" ? true : !three;
  },
  build(p, difficulty): QuestionContent {
    const I = ISOTOPES[p.e];
    // Abundances: the real ones nudged a little (the question says "a sample"), to 1 dp, adding to 100.
    const ab = I.base.map((b, j) => (j === 0 ? 0 : Math.max(0.5, Math.round((b + (p.k[j - 1] ?? 0) / 10) * 10) / 10)));
    ab[0] = Math.round((100 - ab.slice(1).reduce((a, b) => a + b, 0)) * 10) / 10;
    const ar = I.masses.reduce((s, m, j) => s + m * ab[j], 0) / 100;
    const accuracy = [
      { words: "Give your answer to one decimal place.", spec: { ...plain(ar), accuracy: { kind: "dp" as const, dp: 1 } }, shown: ar.toFixed(1) },
      { words: "Give your answer to two decimal places.", spec: { ...plain(ar), accuracy: { kind: "dp" as const, dp: 2 } }, shown: ar.toFixed(2) },
      { words: "Give your answer to three significant figures.", spec: plain(ar, 3), shown: s3(ar) }
    ][p.acc];
    const list = I.masses.map((m, j) => `\\(${nuclide(m, I.sym)}\\): ${fmt(ab[j])}%`).join("; ");
    const sum = I.masses.map((m, j) => `(${m} × ${fmt(ab[j])})`).join(" + ");
    const total = Math.round(I.masses.reduce((s, m, j) => s + m * ab[j], 0) * 100) / 100;
    const arPart = calc(
      "b",
      "(b)",
      `A sample of ${ELEMENT_NAME[I.sym]} contains ${I.masses.length === 3 ? "three" : "two"} isotopes. ${list}. Work out the relative atomic mass (\\(A_r\\)) of this ${ELEMENT_NAME[I.sym]}. ${accuracy.words.replace("Give your answer to", "Round it to")}`,
      {
        label: "\\(A_r\\) =",
        answer: accuracy.spec,
        errors: errors(ar, [], [
          [I.masses.reduce((s, m) => s + m, 0) / I.masses.length, "Weight each mass number by its abundance; don't just average the mass numbers."],
          [total, "Divide the total by 100."]
        ]).map((e) => ({ ...e, match: { ...plain(e.match.value), accuracy: { kind: "sf" as const, sf: 3 } } }))
      },
      3,
      [`M1 ${sum}`, `M2 ÷ 100 (= ${fmt(total / 100)})`, `A1 ${accuracy.shown}`],
      `Multiply each mass number by its percentage and add: ${sum} = ${fmt(total)}. Divide by 100: \\(A_r\\) = ${fmt(total / 100)}, which is ${accuracy.shown}.`,
      [
        { id: "w", label: "Total of mass × abundance:", answer: { ...plain(total), accuracy: { kind: "range" as const, min: total - 0.05, max: total + 0.05 } }, marks: 1 },
        { id: "u", label: "\\(A_r\\) before rounding:", answer: { ...plain(total / 100), accuracy: { kind: "range" as const, min: total / 100 - 0.0005, max: total / 100 + 0.0005 } }, marks: 1 }
      ]
    );
    const define = explain("a", "(a)", "Explain what isotopes are, in terms of the particles in their atoms.", ISOTOPE_DEF, 2, "Isotopes are atoms of the same element with the same number of protons but different numbers of neutrons.");
    const why = explain("a", "(a)", `The isotopes of ${ELEMENT_NAME[I.sym]} react in the same way. Give a reason, in terms of subatomic particles.`, SAME_REACTIONS, 1, "Chemical reactions involve electrons. Isotopes of an element have the same number of electrons, so they react in the same way.");
    if (difficulty === "easy") {
      const [m1, m2] = I.masses;
      return {
        stem: `${ELEMENT_NAME[I.sym][0].toUpperCase() + ELEMENT_NAME[I.sym].slice(1)} has isotopes \\(${nuclide(m1, I.sym)}\\) and \\(${nuclide(m2, I.sym)}\\).`,
        parts: [
          define,
          pickOne("b", "(b)", `How many more neutrons does an atom of \\(${nuclide(m2, I.sym)}\\) have than an atom of \\(${nuclide(m1, I.sym)}\\)?`, String(m2 - m1), [[String(m2 - m1 + 1), "Subtract the mass numbers: the protons are the same."], [String(m1 - ATOMIC_NUMBER[I.sym]), "That is the number of neutrons in the lighter atom."], ["0", "The mass numbers differ, so the numbers of neutrons differ."]], `Both have ${ATOMIC_NUMBER[I.sym]} protons, so the difference in mass number, ${m2} − ${m1} = ${m2 - m1}, is the difference in neutrons.`),
          { ...why, id: "c", label: "(c)" }
        ]
      };
    }
    if (difficulty === "medium") return { stem: `This question is about the isotopes of ${ELEMENT_NAME[I.sym]}.`, parts: [[define, why][p.v], arPart] };
    // Hard: three isotopes, or find a missing abundance from Ar.
    if (I.masses.length === 3) return { stem: `This question is about the isotopes of ${ELEMENT_NAME[I.sym]}.`, parts: [why, arPart] };
    const [m1, m2] = I.masses;
    const given = Math.round(ar * 100) / 100;
    const x = ((given - m1) / (m2 - m1)) * 100;
    return {
      stem: `A sample of ${ELEMENT_NAME[I.sym]} contains only \\(${nuclide(m1, I.sym)}\\) and \\(${nuclide(m2, I.sym)}\\). Its relative atomic mass is ${fmt(given)}.`,
      parts: [
        why,
        calc(
          "b",
          "(b)",
          `Calculate the percentage of \\(${nuclide(m2, I.sym)}\\) atoms in the sample. Give your answer to one decimal place.`,
          { label: "Percentage:", answer: { ...plain(x), accuracy: { kind: "dp", dp: 1 } }, errors: errors(x, [], [[100 - x, `That is the percentage of ${m1}${I.sym}.`]]).map((e) => ({ ...e, match: { ...plain(e.match.value), accuracy: { kind: "dp" as const, dp: 1 } } })) },
          3,
          [`M1 mass of 100 atoms = ${fmt(given)} × 100 = ${fmt(given * 100)}`, `M1 ${fmt(given * 100)} − ${m1} × 100 = ${fmt(given * 100 - m1 * 100)}, the extra mass from the ${m2}${I.sym} atoms`, `A1 ${x.toFixed(1)}%`],
          `100 atoms have a total mass of ${fmt(given * 100)}. If they were all ${m1}${I.sym} they would have a mass of ${m1 * 100}, so the extra ${fmt(given * 100 - m1 * 100)} comes from the ${m2}${I.sym} atoms, each ${m2 - m1} heavier: ${fmt(given * 100 - m1 * 100)} ÷ ${m2 - m1} = ${x.toFixed(1)}%.`,
          [
            { id: "w", label: "Mass of 100 atoms:", answer: { ...plain(given * 100), accuracy: { kind: "range", min: given * 100 - 0.5, max: given * 100 + 0.5 } }, marks: 1 },
            { id: "u", label: `Extra mass from the ${m2}${I.sym} atoms:`, answer: { ...plain(given * 100 - m1 * 100), accuracy: { kind: "range", min: given * 100 - m1 * 100 - 0.5, max: given * 100 - m1 * 100 + 0.5 } }, marks: 1 }
          ]
        )
      ]
    };
  }
};

export { tex };
