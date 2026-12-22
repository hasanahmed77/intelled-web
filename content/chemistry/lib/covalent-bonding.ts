// Covalent bonding (pattern catalogue: content/chemistry/analysis/patterns/covalent-bonding.md). Spec 1L, both papers.
// Dot-and-cross diagrams need drawing; until then they are asked as counts of shared and non-bonding pairs.
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import { explain, matchUp, pickOne, plain, tex, tickOne, type Pattern, type Point } from "./common";

/** [name, formula, shared pairs (covalent bonds counted by pairs), non-bonding pairs in the whole molecule, note]. */
const MOLECULES: Array<[string, string, number, number, string]> = [
  ["hydrogen", "H2", 1, 0, "one single bond"],
  ["chlorine", "Cl2", 1, 6, "one single bond; each Cl has three non-bonding pairs"],
  ["water", "H2O", 2, 2, "two O–H bonds; O has two non-bonding pairs"],
  ["ammonia", "NH3", 3, 1, "three N–H bonds; N has one non-bonding pair"],
  ["methane", "CH4", 4, 0, "four C–H bonds"],
  ["hydrogen chloride", "HCl", 1, 3, "one H–Cl bond; Cl has three non-bonding pairs"],
  ["oxygen", "O2", 2, 4, "a double bond; each O has two non-bonding pairs"],
  ["nitrogen", "N2", 3, 2, "a triple bond; each N has one non-bonding pair"],
  ["carbon dioxide", "CO2", 4, 4, "two C=O double bonds; each O has two non-bonding pairs"],
  ["ethene", "C2H4", 6, 0, "a C=C double bond and four C–H bonds"]
];

export const LOW_BP: Point[] = [
  { id: "weak", text: "The forces between the molecules (intermolecular forces) are weak", accept: [["weak|little|small", "intermolecular|between molecules|between the molecules|forces of attraction between"], ["weak", "intermolecular|between molecules|between the molecules", "not|no|little|easily"]], reject: [["not weak|arent weak|are not weak|isnt weak|is not weak|weak covalent|covalent bonds are weak|covalent bonds break|break the covalent|breaking covalent|bonds between atoms are weak|strong intermolecular|intermolecular forces are strong"]] },
  { id: "energy", text: "so little (heat) energy is needed to overcome them", accept: [["little energy|not much energy|less energy|small amount of energy|low energy|easily overcome|easy to overcome|little heat|not much heat|small amount of heat"]], reject: [["lot of energy|lots of energy|much energy is needed|break the covalent|breaking the covalent|breaking covalent|covalent bonds break|covalent bonds are broken|covalent bonds must be broken|covalent bonds need to be broken"]] }
];
export const TREND: Point[] = [
  { id: "bigger", text: "The larger molecules have stronger intermolecular forces (more attraction between molecules)", accept: [["larger|bigger|longer|more atoms|more electrons|heavier|higher mr|higher relative", "stronger|more|greater", "intermolecular|forces|attraction"]], reject: [["stronger covalent|more covalent bonds to break|covalent bonds break|weaker intermolecular"]] },
  { id: "energy", text: "so more (heat) energy is needed to overcome them", accept: [["more energy|more heat|greater energy|lot of energy|lots of energy|higher temperature"]], reject: [["break the covalent|breaking the covalent|breaking covalent|covalent bonds break|covalent bonds are broken|covalent bonds must be broken|covalent bonds need to be broken"]] }
];

type CB1 = { m: number; m2: number; v: number };

export const cb1: Pattern<CB1> = {
  pick(rng) {
    return { m: rng.int(0, MOLECULES.length - 1), m2: rng.int(0, MOLECULES.length - 1), v: rng.int(0, 1) };
  },
  accept(p) {
    return p.m !== p.m2;
  },
  build(p, difficulty): QuestionContent {
    const [name, f, shared, lone, note] = MOLECULES[p.m];
    const def = pickOne("a", "(a)", "What is a covalent bond?", "a shared pair of electrons between two atoms", [["the attraction between oppositely charged ions", "That is ionic bonding."], ["a transfer of electrons from one atom to another", "Transferring electrons makes ions (ionic bonding)."], ["the attraction between positive ions and delocalised electrons", "That is metallic bonding."]], "A covalent bond is a pair of electrons shared between two atoms, held by the attraction of both nuclei.");
    const sharedPart: QuestionPart = {
      id: "b",
      label: "(b)",
      stem: `How many pairs of electrons are shared in a molecule of ${name}, \\(${tex(f)}\\)?`,
      boxes: [{ id: "v", label: "Shared pairs:", answer: plain(shared), commonErrors: shared !== shared * 2 ? [{ match: plain(shared * 2), feedback: "That is the number of shared electrons; each shared pair is two electrons." }] : [] }],
      rule: { kind: "all", marks: 1 },
      markScheme: [`B1 ${shared}`],
      explanation: `${name[0].toUpperCase()}${name.slice(1)} has ${note}: ${shared} shared pair${shared > 1 ? "s" : ""} (${shared * 2} shared electrons).`
    };
    if (difficulty === "easy") return { stem: "This question is about covalent bonding.", parts: [def, sharedPart] };
    const [name2, f2, shared2, lone2, note2] = MOLECULES[p.m2];
    const lonePart: QuestionPart = {
      id: "c",
      label: "(c)",
      stem: `A dot-and-cross diagram of ${name2}, \\(${tex(f2)}\\), shows the outer electrons only. How many shared pairs and how many non-bonding (lone) pairs of electrons does it show in the whole molecule?`,
      boxes: [
        { id: "s", label: "Shared pairs:", answer: plain(shared2) },
        { id: "l", label: "Non-bonding pairs:", answer: plain(lone2) }
      ],
      rule: { kind: "each", marks: { s: 1, l: 1 } },
      markScheme: [`B1 ${shared2} shared pairs`, `B1 ${lone2} non-bonding pairs`],
      explanation: `${name2[0].toUpperCase()}${name2.slice(1)}: ${note2}. Each atom then has a full outer shell (2 for hydrogen, 8 for the others).`
    };
    if (difficulty === "medium") return { stem: "This question is about covalent bonding.", parts: [def, sharedPart, lonePart] };
    return {
      stem: `Simple molecular substances such as ${name} have low melting and boiling points.`,
      parts: [
        { ...lonePart, id: "a", label: "(a)" },
        explain("b", "(b)", `Explain why ${name} has a low boiling point.`, LOW_BP, 2, `${name[0].toUpperCase()}${name.slice(1)} is made of small molecules with weak forces of attraction between them, so little energy is needed to overcome these forces; the covalent bonds inside the molecules don't break.`)
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// CB2 · Simple molecular substances: properties and trends
// ---------------------------------------------------------------------------

const ALKANES: Array<[string, number]> = [["methane", -162], ["ethane", -89], ["propane", -42], ["butane", -1], ["pentane", 36], ["hexane", 69]];
const SIMPLE_FACTS: Array<[string, string]> = [
  ["has a low boiling point", "true"], ["conducts electricity when liquid", "false"], ["is made of molecules", "true"],
  ["has strong forces between its molecules", "false"], ["has strong covalent bonds inside each molecule", "true"], ["is a giant lattice of ions", "false"]
];

type CB2 = { start: number; rows: number[]; sub: number };

export const cb2: Pattern<CB2> = {
  pick(rng) {
    return { start: rng.int(0, 3), rows: rng.shuffle([0, 1, 2, 3, 4, 5]).slice(0, 4), sub: rng.int(0, 4) };
  },
  accept(p) {
    return new Set(p.rows.map((k) => SIMPLE_FACTS[k][1])).size === 2;
  },
  build(p, difficulty): QuestionContent {
    const subs = ["methane", "water", "carbon dioxide", "chlorine", "ammonia"];
    const sub = subs[p.sub];
    const facts = tickOne("a", "(a)", `Tick one box in each row to show whether the statement about ${sub} is true or false.`, ["true", "false"], p.rows.map((k) => SIMPLE_FACTS[k]), 2, "Simple molecular substances are made of molecules with strong covalent bonds inside them but weak forces between them, so they have low melting and boiling points and don't conduct.");
    if (difficulty === "easy") return { stem: `${sub[0].toUpperCase()}${sub.slice(1)} is a simple molecular substance.`, parts: [facts] };
    if (difficulty === "medium") {
      return {
        stem: `${sub[0].toUpperCase()}${sub.slice(1)} is a simple molecular substance.`,
        parts: [facts, explain("b", "(b)", `Explain why ${sub} has a low boiling point.`, LOW_BP, 2, "The molecules are held together only by weak intermolecular forces, so little energy is needed to overcome them; the covalent bonds inside the molecules don't break.")]
      };
    }
    const rows = ALKANES.slice(p.start, p.start + 3);
    return {
      stem: `The boiling points of three alkanes are:\n${rows.map(([n, b]) => `${n}: ${b < 0 ? `−${-b}` : b} °C`).join("\n")}`,
      parts: [
        pickOne("a", "(a)", `Which happens to the bonds when ${rows[2][0]} boils?`, "the forces between the molecules are overcome; the covalent bonds stay", [["the covalent bonds between the carbon atoms break", "Boiling separates the molecules; the molecules themselves stay whole."], ["the ionic bonds break", "Alkanes are covalent molecules; they have no ions."], ["the molecules split into atoms", "The molecules stay whole when the substance boils."]], "Boiling a simple molecular substance overcomes only the weak forces between the molecules."),
        explain("b", "(b)", "Explain why the boiling point increases from one alkane to the next.", TREND, 2, "The molecules get larger, so the intermolecular forces between them get stronger, and more energy is needed to overcome them.")
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// CB3 · Giant covalent structures: diamond, graphite, C60
// ---------------------------------------------------------------------------

export const DIAMOND: Point[] = [
  { id: "four", text: "Each carbon atom is covalently bonded to four other carbon atoms", accept: [["four|4", "carbon*|atoms|bond*|other"]], reject: [["three other|3 other|bonded to three|bonded to 3"]] },
  { id: "giant", text: "in a giant (covalent) structure of strong covalent bonds", accept: [["giant|lattice|network|macromolecul*|many|lots of", "covalent|bond*|structure|atoms"], ["strong", "covalent|bond*"]], reject: [["diamond has intermolecular|it has intermolecular|has weak intermolecular|has strong intermolecular|strong intermolecular|intermolecular forces are strong|it has weak|has weak bonds|made of ions|has ions|ionic bond*|ionic lattice|is ionic|is a simple molecul*|made of molecules|made of small molecules"]] },
  { id: "energy", text: "so a lot of energy is needed to break the bonds", accept: [["lot of energy|lots of energy|much energy|large amount of energy|high temperature|great deal of energy|a lot of heat|lots of heat|more energy"]], reject: [["overcome its intermolecular|overcome the intermolecular forces in diamond|strong intermolecular|intermolecular forces are strong|between its molecules|needs little energy|needs only a little energy|only needs a little energy|requires little energy|it needs less energy|not much energy is needed"]] }
];
export const GRAPHITE: Point[] = [
  { id: "three", text: "Each carbon atom is bonded to three others, so one electron per atom is delocalised", accept: [["three|3", "bond*|carbon*|other"], ["delocalised|delocalized|free|spare|mobile|moving", "electron*"]], reject: [["has free ions|graphite has ions|its ions|ions move|ions are free|ions carry|each carbon is bonded to four|bonded to four in graphite|graphite is bonded to four"]] },
  { id: "conduct", text: "The delocalised electrons can move through the structure and carry the current", accept: [["electron*", "move|moving|flow|carry|conduct*|travel*|mobile|free"]], reject: [["ions move|ions carry|ions flow|has free ions|graphite has ions|its electrons cannot move|its electrons cant move|graphite has no free electrons|graphite has no delocalised"]] },
  { id: "layers", text: "The layers are held together only by weak forces, so they can slide over each other (soft, slippery)", accept: [["layers", "slide|slip|move over|rub off|weak|sheets"], ["weak", "forces|attraction|between the layers|between layers"]], reject: [["covalent bonds between the layers|covalent bonds between layers|strong forces between the layers|strong forces between layers|layers are held by covalent|bonds between layers are strong"]] }
];

const USES: Array<[string, string]> = [
  ["diamond", "cutting tools, because it is very hard"],
  ["graphite", "electrodes, because it conducts electricity"],
  ["C60 fullerene", "a molecule that can carry drugs into the body"]
];

type CB3 = { which: number; v: number; rows: number[] };
const CARBON_FACTS: Array<[string, string]> = [
  ["conducts electricity", "graphite"], ["is very hard", "diamond"], ["each carbon atom is bonded to four others", "diamond"],
  ["has delocalised electrons", "graphite"], ["is made of layers that slide", "graphite"], ["is used in cutting tools", "diamond"], ["is used as a lubricant", "graphite"]
];

export const cb3: Pattern<CB3> = {
  pick(rng) {
    return { which: rng.int(0, 1), v: rng.int(0, 2), rows: rng.shuffle([0, 1, 2, 3, 4, 5, 6]).slice(0, 4) };
  },
  accept(p) {
    return new Set(p.rows.map((k) => CARBON_FACTS[k][1])).size === 2;
  },
  build(p, difficulty): QuestionContent {
    const match = matchUp("a", "(a)", "Draw a line from each form of carbon to a use or property.", USES, 2, "Diamond's rigid giant structure makes it very hard; graphite's delocalised electrons let it conduct; C60 is a hollow molecule.", ["lubricating oil, because it is a liquid"]);
    const structure = pickOne(
      "b",
      "(b)",
      p.v === 0 ? "How many other carbon atoms is each carbon atom bonded to in graphite?" : p.v === 1 ? "How many other carbon atoms is each carbon atom bonded to in diamond?" : "Why does C60 have a much lower melting point than diamond?",
      p.v === 0 ? "three" : p.v === 1 ? "four" : "C60 is made of molecules with weak forces between them",
      p.v === 2
        ? [["C60 has weaker covalent bonds", "The covalent bonds in C60 are strong; melting overcomes the weak forces between the molecules."], ["C60 contains fewer electrons", "The difference is between a molecular and a giant structure."], ["C60 is ionic", "C60 is a covalent molecule."]]
        : [[p.v === 0 ? "four" : "three", p.v === 0 ? "Four is diamond; graphite's carbons have three bonds, leaving one electron delocalised." : "Three is graphite; in diamond every carbon has four bonds."], ["two", "Carbon makes more bonds than that in both structures."], ["six", "Carbon has only four outer electrons."]],
      p.v === 2 ? "C60 is a simple molecule: melting overcomes only the weak intermolecular forces, while diamond's covalent bonds must break." : p.v === 0 ? "In graphite each carbon is bonded to three others in a layer of hexagons; the fourth electron is delocalised." : "In diamond each carbon is bonded to four others in a rigid giant structure."
    );
    if (difficulty === "easy") return { stem: "Diamond, graphite and C60 fullerene are forms of carbon.", parts: [match, structure] };
    const diamond = explain("b", "(b)", "Explain why diamond has a very high melting point.", DIAMOND, 3, "Each carbon atom is covalently bonded to four others in a giant structure of strong covalent bonds, so a lot of energy is needed to break them.");
    const graphite = explain("b", "(b)", "Explain why graphite conducts electricity and is soft enough to use in pencils.", GRAPHITE, 3, "Each carbon is bonded to three others, so one electron per atom is delocalised and can move through the structure to carry a current; the layers are held together by weak forces, so they slide over each other.");
    if (difficulty === "medium") return { stem: "Diamond and graphite are giant covalent structures of carbon.", parts: [structure, p.which === 0 ? diamond : graphite].map((x, i) => ({ ...x, id: "ab"[i], label: `(${"ab"[i]})` })) };
    const tick = tickOne("a", "(a)", "Tick one box in each row to show whether the statement is true of diamond or of graphite.", ["diamond", "graphite"], p.rows.map((k) => CARBON_FACTS[k]), 2, "Diamond: each carbon bonded to four others, rigid and very hard. Graphite: each carbon bonded to three others in layers, with delocalised electrons, so it conducts and its layers slide.");
    return { stem: "Diamond and graphite are giant covalent structures of carbon.", parts: [tick, p.which === 0 ? diamond : graphite] };
  }
};
