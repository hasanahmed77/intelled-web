// Covalent and metallic bonding (pattern catalogue: content/ial-chemistry/analysis/patterns/covalent-and-metallic-bonding.md).
// Spec 1G and 1I, Unit 1. Dot-and-cross diagrams wait for drawing (M-9): asked here as bond counts and bond types.
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import type { SelectSpec } from "@/features/marking/types";
import { ELEMENT_NAME, explain, f, pickOne, plain, slug, tickOne, type Pattern, type Point } from "./common";

// ---------------------------------------------------------------------------
// CM1 · Covalent and dative bonds, σ and π
// ---------------------------------------------------------------------------

type Mol = { f: string; name: string; sigma: number; pi: number };
const SMALL: Mol[] = [
  { f: "CH4", name: "methane", sigma: 4, pi: 0 }, { f: "NH3", name: "ammonia", sigma: 3, pi: 0 }, { f: "H2O", name: "water", sigma: 2, pi: 0 },
  { f: "C2H6", name: "ethane", sigma: 7, pi: 0 }, { f: "CH3OH", name: "methanol", sigma: 5, pi: 0 }, { f: "CO2", name: "carbon dioxide", sigma: 2, pi: 2 },
  { f: "HCN", name: "hydrogen cyanide", sigma: 2, pi: 2 }, { f: "N2", name: "nitrogen", sigma: 1, pi: 2 }, { f: "O2", name: "oxygen", sigma: 1, pi: 1 },
  { f: "C2H5Cl", name: "chloroethane", sigma: 7, pi: 0 }
];
const ALKENES: Mol[] = [
  { f: "C2H4", name: "ethene", sigma: 5, pi: 1 }, { f: "CH2CHCH3", name: "propene", sigma: 8, pi: 1 }, { f: "CH3CHCHCH3", name: "but-2-ene", sigma: 11, pi: 1 },
  { f: "C2H2", name: "ethyne", sigma: 3, pi: 2 }, { f: "CH2CHCHCH2", name: "buta-1,3-diene", sigma: 9, pi: 2 }, { f: "HCHO", name: "methanal", sigma: 3, pi: 1 },
  { f: "CH3CHO", name: "ethanal", sigma: 6, pi: 1 }, { f: "CH3COCH3", name: "propanone", sigma: 9, pi: 1 }, { f: "CH3COOH", name: "ethanoic acid", sigma: 7, pi: 1 },
  { f: "CH2CHCl", name: "chloroethene", sigma: 5, pi: 1 }, { f: "CH2CHCH2CH3", name: "but-1-ene", sigma: 11, pi: 1 }, { f: "CH2CHCOOH", name: "propenoic acid", sigma: 8, pi: 2 }
];
const RINGS: Mol[] = [
  { f: "C6H12", name: "cyclohexane", sigma: 18, pi: 0 }, { f: "C6H10", name: "cyclohexene", sigma: 16, pi: 1 }, { f: "C5H10", name: "cyclopentane", sigma: 15, pi: 0 },
  { f: "C5H8", name: "cyclopentene", sigma: 13, pi: 1 }, { f: "C4H8", name: "cyclobutane", sigma: 12, pi: 0 }, { f: "C6H8", name: "cyclohexa-1,3-diene", sigma: 14, pi: 2 }
];
type Compound = { f: string; name: string; types: string[]; why: string };
const COMPOUNDS: Compound[] = [
  { f: "NH4Cl", name: "ammonium chloride", types: ["ionic", "covalent", "dative covalent"], why: "ionic between NH₄⁺ and Cl⁻; within NH₄⁺ three N–H covalent bonds and one dative bond from the lone pair on N to H⁺" },
  { f: "NH4NO3", name: "ammonium nitrate", types: ["ionic", "covalent", "dative covalent"], why: "ionic between NH₄⁺ and NO₃⁻; covalent N–H and N–O bonds; a dative bond in NH₄⁺ (and in the nitrate ion)" },
  { f: "(NH4)2SO4", name: "ammonium sulfate", types: ["ionic", "covalent", "dative covalent"], why: "ionic between NH₄⁺ and SO₄²⁻; covalent N–H and S–O bonds; a dative bond in each NH₄⁺" },
  { f: "NaOH", name: "sodium hydroxide", types: ["ionic", "covalent"], why: "ionic between Na⁺ and OH⁻; one covalent O–H bond in the hydroxide ion; no dative bond" },
  { f: "CaCO3", name: "calcium carbonate", types: ["ionic", "covalent"], why: "ionic between Ca²⁺ and CO₃²⁻; covalent C–O bonds in the carbonate ion" },
  { f: "MgCl2", name: "magnesium chloride", types: ["ionic"], why: "only ionic bonds between Mg²⁺ and Cl⁻ ions" },
  { f: "Al2Cl6", name: "aluminium chloride (as the dimer)", types: ["covalent", "dative covalent"], why: "covalent Al–Cl bonds, and two dative bonds from a lone pair on Cl to the other Al atom; no ions" },
  { f: "K2SO4", name: "potassium sulfate", types: ["ionic", "covalent"], why: "ionic between K⁺ and SO₄²⁻; covalent S–O bonds in the sulfate ion" },
  { f: "H3O+", name: "the oxonium ion (on its own)", types: ["covalent", "dative covalent"], why: "covalent O–H bonds, one of them formed as a dative bond from a lone pair on O to H⁺" },
  { f: "BH3NH3", name: "ammonia borane, formed from BH₃ and NH₃", types: ["covalent", "dative covalent"], why: "covalent B–H and N–H bonds, and a dative bond from the lone pair on N to B" }
];
const TYPES = ["ionic", "covalent", "dative covalent", "metallic"];

function sigmaPi(id: string, label: string, m: Mol, both: boolean): QuestionPart {
  return {
    id,
    label,
    stem: both ? `How many σ bonds and how many π bonds are there in one molecule of ${m.name}, ${f(m.f)}?` : `How many σ bonds are there in one molecule of ${m.name}, ${f(m.f)}?`,
    boxes: both
      ? [
          { id: "s", label: "σ bonds:", answer: plain(m.sigma), commonErrors: [{ match: plain(m.sigma + m.pi), feedback: "A double bond is one σ and one π bond; a triple bond is one σ and two π. Count each multiple bond as one σ." }].filter(() => m.pi > 0) },
          { id: "p", label: "π bonds:", answer: plain(m.pi) }
        ]
      : [{ id: "s", label: "σ bonds:", answer: plain(m.sigma), ...(m.pi > 0 ? { commonErrors: [{ match: plain(m.sigma + m.pi), feedback: "Each multiple bond contains only one σ bond; the rest are π bonds." }] } : {}) }],
    rule: both ? { kind: "each", marks: { s: 1, p: 1 } } : { kind: "all", marks: 1 },
    markScheme: both ? [`B1 ${m.sigma} σ`, `B1 ${m.pi} π`] : [`B1 ${m.sigma}`],
    explanation: `Every single bond is a σ bond; a double bond is one σ and one π; a triple bond is one σ and two π. ${cap(m.name)} has ${m.sigma} σ bond${m.sigma === 1 ? "" : "s"}${both || m.pi ? ` and ${m.pi} π bond${m.pi === 1 ? "" : "s"}` : ""}.`
  };
}
const cap = (t: string) => t[0].toUpperCase() + t.slice(1);

type CM1 = { s: number; a: number; r: number; c: number; v: number };

export const cm1: Pattern<CM1> = {
  pick(rng) {
    return { s: rng.int(0, SMALL.length - 1), a: rng.int(0, ALKENES.length - 1), r: rng.int(0, RINGS.length - 1), c: rng.int(0, COMPOUNDS.length - 1), v: rng.int(0, 1) };
  },
  build(p, difficulty): QuestionContent {
    const overlap = pickOne("b", "(b)", "How is a π bond formed?", "by sideways overlap of p orbitals", [["by end-on overlap of orbitals", "End-on (head-on) overlap gives a σ bond."], ["by transfer of electrons from one atom to another", "That forms ions, not a covalent bond."], ["by one atom providing both electrons", "That is a dative covalent bond, which can be σ."]], "A π bond forms when p orbitals on neighbouring atoms overlap sideways, above and below the line between the nuclei. σ bonds come from end-on overlap.");
    if (difficulty === "easy") return { stem: "This question is about covalent bonds.", parts: [sigmaPi("a", "(a)", SMALL[p.s], false), overlap] };
    if (difficulty === "medium") {
      const m = ALKENES[p.a];
      return { stem: "This question is about σ and π bonds.", parts: [sigmaPi("a", "(a)", m, true), [overlap, pickOne("b", "(b)", "Why is a π bond weaker than a σ bond?", "the sideways overlap of p orbitals is smaller than end-on overlap", [["a π bond contains fewer electrons", "Both σ and π bonds contain two electrons."], ["a π bond is longer than a σ bond", "Bond strength here depends on how much the orbitals overlap."], ["a π bond is between ions", "Both are covalent bonds: shared pairs of electrons."]], "In a π bond the p orbitals overlap sideways, less than the end-on overlap of a σ bond, so the electron density between the nuclei is lower and the bond is weaker.")][p.v]] };
    }
    const C = COMPOUNDS[p.c];
    const select: SelectSpec = { type: "select", options: TYPES.map((t) => ({ id: slug(t), text: t })), answers: C.types.map(slug) };
    const want = C.types.length;
    return {
      stem: "This question is about the types of bonding in compounds.",
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: `Select all the types of bond present in ${C.name}, ${f(C.f)}.`,
          boxes: [{ id: "t", label: "Bond types:", answer: select }],
          rule: want === 1 ? { kind: "all", marks: 1 } : { kind: "regions", box: "t", marks: 2, partial: [{ minCorrect: want - 1, marks: 1 }] },
          markScheme: want === 1 ? [`B1 ${C.types.join(", ")} only`] : [`2 marks for exactly: ${C.types.join(", ")}`, `1 mark for ${want - 1} (each wrong tick cancels a right one)`],
          explanation: `${cap(C.name)}: ${C.why}.`
        },
        sigmaPi("b", "(b)", RINGS[p.r], true)
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// CM2 · Giant covalent structures
// ---------------------------------------------------------------------------

const ROWS: Array<[string, string]> = [
  ["Each carbon atom is covalently bonded to four other carbon atoms.", "diamond"],
  ["Layers of hexagonal rings are held together by London forces.", "graphite"],
  ["It is a single layer of carbon atoms, one atom thick.", "graphene"],
  ["It has no delocalised electrons and does not conduct electricity.", "diamond"],
  ["The layers slide over each other, so it is used as a lubricant.", "graphite"],
  ["It is the hardest of the three forms.", "diamond"],
  ["It is almost transparent and conducts electricity, so it can be used in touch screens.", "graphene"]
];
const HARD: Point[] = [
  { id: "four", text: "Each carbon atom forms covalent bonds to four other carbon atoms", accept: [["four|4", "bond*|bonded|joined|attached|linked"]] },
  { id: "giant", text: "in a giant (three-dimensional) lattice of strong covalent bonds", accept: [["giant|3d|three-dimensional|three dimensional|network|lattice|macromolecul*", "covalent|bond*|strong"]], reject: [["strong intermolecular|strong london|strong van der waals|break* the intermolecular|break* intermolecular|overcome the intermolecular|overcome intermolecular|break* the london|overcome the london|break* london|overcome london|ionic bond*|ionic lattice|lattice of ions|giant ionic"]] },
  { id: "energy", text: "so a lot of energy is needed to break the bonds", accept: [["lot of energy|lots of energy|much energy|large amount* of energy|great deal of energy|high energy|more energy|large energy|huge amount* of energy|lot of heat|lots of heat|much heat|large amount* of heat|difficult|hard to break|hard to overcome", "break|overcome|separate"]], reject: [["strong intermolecular|strong london|strong van der waals|break* the intermolecular|break* intermolecular|overcome the intermolecular|overcome intermolecular|break* the london|overcome the london|break* london|overcome london"]] }
];
export const GRAPHITE: Point[] = [
  { id: "deloc", text: "Each carbon uses three electrons in bonding; the fourth is delocalised", accept: [["delocalised|delocalized|free electron*|mobile electron*|sea of electron*"]] },
  { id: "move", text: "and the delocalised electrons can move along the layers, carrying charge", accept: [["electron*", "move|flow|carry|mobile|travel|free to"]], reject: [["ions move|ions carry|ions flow"]] },
  { id: "slide", text: "The layers are held by weak London forces, so they slide over each other", accept: [["layer*", "slide|slip|move over|rub off|shear"]], reject: [["weak covalent bond*|covalent bonds between the layers|covalent bonds between layers"]] }
];
const SIO2: Point[] = [
  { id: "si", text: "Each silicon atom is covalently bonded to four oxygen atoms (and each oxygen to two silicon atoms)", accept: [["four|4|tetrahedral*", "oxygen*|o atom*|bond*|silicon"]] },
  { id: "giant", text: "in a giant lattice of strong covalent bonds", accept: [["giant|3d|three-dimensional|network|lattice|macromolecul*", "covalent|bond*|strong"]], reject: [["strong intermolecular|strong london|strong van der waals|break* the intermolecular|break* intermolecular|overcome the intermolecular|overcome intermolecular|break* the london|overcome the london|break* london|overcome london|molecules of silicon dioxide|sio2 molecules|ionic bond*|ionic lattice|lattice of ions|giant ionic"]] },
  { id: "energy", text: "so a lot of energy is needed to break the bonds", accept: [["lot of energy|lots of energy|much energy|large amount* of energy|great deal of energy|high energy|more energy|large energy|huge amount* of energy|lot of heat|lots of heat|much heat|large amount* of heat|difficult|hard to break|hard to overcome", "break|overcome|separate"]], reject: [["strong intermolecular|strong london|strong van der waals|break* the intermolecular|break* intermolecular|overcome the intermolecular|overcome intermolecular|break* the london|overcome the london|break* london|overcome london"]] }
];

type CM2 = { rows: number[]; v: number };

export const cm2: Pattern<CM2> = {
  pick(rng) {
    return { rows: rng.shuffle([0, 1, 2, 3, 4, 5, 6]).slice(0, 4), v: rng.int(0, 1) };
  },
  build(p, difficulty): QuestionContent {
    const table = tickOne("a", "(a)", "Tick one box in each row to show which form of carbon the statement describes.", ["diamond", "graphite", "graphene"], p.rows.map((k) => ROWS[k]), 2, "Diamond: every carbon bonded to four others in a 3D lattice, no delocalised electrons. Graphite: layers of hexagonal rings, each carbon bonded to three others, delocalised electrons, layers held by London forces. Graphene: one layer of graphite.");
    if (difficulty === "easy") return { stem: "Diamond, graphite and graphene are forms of carbon.", parts: [table] };
    if (difficulty === "medium") {
      return {
        stem: p.v === 0 ? "Diamond is very hard and has a very high melting temperature." : "Silicon dioxide, \\(\\mathrm{SiO_{2}}\\), has a very high melting temperature.",
        parts: [p.v === 0
          ? explain("a", "(a)", "Explain, in terms of structure and bonding, why diamond has a very high melting temperature.", HARD, 3, "Diamond is a giant covalent lattice: each carbon atom is bonded to four others by strong covalent bonds in three dimensions. Melting means breaking many of these bonds, which needs a lot of energy.")
          : explain("a", "(a)", "Explain, in terms of structure and bonding, why silicon dioxide has a very high melting temperature.", SIO2, 3, "Silicon dioxide is a giant covalent lattice: each Si is bonded to four O atoms and each O to two Si atoms. Melting means breaking many strong covalent bonds, which needs a lot of energy."), table].map((x, k) => ({ ...x, id: ["a", "b"][k], label: ["(a)", "(b)"][k] }))
      };
    }
    return {
      stem: "Graphite is used for electrodes and as a lubricant.",
      parts: [
        explain("a", "(a)", "Explain, in terms of structure and bonding, why graphite conducts electricity and is soft.", GRAPHITE, 3, "Each carbon in graphite bonds to three others in flat layers; its fourth electron is delocalised and can move along the layers, so graphite conducts. Weak London forces between the layers let them slide over each other, so it is soft."),
        pickOne("b", "(b)", "Why does graphene conduct electricity?", "it has delocalised electrons that can move across the layer", [["it contains ions that move", "Graphene is made of carbon atoms joined by covalent bonds; there are no ions."], ["its layers slide over each other", "Graphene is a single layer; sliding layers explain softness, not conduction."], ["each carbon atom forms four covalent bonds", "If each carbon used all four electrons in bonds, none would be free to move."]], "Graphene is a single layer of graphite: each carbon bonds to three others, and the fourth electron of each atom is delocalised across the layer.")
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// CM3 · Electronegativity and polarity
// ---------------------------------------------------------------------------

const EN: Record<string, number> = { H: 2.1, B: 2.0, C: 2.5, N: 3.0, O: 3.5, F: 4.0, Si: 1.8, P: 2.1, S: 2.5, Cl: 3.0, Br: 2.8, I: 2.5 };
const BONDS: Array<[string, string]> = [["C", "H"], ["O", "H"], ["N", "H"], ["H", "F"], ["H", "Cl"], ["H", "Br"], ["C", "Cl"], ["C", "O"], ["C", "F"], ["Si", "Cl"], ["B", "F"], ["P", "Cl"], ["C", "Br"], ["S", "O"], ["N", "O"], ["C", "N"]];
type PMol = { f: string; name: string; polar: boolean; why: string };
const NONPOLAR: PMol[] = [
  { f: "CO2", name: "carbon dioxide", polar: false, why: "linear, so the two C=O dipoles cancel" }, { f: "CCl4", name: "tetrachloromethane", polar: false, why: "tetrahedral, so the four C–Cl dipoles cancel" },
  { f: "BF3", name: "boron trifluoride", polar: false, why: "trigonal planar, so the three B–F dipoles cancel" }, { f: "SiCl4", name: "silicon tetrachloride", polar: false, why: "tetrahedral, so the Si–Cl dipoles cancel" },
  { f: "CF4", name: "tetrafluoromethane", polar: false, why: "tetrahedral, so the C–F dipoles cancel" }, { f: "SF6", name: "sulfur hexafluoride", polar: false, why: "octahedral, so the S–F dipoles cancel" }
];
const POLARM: PMol[] = [
  { f: "H2O", name: "water", polar: true, why: "bent, so the O–H dipoles don't cancel" }, { f: "NH3", name: "ammonia", polar: true, why: "pyramidal, so the N–H dipoles don't cancel" },
  { f: "CHCl3", name: "trichloromethane", polar: true, why: "tetrahedral, but its C–H and C–Cl dipoles are different, so they don't cancel" }, { f: "HCl", name: "hydrogen chloride", polar: true, why: "a diatomic molecule with one polar bond, which nothing cancels" },
  { f: "CH2Cl2", name: "dichloromethane", polar: true, why: "tetrahedral, but its C–H and C–Cl dipoles are different, so they don't cancel" }, { f: "PCl3", name: "phosphorus trichloride", polar: true, why: "pyramidal, so the P–Cl dipoles don't cancel" }
];
const ENLINE = (els: string[]) => `[Pauling electronegativities: ${[...new Set(els)].map((e) => `${e} ${EN[e].toFixed(1)}`).join(", ")}]`;

type CM3 = { b: number[]; n: number[]; q: number; v: number };

export const cm3: Pattern<CM3> = {
  pick(rng) {
    return { b: rng.shuffle([...BONDS.keys()]).slice(0, 4), n: rng.shuffle([...NONPOLAR.keys()]).slice(0, 3), q: rng.int(0, POLARM.length - 1), v: rng.int(0, 1) };
  },
  accept(p, difficulty) {
    if (difficulty !== "easy") return true;
    const d = p.b.map((k) => Math.abs(EN[BONDS[k][0]] - EN[BONDS[k][1]]));
    const sorted = [...d].sort((a, b) => b - a);
    return sorted[0] - sorted[1] >= 0.2 && sorted[3] > 0;
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const bs = p.b.map((k) => BONDS[k]);
      const diff = (b: [string, string]) => Math.abs(EN[b[0]] - EN[b[1]]);
      const best = [...bs].sort((x, y) => diff(y) - diff(x))[0];
      const name = (b: [string, string]) => `${b[0]}–${b[1]}`;
      return {
        stem: `${ENLINE(bs.flat())}`,
        parts: [
          pickOne("a", "(a)", `Which bond is the most polar? ${bs.map(name).join(", ")}`, name(best), bs.filter((b) => b !== best).map((b) => [name(b), `The difference in electronegativity for ${name(b)} is ${diff(b).toFixed(1)}, less than ${diff(best).toFixed(1)}.`] as [string, string]), `Polarity grows with the difference in electronegativity: ${bs.map((b) => `${name(b)} ${diff(b).toFixed(1)}`).join(", ")}. ${name(best)} has the largest.`),
          pickOne("b", "(b)", "What is meant by electronegativity?", "the ability of an atom to attract the bonding pair of electrons in a covalent bond", [["the energy needed to remove an electron from an atom", "That is ionisation energy."], ["the charge on the nucleus of an atom", "That is the nuclear charge; electronegativity is about attracting a bonding pair."], ["the ability of an ion to distort an electron cloud", "That is polarising power."]], "Electronegativity is the ability of an atom to attract the pair of electrons in a covalent bond towards itself.")
        ]
      };
    }
    const np = p.n.map((k) => NONPOLAR[k]);
    const pm = POLARM[p.q];
    if (difficulty === "medium") {
      return {
        stem: "Some molecules contain polar bonds.",
        parts: [
          pickOne("a", "(a)", `Which of these molecules is polar? ${[pm, ...np].map((m) => f(m.f)).join(", ")}`, pm.f, np.map((m) => [m.f, `${cap(m.name)} is ${m.why}.`] as [string, string]), `${cap(pm.name)} is ${pm.why}. The others are symmetrical: their bond dipoles cancel.`),
          pickOne("b", "(b)", `Why is ${np[0].name} non-polar even though its bonds are polar?`, "its shape is symmetrical, so the bond dipoles cancel", [["its bonds have no dipole", "Its bonds are polar: the atoms have different electronegativities."], ["it has lone pairs on the central atom", `${cap(np[0].name)} has no lone pairs on the central atom.`], ["it is an ionic compound", "It is a covalent molecule."]], `${cap(np[0].name)} is ${np[0].why}.`)
        ]
      };
    }
    const m = np[0];
    const centre = m.f.match(/^[A-Z][a-z]?/)![0];
    const outer = m.f.replace(/^[A-Z][a-z]?/, "").match(/[A-Z][a-z]?/)![0];
    return {
      stem: `${cap(m.name)}, ${f(m.f)}, contains polar bonds but is a non-polar molecule. ${ENLINE([centre, outer])}`,
      parts: [
        explain("a", "(a)", `Explain why ${f(m.f)} has polar bonds but is non-polar.`, [
          { id: "en", text: `${outer} is more electronegative than ${centre}, so each bond is polar (a dipole)`, accept: [["electronegativ*|attract* the electrons|attracts electrons more|pulls electrons|bond dipole*|polar bond*|bonds are polar|bond is polar|each bond has a dipole|bonds have dipoles|bonds have a dipole|dipole in each bond|dipoles in the bonds|delta|δ|partial charge*|unequal sharing|unevenly shared"]], reject: [[`${ELEMENT_NAME[centre].toLowerCase()} attracts the electrons more|${ELEMENT_NAME[centre].toLowerCase()} attracts electrons more|${ELEMENT_NAME[centre].toLowerCase()} attracts the bonding electrons more|${ELEMENT_NAME[centre].toLowerCase()} is more electronegative|${ELEMENT_NAME[centre].toLowerCase()} pulls the electrons|${ELEMENT_NAME[centre].toLowerCase()} pulls electrons|${ELEMENT_NAME[outer].toLowerCase()} is less electronegative|${ELEMENT_NAME[centre].toLowerCase()} has a higher electronegativity|${ELEMENT_NAME[centre].toLowerCase()} has the higher electronegativity`]] },
          { id: "shape", text: "The molecule is symmetrical", accept: [["symmetr*|linear|tetrahedral|trigonal planar|octahedral|regular shape"]] },
          { id: "cancel", text: "so the bond dipoles cancel out", accept: [["cancel*|balance*|no overall dipole|no net dipole|net dipole is zero|add up to zero|equal and opposite|counteract"]] }
        ], 3, `${outer} (${EN[outer].toFixed(1)}) attracts the bonding pair more than ${centre} (${EN[centre].toFixed(1)}), so each bond is polar. The molecule is ${m.why}: there is no overall dipole.`),
        pickOne("b", "(b)", `${cap(pm.name)}, ${f(pm.f)}, is polar. Why?`, "its bond dipoles don't cancel out", [["it has no polar bonds", "It does have polar bonds."], ["its bond dipoles cancel", "If they cancelled, the molecule would be non-polar."], ["it contains ions", "It is a covalent molecule."]], `${cap(pm.name)} is ${pm.why}.`)
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// CM4 · Metallic bonding
// ---------------------------------------------------------------------------

export const METAL: Point[] = [
  { id: "ions", text: "A lattice of positive ions (cations)", accept: [["positive ion*|cation*|positively charged ion*|metal ion*"]], reject: [["lattice of negative|lattice of anion*|sea of negative|negative ions in a sea|anions in a sea|negative metal ion*|metal* form* negative|metal* contain* negative|metal* contain* anion*|metal* ha* negative ion*|metal* ha* anion*"]] },
  { id: "deloc", text: "in a sea of delocalised electrons", accept: [["delocalised|delocalized|sea of electron*"]] },
  { id: "attract", text: "held together by electrostatic attraction between the positive ions and the delocalised electrons", accept: [["attract*|electrostatic|force*", "electron*"]], reject: [["positive electron*|negative ion* attract*|negative ions are attract*|negative ions and|anions attract*|attraction* between oppositely charged ions|attraction* between the oppositely charged ions|attraction* between positive and negative ions|attraction* between the positive and negative ions|attraction* between ions|attraction* between the ions|attraction* between cations and anions|attract* the negative ions|attract* negative ions|attract* the anions|attract* anions|positive ions and negative ions attract|positive and negative ions attract"]] }
];
const CONDUCTS: Point[] = [{ id: "move", text: "The delocalised electrons can move through the structure (carrying charge)", accept: [["delocalised|delocalized|free|mobile|sea of", "electron*", "move|flow|carry|mobile|free|travel"]], reject: [["ions move|ions carry|ions flow|ions are free"]] }];
const PAIRS_M: Array<{ hi: string; lo: string; hiIon: string; loIon: string; why: "charge" | "size" }> = [
  { hi: "magnesium", lo: "sodium", hiIon: "Mg 2+", loIon: "Na+", why: "charge" }, { hi: "aluminium", lo: "magnesium", hiIon: "Al 3+", loIon: "Mg 2+", why: "charge" },
  { hi: "calcium", lo: "potassium", hiIon: "Ca 2+", loIon: "K+", why: "charge" }, { hi: "lithium", lo: "sodium", hiIon: "Li+", loIon: "Na+", why: "size" },
  { hi: "sodium", lo: "potassium", hiIon: "Na+", loIon: "K+", why: "size" }, { hi: "magnesium", lo: "calcium", hiIon: "Mg 2+", loIon: "Ca 2+", why: "size" },
  { hi: "beryllium", lo: "magnesium", hiIon: "Be 2+", loIon: "Mg 2+", why: "size" }, { hi: "aluminium", lo: "sodium", hiIon: "Al 3+", loIon: "Na+", why: "charge" }
];

type CM4 = { m: number; v: number; w: number };
const WIRES = ["sodium", "magnesium", "aluminium", "copper", "iron", "zinc", "silver", "calcium", "potassium", "lithium"];

export const cm4: Pattern<CM4> = {
  pick(rng) {
    return { m: rng.int(0, PAIRS_M.length - 1), v: rng.int(0, 2), w: rng.int(0, WIRES.length - 1) };
  },
  build(p, difficulty): QuestionContent {
    const M = PAIRS_M[p.m];
    const describe = explain("a", "(a)", "Describe the bonding in a metal.", METAL, 3, "A metal is a giant lattice of positive ions in a sea of delocalised electrons; the bonding is the electrostatic attraction between the positive ions and the delocalised electrons.");
    const malleable = pickOne("b", "(b)", "Why are metals malleable?", "layers of positive ions can slide, and the delocalised electrons still hold them together", [["the covalent bonds in metals are weak", "Metals have metallic bonding, not covalent bonds."], ["the ions repel each other when the layers move", "That is why ionic solids are brittle."], ["metals have weak intermolecular forces", "Metals are giant lattices, not molecules."]], "The bonding is not directional: when layers of cations slide, the delocalised electrons move with them and keep attracting the ions in their new positions.");
    if (difficulty === "easy") return { stem: `This question is about the bonding in ${M.lo}.`, parts: [describe, [malleable, pickOne("b", "(b)", `What particles make up the lattice in solid ${M.lo}?`, `positive ${M.lo} ions and delocalised electrons`, [[`${M.lo} atoms sharing pairs of electrons`, "Sharing pairs of electrons is covalent bonding."], [`positive and negative ${M.lo} ions`, "Metals form only positive ions; the negative charge is the delocalised electrons."], [`${M.lo} molecules`, "A metal is a giant lattice, not molecules."]], `Solid ${M.lo} is a lattice of ${f(M.loIon)} ions in a sea of delocalised electrons.`), malleable][p.v]] };
    if (difficulty === "medium") {
      const w = WIRES[p.w];
      const high = pickOne("b", "(b)", `Why does ${w} have a high melting temperature?`, "the attraction between its positive ions and delocalised electrons is strong", [["its covalent bonds are strong", "Metals have metallic bonding, not covalent bonds."], ["its intermolecular forces are strong", "A metal is a giant lattice; there are no molecules."], ["its oppositely charged ions attract each other", "A metal has only positive ions; the attraction is to the delocalised electrons."]], `Melting ${w} means overcoming the strong electrostatic attraction between its cations and the delocalised electrons throughout the giant lattice.`);
      return {
        stem: `${cap(w)} is a good conductor of electricity.`,
        parts: [explain("a", "(a)", `Explain why ${w} conducts electricity when solid.`, CONDUCTS, 1, `${cap(w)} has delocalised electrons that can move through the lattice of positive ions, carrying the charge.`), [{ ...describe, id: "b", label: "(b)" }, malleable, high][p.v]]
      };
    }
    const nE = (ion: string) => Number(/(\d)\+/.exec(ion)?.[1] ?? 1);
    // The lower-melting metal named as the one with the smaller, more charged ions or the stronger bonding.
    const LOW = [`${M.lo} ions are smaller|${M.lo} ion is smaller|${M.lo} is smaller|${M.lo} atoms are smaller`, ...["larger", "higher", "greater", "bigger"].flatMap((w) => [`${M.lo} ions have a ${w} charge|${M.lo} ion has a ${w} charge|${M.lo} has a ${w} charge`]), `${M.lo} ions have more charge|${M.lo} has more delocalised|${M.lo} gives more delocalised|${M.lo} atoms give more|${M.lo} has a higher charge density|${M.lo} ions have a higher charge density`, `stronger in ${M.lo}|${M.lo} has stronger|${M.lo} has the stronger|attraction in ${M.lo} is stronger|bonding in ${M.lo} is stronger|${M.lo} has a stronger`].join("|");
    return {
      stem: `${cap(M.hi)} has a higher melting temperature than ${M.lo}.`,
      parts: [
        explain("a", "(a)", `Explain why ${M.hi} has a higher melting temperature than ${M.lo}.`, [
          M.why === "charge"
            ? { id: "ion", text: `${cap(M.hi)} ions have a larger charge (${f(M.hiIon)}) and are smaller, and each atom gives more delocalised electrons`, accept: [["larger charge|higher charge|greater charge|more charge|2+|3+|bigger charge|more delocalised electrons|more electrons delocalised|more electrons per atom|three delocalised|two delocalised|3 delocalised|2 delocalised|charge density"]], reject: [[LOW]] }
            : { id: "ion", text: `${cap(M.hi)} ions are smaller (with the same charge)`, accept: [["smaller|small ion*|smaller ion*|smaller radius|smaller atom*|fewer shells|less shells|closer|higher charge density|greater charge density"]], reject: [[`${M.hi} ions are larger|${M.hi} ions are bigger|${M.hi} is larger|${M.hi} is bigger`], [LOW]] },
          { id: "attract", text: "so the attraction between the positive ions and the delocalised electrons is stronger and needs more energy to overcome", accept: [["attract*|electrostatic|bond*|force*", "strong*|more energy|greater|harder"]] , reject: [["intermolecular|covalent bond*|london"], [LOW]] }
        ], 2, M.why === "charge" ? `${f(M.hiIon)} has a larger charge than ${f(M.loIon)} and is smaller, and ${M.hi} gives ${nE(M.hiIon)} delocalised electrons per atom against ${nE(M.loIon)}. The metallic bonding is stronger, so more energy is needed to melt it.` : `${f(M.hiIon)} is smaller than ${f(M.loIon)} (same charge), so the delocalised electrons are closer to the ions' nuclei and attracted more strongly. More energy is needed to melt it.`),
        [explain("b", "(b)", `Explain why ${M.hi} conducts electricity.`, CONDUCTS, 1, `${cap(M.hi)} has delocalised electrons that can move through the structure.`), malleable, pickOne("b", "(b)", `Which change would make the metallic bonding in a metal stronger?`, "smaller cations with a larger charge", [["larger cations with a smaller charge", "Larger, less charged ions attract the delocalised electrons less."], ["fewer delocalised electrons per atom", "Fewer delocalised electrons means weaker attraction."], ["weaker intermolecular forces", "Metals have no intermolecular forces: they are giant lattices."]], "Metallic bonding is stronger when the cations are smaller and more highly charged, and there are more delocalised electrons per atom.")][p.v]
      ]
    };
  }
};
