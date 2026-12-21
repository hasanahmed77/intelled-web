// Atoms, isotopes and nuclear radiation (pattern catalogue:
// content/physics/analysis/patterns/atoms-and-radiation.md). Both papers (spec 7A, 7B).
// Nuclide symbols are inline LaTeX; mass and atomic numbers are number boxes.
// Not asked: cloud-chamber track pictures and deflection diagrams (C-6); their
// properties are asked in words.
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import type { MatchSpec, SelectSpec, TickTableSpec } from "@/features/marking/types";
import { choice, fmt, plain, qty, sig, written, type Pattern, type Point } from "./common";
import { nuclide } from "./fission-and-fusion";

const SYMBOL: Record<number, string> = {
  12: "Mg", 80: "Hg", 81: "Tl", 83: "Bi",
  6: "C", 7: "N", 15: "P", 16: "S", 19: "K", 20: "Ca", 27: "Co", 28: "Ni", 38: "Sr", 39: "Y", 53: "I", 54: "Xe", 55: "Cs", 56: "Ba",
  82: "Pb", 84: "Po", 86: "Rn", 88: "Ra", 90: "Th", 91: "Pa", 92: "U", 93: "Np", 94: "Pu", 95: "Am", 1: "H", 2: "He", 3: "Li", 8: "O", 11: "Na", 17: "Cl", 26: "Fe", 29: "Cu", 79: "Au"
};
const NAME: Record<string, string> = {
  Mg: "magnesium", Hg: "mercury", Tl: "thallium", Bi: "bismuth",
  C: "carbon", N: "nitrogen", P: "phosphorus", S: "sulfur", K: "potassium", Ca: "calcium", Co: "cobalt", Ni: "nickel", Sr: "strontium", Y: "yttrium", I: "iodine", Xe: "xenon", Cs: "caesium", Ba: "barium",
  Pb: "lead", Po: "polonium", Rn: "radon", Ra: "radium", Th: "thorium", Pa: "protactinium", U: "uranium", Np: "neptunium", Pu: "plutonium", Am: "americium", H: "hydrogen", He: "helium", Li: "lithium", O: "oxygen", Na: "sodium", Cl: "chlorine", Fe: "iron", Cu: "copper", Au: "gold"
};
const nuc = (A: number, Z: number) => nuclide(A, Z, SYMBOL[Z]);
const slugify = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
/** \(a \times 10^{n}\) to 2 significant figures, as LaTeX content. */
function stdForm(x: number): string {
  const n = Math.floor(Math.log10(Math.abs(x)));
  return `${fmt(sig(x / 10 ** n, 2))} \\times 10^{${n}}`;
}

// ---------------------------------------------------------------------------
// AR1 · Atomic structure and isotopes
// ---------------------------------------------------------------------------

const ATOMS: Array<[number, number]> = [
  [7, 3], [12, 6], [14, 6], [14, 7], [16, 8], [23, 11], [35, 17], [37, 17], [56, 26], [63, 29], [60, 27], [90, 38], [131, 53], [137, 55], [197, 79], [226, 88], [235, 92], [238, 92], [239, 94], [241, 95]
];

const ISOTOPE_DEF: Point[] = [
  { id: "protons", text: "Same number of protons (same atomic number, same element)", accept: [["same number of protons|same numbers of protons|same proton number|same atomic number|same element|equal number of protons|same amount of protons|same protons|same no of protons"]] },
  { id: "neutrons", text: "Different numbers of neutrons (different mass numbers)", accept: [["different number of neutrons|different numbers of neutrons|different neutron number*|different mass number*|different amount of neutrons|different neutrons|more neutrons|fewer neutrons|less neutrons|different nucleon number*|different no of neutrons"]] }
];

type AR1 = { a: number; ion: number };

export const ar1: Pattern<AR1> = {
  pick(rng) {
    return { a: rng.int(0, ATOMS.length - 1), ion: rng.pick([1, 2, 3, -1, -2]) };
  },
  build(p, difficulty): QuestionContent {
    const [A, Z] = ATOMS[p.a];
    const sym = SYMBOL[Z];
    if (difficulty === "easy") {
      return {
        stem: `An atom of ${NAME[sym]} is shown by the symbol \\(${nuc(A, Z)}\\).`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "Give the number of protons, neutrons and electrons in the atom.",
            boxes: [
              { id: "p", label: "Protons:", answer: plain(Z) },
              { id: "n", label: "Neutrons:", answer: plain(A - Z), commonErrors: [{ match: plain(A), feedback: `${A} is the mass number: protons + neutrons. Neutrons = ${A} − ${Z}.` }] },
              { id: "e", label: "Electrons:", answer: plain(Z) }
            ],
            rule: { kind: "each", marks: { p: 1, n: 1, e: 1 } },
            markScheme: [`B1 ${Z} protons (atomic number)`, `B1 ${A} − ${Z} = ${A - Z} neutrons`, `B1 ${Z} electrons (a neutral atom has as many electrons as protons)`],
            explanation: `The bottom number (${Z}) is the atomic number: protons. The top number (${A}) is the mass number: protons + neutrons, so ${A - Z} neutrons. A neutral atom has ${Z} electrons.`
          }
        ]
      };
    }
    // medium: isotopes, and electrons in an ion
    const iso: [number, number] = [A + (A > 40 ? 2 : 1), Z];
    const sameA: [number, number] = [A, Z + 1];
    const other: [number, number] = [A + 1, Z + 1];
    const charge = p.ion > 0 ? `+${p.ion}` : `−${-p.ion}`;
    const electrons = Z - p.ion;
    return {
      stem: `An atom of ${NAME[sym]} is shown by the symbol \\(${nuc(A, Z)}\\).`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: "Define the term isotopes.",
          boxes: [{ id: "x", label: "Answer:", answer: written(ISOTOPE_DEF, "Isotopes are atoms with the same number of protons and different numbers of neutrons.") }],
          rule: { kind: "points", box: "x", marks: 2 },
          markScheme: ISOTOPE_DEF.map((pt) => `B1 ${pt.text}`),
          explanation: "Isotopes are forms of the same element: the same number of protons but different numbers of neutrons, so different mass numbers."
        },
        {
          id: "b",
          label: "(b)",
          stem: `Which of these is an isotope of \\(${nuc(A, Z)}\\)?`,
          boxes: [
            {
              id: "c",
              label: "Nucleus:",
              answer: choice(`x-${iso[0]}-${iso[1]}`, [
                { id: `x-${iso[0]}-${iso[1]}`, text: `\\(${nuclide(iso[0], iso[1], "X")}\\)` },
                { id: `x-${sameA[0]}-${sameA[1]}`, text: `\\(${nuclide(sameA[0], sameA[1], "X")}\\)`, feedback: "Same mass number but a different number of protons: a different element." },
                { id: `x-${other[0]}-${other[1]}`, text: `\\(${nuclide(other[0], other[1], "X")}\\)`, feedback: "A different number of protons: a different element." }
              ])
            }
          ],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 \\(${nuclide(iso[0], iso[1], "X")}\\)`],
          explanation: `An isotope has the same atomic number (${Z}) and a different mass number.`
        },
        {
          id: "c",
          label: "(c)",
          stem: `The atom forms an ion with a charge of ${charge}. How many electrons does the ion have?`,
          boxes: [{ id: "e", label: "Electrons:", answer: plain(electrons), commonErrors: [{ match: plain(Z + p.ion), feedback: p.ion > 0 ? "A positive ion has lost electrons." : "A negative ion has gained electrons." }] }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 ${electrons}`],
          explanation: `The atom has ${Z} electrons. A ${charge} ion has ${p.ion > 0 ? `lost ${p.ion}` : `gained ${-p.ion}`}: ${electrons} electrons.`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// AR2 · Alpha, beta, gamma and neutrons
// ---------------------------------------------------------------------------

const IDENTITIES = [
  { id: "alpha", text: "alpha", is: "a helium nucleus (2 protons and 2 neutrons)" },
  { id: "beta", text: "beta", is: "a high-speed electron from the nucleus" },
  { id: "gamma", text: "gamma", is: "an electromagnetic wave" },
  { id: "neutron", text: "neutron radiation", is: "an uncharged particle from the nucleus" }
];

const ALPHA_DESC: Point[] = [
  { id: "two-two", text: "Two protons and two neutrons", accept: [["2|two", "proton*"], ["2|two", "neutron*"]] },
  { id: "helium", text: "A helium nucleus", accept: [["helium"]] },
  { id: "charge", text: "Positive charge (+2) and a large mass (relative mass 4)", accept: [["positive|+2|2+|charge", "charge*|positive"], ["mass|heavy|massive"]] }
];

const BETA_CHANGE: Point[] = [
  { id: "neutron", text: "A neutron in the nucleus changes into a proton", accept: [["neutron in the nucleus changes into|neutron in the nucleus turns into|neutron in the nucleus becomes|neutron in the nucleus decays into|neutron changes into|neutron turns into|neutron becomes|neutron decays into|neutron converts into|neutron splits into|neutron changes to|neutron turns to|neutron is converted|neutron is changed|neutron to a proton|neutron to proton|neutron → proton|neutron into a proton|neutron into proton", "proton"]] },
  { id: "electron", text: "and an electron (the beta particle) is emitted", accept: [["electron|beta", "emit*|given out|released|leaves|ejected|forms|made|produced|and"]] },
  { id: "numbers", text: "So the atomic number goes up by 1 and the mass number stays the same", accept: [["atomic number|proton number", "increas*|up|rise*|plus|one more|+1|by 1|by one"], ["mass number|nucleon number", "same|unchanged|doesnt change|does not change"]] }
];

type AR2 = { k: number };

export const ar2: Pattern<AR2> = {
  pick(rng) {
    return { k: rng.int(0, 99) };
  },
  build(p, difficulty): QuestionContent {
    const match: MatchSpec = {
      type: "match",
      left: IDENTITIES.map((r) => ({ id: r.id, text: r.text })),
      right: IDENTITIES.map((r) => ({ id: slugify(r.is), text: r.is })),
      answer: Object.fromEntries(IDENTITIES.map((r) => [r.id, slugify(r.is)]))
    };
    const matchPart: QuestionPart = {
      id: "a",
      label: "(a)",
      stem: "Draw one line from each type of radiation to what it is.",
      boxes: [{ id: "m", label: "Match:", answer: match }],
      rule: { kind: "regions", box: "m", marks: 3, partial: [{ minCorrect: 2, marks: 2 }, { minCorrect: 1, marks: 1 }] },
      markScheme: ["3 marks for all four links", "2 marks for two or three links", "1 mark for one link", ...IDENTITIES.map((r) => `${r.text}: ${r.is}`)],
      explanation: IDENTITIES.map((r) => `${r.text[0].toUpperCase()}${r.text.slice(1)} is ${r.is}.`).join(" ")
    };
    if (difficulty === "easy") {
      const charge = [
        { q: "Which radiation has no charge and no mass?", a: "gamma" },
        { q: "Which radiation has a charge of +2?", a: "alpha" },
        { q: "Which radiation has a charge of −1?", a: "beta" },
        { q: "Which radiation is the same as a helium nucleus?", a: "alpha" }
      ][p.k % 4];
      return {
        stem: "Unstable nuclei emit radiation.",
        parts: [
          matchPart,
          {
            id: "b",
            label: "(b)",
            stem: charge.q,
            boxes: [{ id: "c", label: "Radiation:", answer: choice(charge.a, IDENTITIES.slice(0, 3).map((r) => ({ id: r.id, text: r.text }))) }],
            rule: { kind: "all", marks: 1 },
            markScheme: [`B1 ${charge.a}`],
            explanation: "Alpha: charge +2, mass 4. Beta: charge −1, very small mass. Gamma: no charge and no mass."
          }
        ]
      };
    }
    const alpha = p.k % 2 === 0;
    return {
      stem: "Unstable nuclei emit radiation.",
      parts: [
        matchPart,
        alpha
          ? {
              id: "b",
              label: "(b)",
              stem: "Describe an alpha particle.",
              boxes: [{ id: "x", label: "Answer:", answer: written(ALPHA_DESC, "An alpha particle is two protons and two neutrons. It is a helium nucleus. It has a positive charge of +2 and a large mass.") }],
              rule: { kind: "points", box: "x", marks: 2 },
              markScheme: ["Any two from:", ...ALPHA_DESC.map((pt) => `B1 ${pt.text}`)],
              explanation: "An alpha particle is a helium nucleus: two protons and two neutrons, charge +2 and relative mass 4."
            }
          : {
              id: "b",
              label: "(b)",
              stem: "Describe what happens in a nucleus when it emits a beta particle.",
              boxes: [{ id: "x", label: "Answer:", answer: written(BETA_CHANGE, "A neutron in the nucleus changes into a proton, and an electron is emitted. The atomic number goes up by 1 and the mass number stays the same.") }],
              rule: { kind: "points", box: "x", marks: 2 },
              markScheme: ["Any two from:", ...BETA_CHANGE.map((pt) => `B1 ${pt.text}`)],
              explanation: "In beta decay a neutron becomes a proton and a fast electron is emitted from the nucleus, so the atomic number rises by 1 and the mass number is unchanged."
            }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// AR3 · Nuclear equations
// ---------------------------------------------------------------------------

const ALPHA_DECAYS: Array<[number, number]> = [
  [238, 92], [234, 92], [230, 90], [226, 88], [222, 86], [218, 84], [210, 84], [241, 95], [239, 94], [232, 90], [224, 88], [220, 86], [214, 84], [212, 83], [235, 92]
];
const BETA_DECAYS: Array<[number, number]> = [
  [14, 6], [90, 38], [131, 53], [60, 27], [137, 55], [32, 15], [234, 90], [40, 19], [24, 11], [59, 26], [198, 79], [210, 83], [210, 82], [214, 82]
];
const ALPHA = nuclide(4, 2, "He");
const BETA = nuclide(0, -1, "e");

type AR3 = { i: number; alphas: number; betas: number; parent: boolean };

export const ar3: Pattern<AR3> = {
  pick(rng, difficulty) {
    return { i: rng.int(0, difficulty === "medium" ? BETA_DECAYS.length - 1 : ALPHA_DECAYS.length - 1), alphas: rng.int(1, 3), betas: rng.int(1, 3), parent: rng.bool() };
  },
  build(p, difficulty): QuestionContent {
    const boxes = (A: number, Z: number, label: string, wrongA?: number, wrongZ?: number) => [
      { id: "a", label: `${label} mass number:`, answer: plain(A), ...(wrongA !== undefined ? { commonErrors: [{ match: plain(wrongA), feedback: "Check the mass numbers add up on both sides." }] } : {}) },
      { id: "z", label: `${label} atomic number:`, answer: plain(Z), ...(wrongZ !== undefined ? { commonErrors: [{ match: plain(wrongZ), feedback: "Check the atomic numbers add up on both sides." }] } : {}) }
    ];
    if (difficulty === "easy") {
      const [A, Z] = ALPHA_DECAYS[p.i];
      if (p.parent) {
        return {
          stem: `A nucleus X decays by emitting an alpha particle and becomes ${NAME[SYMBOL[Z - 2]]}-${A - 4}:\n\\(${nuclide("A", "Z", "X")} \\rightarrow ${nuc(A - 4, Z - 2)} + ${ALPHA}\\)`,
          parts: [
            {
              id: "a",
              label: "",
              stem: "Work out the mass number A and the atomic number Z of the nucleus that decayed.",
              boxes: boxes(A, Z, "", A - 8, Z - 4).map((b) => ({ ...b, label: b.id === "a" ? "A:" : "Z:" })),
              rule: { kind: "each", marks: { a: 1, z: 1 } },
              markScheme: [`B1 A = ${A - 4} + 4 = ${A}`, `B1 Z = ${Z - 2} + 2 = ${Z}`],
              explanation: `The numbers balance: mass ${A - 4} + 4 = ${A}, atomic ${Z - 2} + 2 = ${Z}, so the nucleus was \\(${nuc(A, Z)}\\) (${NAME[SYMBOL[Z]]}).`
            }
          ]
        };
      }
      return {
        stem: `${NAME[SYMBOL[Z]][0].toUpperCase()}${NAME[SYMBOL[Z]].slice(1)}-${A} decays by emitting an alpha particle:\n\\(${nuc(A, Z)} \\rightarrow ${nuclide("A", "Z", SYMBOL[Z - 2])} + ${ALPHA}\\)`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "Work out the mass number A and the atomic number Z of the new nucleus.",
            boxes: boxes(A - 4, Z - 2, "", A - 2, Z - 4).map((b) => ({ ...b, label: b.id === "a" ? "A:" : "Z:" })),
            rule: { kind: "each", marks: { a: 1, z: 1 } },
            markScheme: [`B1 A = ${A} − 4 = ${A - 4}`, `B1 Z = ${Z} − 2 = ${Z - 2}`],
            explanation: `An alpha particle takes away 4 from the mass number and 2 from the atomic number: \\(${nuc(A - 4, Z - 2)}\\).`
          }
        ]
      };
    }
    if (difficulty === "medium") {
      const [A, Z] = BETA_DECAYS[p.i];
      const pb = p.parent;
      return {
        stem: pb
          ? `A nucleus X decays by emitting a beta particle and becomes ${NAME[SYMBOL[Z + 1]]}-${A}:\n\\(${nuclide("A", "Z", "X")} \\rightarrow ${nuc(A, Z + 1)} + ${nuclide("B", "C", "e")}\\)`
          : `${NAME[SYMBOL[Z]][0].toUpperCase()}${NAME[SYMBOL[Z]].slice(1)}-${A} decays by emitting a beta particle:\n\\(${nuc(A, Z)} \\rightarrow ${nuclide("A", "Z", SYMBOL[Z + 1])} + ${nuclide("B", "C", "e")}\\)`,
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: "Give the mass number B and the charge (atomic) number C of the beta particle.",
            boxes: [
              { id: "b", label: "B:", answer: plain(0), commonErrors: [{ match: plain(-1), feedback: "A beta particle is an electron: its mass number is 0." }] },
              { id: "c", label: "C:", answer: plain(-1), commonErrors: [{ match: plain(1), feedback: "An electron has a charge of −1." }] }
            ],
            rule: { kind: "each", marks: { b: 1, c: 1 } },
            markScheme: ["B1 B = 0", "B1 C = −1"],
            explanation: `A beta particle is an electron: \\(${BETA}\\).`
          },
          {
            id: "b",
            label: "(b)",
            stem: pb ? "Work out the mass number A and the atomic number Z of the nucleus that decayed." : "Work out the mass number A and the atomic number Z of the new nucleus.",
            boxes: (pb ? boxes(A, Z, "", A + 1, Z + 2) : boxes(A, Z + 1, "", A - 1, Z - 1)).map((b) => ({ ...b, label: b.id === "a" ? "A:" : "Z:" })),
            rule: { kind: "each", marks: { a: 1, z: 1 } },
            markScheme: pb ? [`B1 A = ${A}`, `B1 Z = ${Z + 1} − 1 = ${Z}`] : [`B1 A = ${A}`, `B1 Z = ${Z} + 1 = ${Z + 1}`],
            explanation: `The mass number is unchanged and the atomic number goes up by 1 (a neutron became a proton): \\(${nuc(A, Z + 1)}\\).`
          }
        ]
      };
    }
    // hard: a chain of alpha and beta decays
    const [A, Z] = ALPHA_DECAYS[p.i];
    const fA = A - 4 * p.alphas;
    const fZ = Z - 2 * p.alphas + p.betas;
    const n = (k: number, w: string) => `${k} ${w}${k === 1 ? "" : "s"}`;
    return {
      stem: `A nucleus of \\(${nuc(A, Z)}\\) decays by emitting ${n(p.alphas, "alpha particle")} and ${n(p.betas, "beta particle")}, one after another.`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: "Calculate the mass number and the atomic number of the nucleus at the end.",
          boxes: [
            { id: "a", label: "Mass number:", answer: plain(fA), commonErrors: fA !== A - 4 * p.alphas - p.betas ? [{ match: plain(A - 4 * p.alphas - p.betas), feedback: "Beta decay doesn't change the mass number." }] : [] },
            { id: "z", label: "Atomic number:", answer: plain(fZ), commonErrors: [{ match: plain(Z - 2 * p.alphas - p.betas), feedback: "Beta decay increases the atomic number by 1." }] }
          ],
          rule: { kind: "each", marks: { a: 1, z: 2 } },
          markScheme: [`B1 mass number ${A} − 4 × ${p.alphas} = ${fA}`, `B2 atomic number ${Z} − 2 × ${p.alphas} + ${p.betas} = ${fZ}`],
          explanation: `Each alpha: A − 4, Z − 2. Each beta: A unchanged, Z + 1. A = ${A} − ${4 * p.alphas} = ${fA}; Z = ${Z} − ${2 * p.alphas} + ${p.betas} = ${fZ}.`
        },
        {
          id: "b",
          label: "(b)",
          stem: "How many neutrons are in the final nucleus?",
          boxes: [{ id: "n", label: "Neutrons:", answer: plain(fA - fZ), commonErrors: [{ match: plain(fA), feedback: "Neutrons = mass number − atomic number." }] }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 ${fA} − ${fZ} = ${fA - fZ}`],
          explanation: `Neutrons = mass number − atomic number = ${fA} − ${fZ} = ${fA - fZ}.`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// AR4 · Properties: ionising, penetrating, range
// ---------------------------------------------------------------------------

const PROPERTIES = [
  { text: "stopped by a sheet of paper", ticks: ["alpha"] },
  { text: "stopped by a few mm of aluminium but not by paper", ticks: ["beta"] },
  { text: "only reduced by thick lead or concrete", ticks: ["gamma"] },
  { text: "the most strongly ionising", ticks: ["alpha"] },
  { text: "the least strongly ionising", ticks: ["gamma"] },
  { text: "has a range in air of only a few centimetres", ticks: ["alpha"] },
  { text: "not deflected by a magnetic field", ticks: ["gamma"] },
  { text: "has a negative charge", ticks: ["beta"] },
  { text: "travels at the speed of light", ticks: ["gamma"] },
  { text: "has a range in air of about a metre", ticks: ["beta"] }
];

const IONISE_RANGE: Point[] = [
  { id: "ionising", text: "Alpha is strongly ionising: it knocks electrons off many atoms (molecules) as it passes", accept: [["ionis*|ioniz*|knock* electrons|removes electrons|collid*", "strong*|most|lot*|many|highly|very"]] },
  { id: "energy", text: "so it loses its energy quickly", accept: [["energy|kinetic", "lose*|loses|lost|quickly|transfer*|gives up|runs out|used up"]] },
  { id: "range", text: "so it has a short range (it is stopped by paper or a few cm of air)", accept: [["short|few cm|few centimetres|paper|stopped|cannot travel far|doesnt travel far|does not travel far|absorbed"]] }
];

type AR4 = { rows: number[]; m: number; v: number };

export const ar4: Pattern<AR4> = {
  pick(rng) {
    const rows = rng.shuffle(PROPERTIES.map((_, i) => i)).slice(0, 4);
    return { rows, m: 0, v: rng.int(10, 25) };
  },
  build(p, difficulty): QuestionContent {
    const table: TickTableSpec = {
      type: "tick-table",
      mode: "one",
      columns: [
        { id: "alpha", text: "alpha" },
        { id: "beta", text: "beta" },
        { id: "gamma", text: "gamma" }
      ],
      rows: p.rows.map((i, k) => ({ id: `s${k + 1}`, text: PROPERTIES[i].text, ticks: PROPERTIES[i].ticks }))
    };
    const tick: QuestionPart = {
      id: "a",
      label: "(a)",
      stem: "Tick one box in each row to show which radiation the statement describes.",
      boxes: [{ id: "t", label: "Properties:", answer: table }],
      rule: { kind: "regions", box: "t", marks: 4, partial: [{ minCorrect: 3, marks: 3 }, { minCorrect: 2, marks: 2 }, { minCorrect: 1, marks: 1 }] },
      markScheme: p.rows.map((i) => `B1 ${PROPERTIES[i].text}: ${PROPERTIES[i].ticks[0]}`),
      explanation: "Alpha: most ionising, a few cm in air, stopped by paper. Beta: negative, stopped by a few mm of aluminium. Gamma: least ionising, uncharged (not deflected), only reduced by thick lead."
    };
    if (difficulty === "medium") return { stem: "Alpha, beta and gamma radiation have different properties.", parts: [tick] };
    const mAlpha = 6.6e-27;
    const v = p.v * 1e6;
    const ke = 0.5 * mAlpha * v * v;
    return {
      stem: "Alpha, beta and gamma radiation have different properties. An alpha particle has a mass of \\(6.6 \\times 10^{-27}\\) kg.",
      parts: [
        tick,
        {
          id: "b",
          label: "(b)",
          stem: "Explain why alpha particles have a short range in air.",
          boxes: [{ id: "x", label: "Answer:", answer: written(IONISE_RANGE, "Alpha is strongly ionising, so it knocks electrons off many molecules as it passes. So it loses its energy quickly. So it has a short range of a few cm.") }],
          rule: { kind: "points", box: "x", marks: 2 },
          markScheme: ["Any two from:", ...IONISE_RANGE.map((pt) => `B1 ${pt.text}`)],
          explanation: "Each ionisation takes some of the alpha particle's energy. Alpha ionises so strongly that it runs out of energy within a few centimetres of air."
        },
        {
          id: "c",
          label: "(c)",
          stem: `An alpha particle leaves a source at \\(${fmt(p.v / 10)} \\times 10^{7}\\) m/s. Calculate its kinetic energy.`,
          boxes: [{ id: "k", label: "Kinetic energy:", answer: qty(ke, ["J"], { sf: 2 }), commonErrors: [{ match: qty(mAlpha * v * v, ["J"], { sf: 2, pot: false }), feedback: "KE = ½mv²: don't forget the half." }] }],
          rule: { kind: "final", final: "k", marks: 2 },
          markScheme: [`M1 for \\(\\frac{1}{2} \\times 6.6 \\times 10^{-27} \\times (${fmt(p.v / 10)} \\times 10^{7})^2\\)`, `A1 for \\(${stdForm(ke)}\\) J`],
          explanation: `\\(\\text{KE} = \\frac{1}{2}mv^2 = \\frac{1}{2} \\times 6.6 \\times 10^{-27} \\times (${fmt(p.v / 10)} \\times 10^{7})^2 = ${stdForm(ke)}\\) J.`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// AR5 · Detecting radiation safely
// ---------------------------------------------------------------------------

const DETECTORS = [
  { text: "Geiger–Müller tube", yes: true },
  { text: "photographic film", yes: true },
  { text: "cloud chamber", yes: true },
  { text: "voltmeter", yes: false },
  { text: "thermometer", yes: false },
  { text: "light-dependent resistor", yes: false },
  { text: "microphone", yes: false },
  { text: "newton meter", yes: false }
];

const PRECAUTIONS: Point[] = [
  { id: "tongs", text: "Handle the source with tongs (keep it at arm's length)", accept: [["tongs|forceps|arm's length|arms length|distance|far away|further away|away from"]] },
  { id: "time", text: "Keep the exposure time short", accept: [["time|short*|quickly|brief|minim*", "time|exposure|exposed|use|out"]] },
  { id: "point", text: "Point the source away from people", accept: [["point*|face*|direct*", "away"]] },
  { id: "store", text: "Store it in a lead-lined box after use", accept: [["lead", "box|container|lined|store*|keep*"]] },
  { id: "wash", text: "Don't eat; wash hands afterwards (avoid contamination)", accept: [["wash*|eat*|drink*|gloves|contaminat*"]] }
];

const DISAGREE: Point[] = [
  { id: "repeat", text: "Repeat the experiment (or have other scientists repeat it) to check the data", accept: [["repeat*|again|check*|other scientists|reproduc*|replicat*|peer review*"]] },
  { id: "change", text: "If the new data are confirmed, change (modify) the theory", accept: [["change*|modif*|update*|improv*|new theory|adapt*|revis*|replace*", "theory|model|idea"]] }
];

type AR5 = { picks: number[] };

export const ar5: Pattern<AR5> = {
  pick(rng) {
    const yes = rng.shuffle([0, 1, 2]).slice(0, rng.int(2, 3));
    const no = rng.shuffle([3, 4, 5, 6, 7]).slice(0, 5 - yes.length);
    return { picks: [...yes, ...no].sort((a, b) => a - b) };
  },
  build(p, difficulty): QuestionContent {
    const opts = p.picks.map((i) => DETECTORS[i]);
    const want = opts.filter((o) => o.yes);
    const id = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const select: SelectSpec = { type: "select", options: opts.map((o) => ({ id: id(o.text), text: o.text })), answers: want.map((o) => id(o.text)) };
    const precautions: QuestionPart = {
      id: "b",
      label: "(b)",
      stem: "Describe two precautions a teacher should take when using a radioactive source in a classroom.",
      boxes: [{ id: "x", label: "Answer:", answer: written(PRECAUTIONS, PRECAUTIONS.map((pt) => pt.text).join(". ") + ".") }],
      rule: { kind: "points", box: "x", marks: 2 },
      markScheme: ["Any two from:", ...PRECAUTIONS.map((pt) => `B1 ${pt.text}`)],
      explanation: "Keep the dose low: more distance, less time, shielding, and avoid getting radioactive material on or in the body."
    };
    const parts: QuestionPart[] = [
      {
        id: "a",
        label: "(a)",
        stem: "Tick every device that can detect ionising radiation.",
        boxes: [{ id: "s", label: "Detectors:", answer: select }],
        rule: { kind: "regions", box: "s", marks: 2, partial: [{ minCorrect: Math.max(1, want.length - 1), marks: 1 }] },
        markScheme: [`2 marks for exactly: ${want.map((o) => o.text).join(", ")}`, `1 mark for ${Math.max(1, want.length - 1)} right (each wrong tick cancels a right one)`],
        explanation: "Ionising radiation is detected by a Geiger–Müller tube, photographic film (it darkens) and a cloud chamber (it leaves tracks)."
      },
      precautions
    ];
    if (difficulty === "medium") {
      parts.push(
        {
          id: "c",
          label: "(c)",
          stem: "A worker's film badge is wrapped in light-proof paper. Explain why.",
          boxes: [
            {
              id: "y",
              label: "Answer:",
              answer: written(
                [{ id: "light", text: "Light would also darken (expose) the film, so only ionising radiation should reach it", accept: [["light", "darken*|expose*|affect*|fog*|blacken*|ruin*|reacts|react"]] }],
                "Light would also darken the film, so the paper lets only ionising radiation reach it."
              )
            }
          ],
          rule: { kind: "points", box: "y", marks: 1 },
          markScheme: ["B1 light would also darken / expose the film"],
          explanation: "Photographic film darkens in light as well as in ionising radiation. Wrapping keeps the light out, so the darkening measures only the radiation dose."
        },
        {
          id: "d",
          label: "(d)",
          stem: "A scientist's new measurements don't agree with an accepted theory about radioactive decay. Describe what scientists should do.",
          boxes: [{ id: "z", label: "Answer:", answer: written(DISAGREE, "Repeat the experiment and have other scientists check the data. If the new data are confirmed, change the theory.") }],
          rule: { kind: "points", box: "z", marks: 2 },
          markScheme: DISAGREE.map((pt) => `B1 ${pt.text}`),
          explanation: "Results are checked by repeating them and by other scientists. A theory is changed only when reliable new evidence disagrees with it."
        }
      );
    }
    return { stem: "Ionising radiation can't be seen, so it is detected with instruments.", parts };
  }
};
