// Chemical equations (pattern catalogue: content/chemistry/analysis/patterns/equations.md). Spec 1G (1.25),
// both papers. Word equations, balanced equations with state symbols and ionic equations, typed by the
// student and marked as Pearson does (M-21): formulae, balancing and state symbols as separate marks.
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import type { ChemEquationSpec, ChemTerm, WordEquationSpec } from "@/features/marking/types";
import { prettyFormula } from "@/features/marking/answers/chemistry";
import { tex, type Pattern } from "./common";

/** One species: coefficient, formula, state, name. */
export type Sp = [number, string, "s" | "l" | "g" | "aq", string];
export type Reaction = { words: string; left: Sp[]; right: Sp[] };

/** Water made in a flame may be written as steam: (l) or (g). */
const term = ([c, f, st]: Sp, states: boolean, burning: boolean): ChemTerm => ({
  formula: f,
  ...(c !== 1 ? { coefficient: c } : {}),
  ...(states ? { state: burning && f === "H2O" ? ["l", "g"] : st } : {})
});

export function equationSpec(r: Reaction, items: ChemEquationSpec["items"], states: boolean): ChemEquationSpec {
  const burning = /burns/.test(r.words);
  return { type: "chem-equation", reactants: r.left.map((s) => term(s, states, burning)), products: r.right.map((s) => term(s, states, burning)), items };
}

/** The equation as inline LaTeX, optionally without coefficients or state symbols. */
export function equationTex(r: Reaction, opts: { coefficients?: boolean; states?: boolean } = {}): string {
  const side = (list: Sp[]) =>
    list.map(([c, f, st]) => `${opts.coefficients !== false && c !== 1 ? c : ""}${tex(f)}${opts.states ? `\\mathrm{(${st})}` : ""}`).join(" + ");
  return `\\(${side(r.left)} \\rightarrow ${side(r.right)}\\)`;
}

/** The equation as a student would type it, for mark schemes: "2H2(g) + O2(g) → 2H2O(l)". */
export function equationText(r: Reaction, states: boolean): string {
  const side = (list: Sp[]) => list.map(([c, f, st]) => `${c !== 1 ? c : ""}${prettyFormula(f)}${states ? `(${st})` : ""}`).join(" + ");
  return `${side(r.left)} → ${side(r.right)}`;
}

const wordSpec = (r: Reaction, names: Record<string, string[]> = {}): WordEquationSpec => ({
  type: "word-equation",
  reactants: r.left.map(([, f, , n]) => [n, ...(names[n] ?? []), f]),
  products: r.right.map(([, f, , n]) => [n, ...(names[n] ?? []), f])
});

const NAME_VARIANTS: Record<string, string[]> = {
  water: ["steam", "water vapour"],
  "hydrochloric acid": ["hydrogen chloride"],
  "sulfuric acid": ["sulphuric acid"]
};

// Molecular equations (both papers)
const REACTIONS: Reaction[] = [
  { words: "Magnesium reacts with dilute hydrochloric acid.", left: [[1, "Mg", "s", "magnesium"], [2, "HCl", "aq", "hydrochloric acid"]], right: [[1, "MgCl2", "aq", "magnesium chloride"], [1, "H2", "g", "hydrogen"]] },
  { words: "Zinc reacts with dilute sulfuric acid.", left: [[1, "Zn", "s", "zinc"], [1, "H2SO4", "aq", "sulfuric acid"]], right: [[1, "ZnSO4", "aq", "zinc sulfate"], [1, "H2", "g", "hydrogen"]] },
  { words: "Calcium carbonate reacts with dilute hydrochloric acid.", left: [[1, "CaCO3", "s", "calcium carbonate"], [2, "HCl", "aq", "hydrochloric acid"]], right: [[1, "CaCl2", "aq", "calcium chloride"], [1, "H2O", "l", "water"], [1, "CO2", "g", "carbon dioxide"]] },
  { words: "Sodium hydroxide solution neutralises dilute sulfuric acid.", left: [[2, "NaOH", "aq", "sodium hydroxide"], [1, "H2SO4", "aq", "sulfuric acid"]], right: [[1, "Na2SO4", "aq", "sodium sulfate"], [2, "H2O", "l", "water"]] },
  { words: "Copper(II) oxide reacts with dilute sulfuric acid.", left: [[1, "CuO", "s", "copper(II) oxide"], [1, "H2SO4", "aq", "sulfuric acid"]], right: [[1, "CuSO4", "aq", "copper(II) sulfate"], [1, "H2O", "l", "water"]] },
  { words: "Methane burns completely in oxygen.", left: [[1, "CH4", "g", "methane"], [2, "O2", "g", "oxygen"]], right: [[1, "CO2", "g", "carbon dioxide"], [2, "H2O", "l", "water"]] },
  { words: "Magnesium burns in oxygen to form magnesium oxide.", left: [[2, "Mg", "s", "magnesium"], [1, "O2", "g", "oxygen"]], right: [[2, "MgO", "s", "magnesium oxide"]] },
  { words: "Sodium reacts with water.", left: [[2, "Na", "s", "sodium"], [2, "H2O", "l", "water"]], right: [[2, "NaOH", "aq", "sodium hydroxide"], [1, "H2", "g", "hydrogen"]] },
  { words: "Lithium reacts with water.", left: [[2, "Li", "s", "lithium"], [2, "H2O", "l", "water"]], right: [[2, "LiOH", "aq", "lithium hydroxide"], [1, "H2", "g", "hydrogen"]] },
  { words: "Calcium carbonate decomposes when heated.", left: [[1, "CaCO3", "s", "calcium carbonate"]], right: [[1, "CaO", "s", "calcium oxide"], [1, "CO2", "g", "carbon dioxide"]] },
  { words: "Iron reacts with chlorine to form iron(III) chloride.", left: [[2, "Fe", "s", "iron"], [3, "Cl2", "g", "chlorine"]], right: [[2, "FeCl3", "s", "iron(III) chloride"]] },
  { words: "Aluminium reacts with oxygen to form aluminium oxide.", left: [[4, "Al", "s", "aluminium"], [3, "O2", "g", "oxygen"]], right: [[2, "Al2O3", "s", "aluminium oxide"]] },
  { words: "Propane burns completely in oxygen.", left: [[1, "C3H8", "g", "propane"], [5, "O2", "g", "oxygen"]], right: [[3, "CO2", "g", "carbon dioxide"], [4, "H2O", "l", "water"]] },
  { words: "Calcium hydroxide solution reacts with dilute nitric acid.", left: [[1, "Ca(OH)2", "aq", "calcium hydroxide"], [2, "HNO3", "aq", "nitric acid"]], right: [[1, "Ca(NO3)2", "aq", "calcium nitrate"], [2, "H2O", "l", "water"]] },
  { words: "Potassium reacts with water.", left: [[2, "K", "s", "potassium"], [2, "H2O", "l", "water"]], right: [[2, "KOH", "aq", "potassium hydroxide"], [1, "H2", "g", "hydrogen"]] },
  { words: "Hydrogen burns in oxygen.", left: [[2, "H2", "g", "hydrogen"], [1, "O2", "g", "oxygen"]], right: [[2, "H2O", "l", "water"]] }
];

// Ionic equations (precipitation, neutralisation, displacement)
const IONIC: Array<Reaction & { spectators: string }> = [
  { words: "Dilute hydrochloric acid neutralises sodium hydroxide solution.", left: [[1, "H+", "aq", "hydrogen ion"], [1, "OH-", "aq", "hydroxide ion"]], right: [[1, "H2O", "l", "water"]], spectators: "sodium and chloride ions" },
  { words: "Silver nitrate solution is added to sodium chloride solution. A white precipitate of silver chloride forms.", left: [[1, "Ag+", "aq", "silver ion"], [1, "Cl-", "aq", "chloride ion"]], right: [[1, "AgCl", "s", "silver chloride"]], spectators: "sodium and nitrate ions" },
  { words: "Barium chloride solution is added to sodium sulfate solution. A white precipitate of barium sulfate forms.", left: [[1, "Ba 2+", "aq", "barium ion"], [1, "SO4 2-", "aq", "sulfate ion"]], right: [[1, "BaSO4", "s", "barium sulfate"]], spectators: "sodium and chloride ions" },
  { words: "Sodium hydroxide solution is added to copper(II) sulfate solution. A blue precipitate of copper(II) hydroxide forms.", left: [[1, "Cu 2+", "aq", "copper(II) ion"], [2, "OH-", "aq", "hydroxide ion"]], right: [[1, "Cu(OH)2", "s", "copper(II) hydroxide"]], spectators: "sodium and sulfate ions" },
  { words: "Sodium hydroxide solution is added to iron(III) chloride solution. A brown precipitate of iron(III) hydroxide forms.", left: [[1, "Fe 3+", "aq", "iron(III) ion"], [3, "OH-", "aq", "hydroxide ion"]], right: [[1, "Fe(OH)3", "s", "iron(III) hydroxide"]], spectators: "sodium and chloride ions" },
  { words: "Zinc is added to copper(II) sulfate solution. Copper forms and the solution loses its blue colour.", left: [[1, "Zn", "s", "zinc"], [1, "Cu 2+", "aq", "copper(II) ion"]], right: [[1, "Zn 2+", "aq", "zinc ion"], [1, "Cu", "s", "copper"]], spectators: "sulfate ions" },
  { words: "Chlorine is bubbled through potassium bromide solution. The solution turns orange as bromine forms.", left: [[1, "Cl2", "aq", "chlorine"], [2, "Br-", "aq", "bromide ion"]], right: [[2, "Cl-", "aq", "chloride ion"], [1, "Br2", "aq", "bromine"]], spectators: "potassium ions" },
  { words: "Lead(II) nitrate solution is added to potassium iodide solution. A yellow precipitate of lead(II) iodide forms.", left: [[1, "Pb 2+", "aq", "lead(II) ion"], [2, "I-", "aq", "iodide ion"]], right: [[1, "PbI2", "s", "lead(II) iodide"]], spectators: "potassium and nitrate ions" }
];

const regions = (id: string, label: string, stem: string, spec: ChemEquationSpec | WordEquationSpec, marks: number, markScheme: string[], explanation: string): QuestionPart => ({
  id,
  label,
  stem,
  boxes: [{ id: "eq", label: "Equation:", answer: spec }],
  rule: marks === 1 ? { kind: "all", marks: 1 } : { kind: "regions", box: "eq", marks, partial: Array.from({ length: marks - 1 }, (_, i) => ({ minCorrect: marks - 1 - i, marks: marks - 1 - i })) },
  markScheme,
  explanation
});

const needsBalancing = (r: Reaction) => [...r.left, ...r.right].some(([c]) => c !== 1);

// ---------------------------------------------------------------------------
// CE1 · Word equations and CE2 · balanced equations with state symbols
// ---------------------------------------------------------------------------

type CE = { r: number; v: number; o?: number };

const BALANCING = REACTIONS.filter(needsBalancing);

export const ce2: Pattern<Required<CE>> = {
  pick(rng) {
    return { r: rng.int(0, REACTIONS.length - 1), v: rng.int(0, 1), o: rng.int(0, BALANCING.length - 1) };
  },
  accept(p, difficulty) {
    const other = BALANCING[p.o];
    return other !== REACTIONS[p.r] && (difficulty !== "hard" || needsBalancing(REACTIONS[p.r]));
  },
  build(p, difficulty): QuestionContent {
    const R = REACTIONS[p.r];
    const word = regions(
      "a",
      "(a)",
      "Write the word equation for this reaction.",
      wordSpec(R, NAME_VARIANTS),
      2,
      [`M1 reactants: ${R.left.map((s) => s[3]).join(" + ")}`, `M2 products: ${R.right.map((s) => s[3]).join(" + ")}`, "Either order on each side."],
      `${R.left.map((s) => s[3]).join(" + ")} → ${R.right.map((s) => s[3]).join(" + ")}`
    );
    if (difficulty === "easy") {
      const X = REACTIONS[(p.r + 1 + p.o) % REACTIONS.length];
      const states = regions(
        "b",
        "(b)",
        `${X === R ? "" : `${X.words} `}Here is the balanced equation: ${equationTex(X)}. Write it out again with a state symbol for every substance.`,
        equationSpec(X, ["states"], true),
        1,
        [`B1 ${equationText(X, true)}`, "All state symbols correct (the formulae must be right)."],
        `${X.left.concat(X.right).map(([, f, st]) => `${prettyFormula(f)}(${st})`).join(", ")}: (s) solid, (l) liquid, (g) gas, (aq) dissolved in water.`
      );
      return { stem: R.words, parts: [word, states] };
    }
    const other = BALANCING[p.o];
    const balance = regions(
      "b",
      "(b)",
      `${other.words} Balance this equation for the reaction: ${equationTex(other, { coefficients: false })}. Write out the whole balanced equation.`,
      equationSpec(other, ["balance"], false),
      1,
      [`B1 ${equationText(other, false)}`, "Allow multiples and fractions."],
      `Count each type of atom on both sides and change only the numbers in front of the formulae: ${equationText(other, false)}.`
    );
    if (difficulty === "medium") return { stem: R.words, parts: [word, { ...balance, stem: `This question is also about a second reaction. ${balance.stem}` }] };
    const names = R.right.map((s) => s[3]);
    return {
      stem: names.every((n) => R.words.includes(n)) ? R.words : `${R.words} The product${names.length > 1 ? "s are" : " is"} ${names.join(" and ")}.`,
      parts: [
        regions(
          "a",
          "(a)",
          "Write the balanced equation for the reaction, including state symbols. Use formulae.",
          equationSpec(R, ["formulae", "balance", "states"], true),
          3,
          [`M1 all formulae correct: ${[...R.left, ...R.right].map((s) => s[1]).join(", ")}`, "M2 balancing of correct formulae (allow multiples and fractions)", "M3 state symbols correct (with correct formulae)", `${equationText(R, true)}`],
          `Write the formulae, then balance by changing only the coefficients, then add state symbols: ${equationText(R, true)}.`
        ),
        balance
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// CE3 · Ionic equations
// ---------------------------------------------------------------------------

export const ce3: Pattern<CE> = {
  pick(rng) {
    return { r: rng.int(0, IONIC.length - 1), v: rng.int(0, 1) };
  },
  build(p, difficulty): QuestionContent {
    const R = IONIC[p.r];
    const marks = difficulty === "hard" ? 3 : 2;
    const items: ChemEquationSpec["items"] = difficulty === "hard" ? ["formulae", "balance", "states"] : ["formulae", "balance"];
    const ionic = regions(
      "b",
      "(b)",
      `Write the ionic equation for the reaction${difficulty === "hard" ? ", including state symbols" : ""}.${difficulty === "easy" ? ` The ions that react are ${R.left.filter(([, f]) => /[+-]$/.test(f)).map(([, , , n]) => `${n}s`).join(" and ")}.` : ""}`,
      equationSpec(R, items, difficulty === "hard"),
      marks,
      ["M1 correct species (no spectator ions)", "M2 balanced, including charge", ...(difficulty === "hard" ? ["M3 state symbols correct"] : []), equationText(R, difficulty === "hard")],
      `Only the particles that change are written; the ${R.spectators} are spectator ions. ${equationText(R, true)}.`
    );
    const spectator: QuestionPart = {
      id: "a",
      label: "(a)",
      stem: "What is a spectator ion?",
      boxes: [
        {
          id: "c",
          label: "Answer:",
          answer: {
            type: "choice",
            answer: "an-ion-that-is-present-but-does-not-take-part-in-the-reaction",
            options: [
              { id: "an-ion-that-is-present-but-does-not-take-part-in-the-reaction", text: "an ion that is present but does not take part in the reaction" },
              { id: "an-ion-that-forms-the-precipitate", text: "an ion that forms the precipitate", feedback: "Ions that form a precipitate take part in the reaction." },
              { id: "an-ion-that-is-added-in-excess", text: "an ion that is added in excess", feedback: "Spectator ions are unchanged by the reaction, whatever the amounts." },
              { id: "an-ion-with-a-charge-of-zero", text: "an ion with a charge of zero", feedback: "Every ion has a charge." }
            ]
          }
        }
      ],
      rule: { kind: "all", marks: 1 },
      markScheme: ["B1 an ion present that does not take part in the reaction"],
      explanation: `Spectator ions are in the solution before and after the reaction, unchanged; here they are the ${R.spectators}.`
    };
    return { stem: R.words, parts: [spectator, ionic] };
  }
};
