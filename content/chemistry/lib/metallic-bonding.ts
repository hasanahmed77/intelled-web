// Metallic bonding (pattern catalogue: content/chemistry/analysis/patterns/metallic-bonding.md). Spec 1M (C), Paper 2 only.
// Drawing a metal lattice needs a diagram; its features are asked in words.
import type { QuestionContent } from "@/features/content/template";
import { explain, pickOne, tickOne, type Pattern, type Point } from "./common";

export const BONDING: Point[] = [
  { id: "ions", text: "A lattice of positive (metal) ions", accept: [["positive|positively charged|cation*|\\+", "ion*|nucle*|centre*|cation*"], ["cation*"]], reject: [["lattice of negative ions|negative metal ions|metal ions are negative|metal ions are negatively|positive electrons|positive atoms|positive and negative ions"]] },
  { id: "electrons", text: "in a sea of delocalised electrons", accept: [["delocalised|delocalized|sea of|free|mobile|moving", "electron*"]], reject: [["shared electrons|shared pairs|sharing electrons|delocalised protons|free protons|electrons are fixed|electrons cannot move"]] },
  { id: "attraction", text: "held together by strong electrostatic attraction between the positive ions and the delocalised electrons", accept: [["attract*|electrostatic|force*|held|hold*", "ion*|electron*|positive|negative|between"]], reject: [["shared electrons|shared pair*|sharing electrons|electrons are shared|ions repel the electrons|electrons repel|attraction between ions and ions|attraction between the ions|between positive and negative ions|positive and negative ions attract|attraction between oppositely charged ions|strong intermolecular|intermolecular forces hold|held by intermolecular|covalent bonds between|covalent bonds hold|held by covalent"]] }
];
export const METAL_CONDUCT: Point[] = [
  { id: "delocalised", text: "Metals have delocalised electrons", accept: [["delocalised|delocalized|sea of|free|mobile|outer", "electron*"]], reject: [["metal ions move|metal ions are free|positive ions move|the ions carry|ions carry the|ions are free to move|free ions carry|no free electrons|electrons are fixed"]] },
  { id: "move", text: "The delocalised electrons can move through the structure (carrying charge or thermal energy)", accept: [["electron*|they", "move|moving|flow|carry|travel*|pass|drift|transfer*"]], reject: [["metal ions move|positive ions move|the ions carry|ions carry the|ions flow through|its electrons cannot move|electrons cannot move through|electrons cant move through"]] }
];
export const MALLEABLE: Point[] = [
  { id: "layers", text: "The positive ions are arranged in layers", accept: [["layer*|rows|sheets|planes", "ion*|atom*|metal|positive|arranged|regular"], ["layer*|rows|sheets|planes", "ion*|atom*|metal|positive", "not|no|without"]], reject: [["layers cannot|layers cant|no layers"]] },
  { id: "slide", text: "which can slide over each other when a force is applied", accept: [["slide|slip|move over|roll over|shift|move past", "layer*|ions|each other|rows|over"], ["slide|slip|move over|roll over|shift|move past", "layer*|ions|rows", "not|no|without"]], reject: [["layers cannot slide|layers cant slide|electrons slide|electrons slip"]] },
  { id: "bonding", text: "The attraction between the ions and the delocalised electrons still holds the layers together, so the metal changes shape instead of breaking", accept: [["bond*|attraction|held|hold*|electrons", "not broken|isnt broken|still|remain*|stay*|keep*|doesnt break|does not break|not lost|maintain*"]], reject: [["bonds break|bonds are broken|bonding breaks|bonds snap"]] }
];

const METALS = ["copper", "iron", "aluminium", "magnesium", "sodium", "zinc", "silver", "gold", "nickel", "lead", "tin", "calcium"];
const FACTS: Array<[string, string]> = [
  ["contains positive ions", "true"], ["contains negative ions", "false"], ["has delocalised electrons", "true"], ["is held together by shared pairs of electrons", "false"],
  ["conducts electricity when solid", "true"], ["is malleable (can be hammered into shape)", "true"], ["is made of small molecules", "false"]
];

type MB1 = { m: number; rows: number[]; v: number };

export const mb1: Pattern<MB1> = {
  pick(rng) {
    return { m: rng.int(0, METALS.length - 1), rows: rng.shuffle([0, 1, 2, 3, 4, 5, 6]).slice(0, 4), v: rng.int(0, 1) };
  },
  accept(p) {
    return new Set(p.rows.map((k) => FACTS[k][1])).size === 2;
  },
  build(p, difficulty): QuestionContent {
    const metal = METALS[p.m];
    const facts = tickOne("a", "(a)", `Tick one box in each row to show whether the statement about solid ${metal} is true or false.`, ["true", "false"], p.rows.map((k) => FACTS[k]), 2, "A metal is a lattice of positive ions in a sea of delocalised electrons; the electrons let it conduct and the layers of ions can slide, so it is malleable.");
    const describe = explain("b", "(b)", "Describe the structure and bonding in a metal.", BONDING, 3, "A metal is a giant lattice of positive ions surrounded by a sea of delocalised electrons, held together by the strong electrostatic attraction between the positive ions and the delocalised electrons.");
    if (difficulty === "easy") {
      return {
        stem: `${metal[0].toUpperCase()}${metal.slice(1)} is a metal.`,
        parts: [facts, pickOne("b", "(b)", "Which particles carry the electric current through a metal wire?", "delocalised electrons", [["positive ions", "The positive ions stay in the lattice; the delocalised electrons move."], ["negative ions", "A metal has no negative ions."], ["protons", "Protons stay in the nuclei."]], "The delocalised electrons are free to move through the lattice, so they carry the current.")]
      };
    }
    if (difficulty === "medium") {
      return {
        stem: `${metal[0].toUpperCase()}${metal.slice(1)} is used in electrical wiring and cooking pans.`,
        parts: [describe, explain("c", "(c)", `Explain why ${metal} is a good conductor of ${p.v === 0 ? "electricity" : "heat"}.`, METAL_CONDUCT, 2, `Metals have delocalised electrons, which can move through the structure and carry ${p.v === 0 ? "the charge" : "thermal energy"}.`)].map((x, i) => ({ ...x, id: "ab"[i], label: `(${"ab"[i]})` }))
      };
    }
    return {
      stem: `${metal[0].toUpperCase()}${metal.slice(1)} can be hammered into thin sheets.`,
      parts: [
        { ...describe, id: "a", label: "(a)" },
        explain("b", "(b)", `Explain why ${metal} is malleable.`, MALLEABLE, p.v === 0 ? 2 : 3, "The positive ions are in layers that can slide over each other when a force is applied; the delocalised electrons still hold the ions together, so the metal changes shape instead of breaking.")
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// MB2 · Which structure? Metallic, ionic, simple molecular or giant covalent from data (C)
// ---------------------------------------------------------------------------

const TYPES = ["giant metallic", "giant ionic", "simple molecular", "giant covalent"] as const;
const COND: Record<(typeof TYPES)[number], [string, string]> = {
  "giant metallic": ["yes", "yes"],
  "giant ionic": ["no", "yes"],
  "simple molecular": ["no", "no"],
  "giant covalent": ["no", "no"]
};

type MB2 = { order: number[]; mps: number[]; m: number };

export const mb2: Pattern<MB2> = {
  pick(rng) {
    return { order: rng.shuffle([0, 1, 2, 3]), mps: [rng.int(60, 150) * 10, rng.int(60, 200) * 10, rng.int(-250, 120), rng.int(250, 360) * 10], m: rng.int(0, METALS.length - 1) };
  },
  build(p, difficulty): QuestionContent {
    const letters = ["A", "B", "C", "D"];
    const rows = p.order.map((t, i) => {
      const type = TYPES[t];
      const [solid, molten] = COND[type];
      const mp = p.mps[t];
      return { letter: letters[i], type, text: `${letters[i]}: melting point ${mp < 0 ? `−${-mp}` : mp} °C; conducts when solid: ${solid}; conducts when molten: ${molten}` };
    });
    const table = tickOne(
      "a",
      "(a)",
      `The table gives data for four substances.\n${rows.map((r) => r.text).join("\n")}\nTick one box in each row to show the structure of each substance.`,
      [...TYPES],
      rows.map((r) => [r.letter, r.type] as [string, string]),
      3,
      "Conducts as a solid: metallic. Conducts only when molten: ionic. Low melting point and no conduction: simple molecular. Very high melting point and no conduction: giant covalent."
    );
    const metalRow = rows.find((r) => r.type === "giant metallic")!;
    if (difficulty === "easy") return { stem: "This question is about structure and bonding.", parts: [table] };
    const why = explain("b", "(b)", `Explain why substance ${metalRow.letter} conducts electricity when solid.`, METAL_CONDUCT, 2, "It is a metal: it has delocalised electrons, which can move through the structure and carry the charge.");
    if (difficulty === "medium") return { stem: "This question is about structure and bonding.", parts: [table, why] };
    const metal = METALS[p.m];
    return {
      stem: "This question is about structure and bonding.",
      parts: [table, explain("b", "(b)", `Substance ${metalRow.letter} is ${metal}. Describe the structure and bonding in ${metal}.`, BONDING, 3, "A lattice of positive ions in a sea of delocalised electrons, held together by strong electrostatic attraction between the positive ions and the delocalised electrons.")]
    };
  }
};
