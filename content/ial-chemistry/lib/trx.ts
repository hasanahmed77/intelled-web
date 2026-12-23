// Reactions of transition metal ions (pattern catalogue: content/ial-chemistry/analysis/patterns/transition-metal-reactions.md).
// Spec 5D, Unit 5.
import type { QuestionContent } from "@/features/content/template";
import type { ChemFormulaSpec, OrderSpec } from "@/features/marking/types";
import { calc, fmt, hashChoice, pickOne, plain, type Pattern, sgf } from "./common";

const cplx = (value: string): ChemFormulaSpec => ({ type: "chem-formula", value, match: "composition" });

const VAN: Array<[number, string, string]> = [[5, "VO₂⁺", "yellow"], [4, "VO²⁺", "blue"], [3, "V³⁺", "green"], [2, "V²⁺", "violet"]];
const CR: Array<[string, string]> = [["Cr₂O₇²⁻", "orange"], ["CrO₄²⁻", "yellow"], ["Cr³⁺ (in water)", "green"], ["Cr²⁺", "blue"]];
const COLOURS = ["yellow", "blue", "green", "violet", "orange", "colourless"];
const REDOX: Array<[string, boolean, string]> = [
  ["2CrO₄²⁻ + 2H⁺ → Cr₂O₇²⁻ + H₂O", false, "Cr is +6 in both: it is an acid–base reaction."], ["VO₂⁺ + 2H⁺ + e⁻ → VO²⁺ + H₂O", true, "V goes from +5 to +4."],
  ["Cr₂O₇²⁻ + 14H⁺ + 6e⁻ → 2Cr³⁺ + 7H₂O", true, "Cr goes from +6 to +3."], ["[Cr(H₂O)₆]³⁺ + 3OH⁻ → [Cr(OH)₃(H₂O)₃] + 3H₂O", false, "Cr stays +3: deprotonation."],
  ["[Cu(H₂O)₆]²⁺ + 4Cl⁻ → [CuCl₄]²⁻ + 6H₂O", false, "Cu stays +2: ligand exchange."], ["2V³⁺ + Zn → 2V²⁺ + Zn²⁺", true, "V goes from +3 to +2."]
];

type TR1 = { v: number; c: number; r: number; n: number; to: number };

export const tr1: Pattern<TR1> = {
  pick(rng) {
    return { v: rng.int(0, VAN.length - 1), c: rng.int(0, CR.length - 1), r: rng.int(0, REDOX.length - 1), n: rng.int(10, 60) / 1000, to: rng.int(2, 4) };
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const [ox, ion, col] = VAN[p.v];
      const [sp, ccol] = CR[p.c];
      return {
        stem: "Vanadium and chromium form coloured ions in several oxidation states.",
        parts: [
          pickOne("a", "(a)", `What is the colour of vanadium in the +${ox} state (${ion}(aq))?`, col, COLOURS.filter((c) => c !== col).slice(0, 3).map((c) => [c, `+5 yellow, +4 blue, +3 green, +2 violet.`] as [string, string]), `+${ox}: ${ion}, ${col}.`),
          pickOne("b", "(b)", `What is the colour of ${sp}?`, ccol, COLOURS.filter((c) => c !== ccol).slice(0, 3).map((c) => [c, "Cr₂O₇²⁻ orange, CrO₄²⁻ yellow, Cr³⁺ green, Cr²⁺ blue."] as [string, string]), `${sp}: ${ccol}.`)
        ]
      };
    }
    if (difficulty === "medium") {
      const items = VAN.map(([ox, ion, col]) => ({ id: `v${ox}`, text: `${col} (${ion}, +${ox})` }));
      const order: OrderSpec = { type: "order", items: [items[2], items[0], items[3], items[1]], answer: items.map((x) => x.id) };
      return {
        stem: "Zinc is added to an acidified solution of ammonium vanadate(V) and the mixture is left to stand.",
        parts: [
          { id: "a", label: "(a)", stem: "Put the colours in the order they appear (1 = first).", boxes: [{ id: "o", label: "Order:", answer: order }], rule: { kind: "regions", box: "o", marks: 2, partial: [{ minCorrect: 2, marks: 1 }] }, markScheme: ["2 marks for yellow, blue, green, violet", "1 mark for at least two in the right place"], explanation: "Zinc reduces vanadium step by step: +5 yellow → +4 blue → +3 green → +2 violet. (A green colour first appears as yellow and blue mix.)" },
          hashChoice("b", "(b)", "What is the formula of the vanadium(IV) ion in solution?", "VO²⁺", [["VO₂⁺", "That is vanadium(V)."], ["V⁴⁺", "Vanadium(IV) exists as the oxo-ion VO²⁺."], ["VO₃⁻", "That is vanadate(V)."]], "Vanadium(IV) is VO²⁺: O is −2, so V is +4.")
        ]
      };
    }
    const [eq, isRedox, why] = REDOX[p.r];
    const startOx = 5;
    const electrons = startOx - p.to;
    const nZn = (p.n * electrons) / 2;
    const m = nZn * 65.4;
    return {
      stem: "This question is about redox in transition metal chemistry.",
      parts: [
        pickOne("a", "(a)", `Is this a redox reaction? ${eq}`, isRedox ? "yes" : "no", [[isRedox ? "no" : "yes", why]], why),
        calc("b", "(b)", `${sgf(p.n, 3)} mol of VO₂⁺ is reduced to vanadium in the +${p.to} state by zinc (Zn → Zn²⁺ + 2e⁻). Calculate the minimum mass of zinc needed, in g. [\\(A_r\\) Zn = 65.4]`, { label: "Mass / g:", answer: { ...plain(m), accuracy: { kind: "sf", sf: 3 } }, errors: electrons === 2 ? [] : [{ match: { ...plain(p.n * 65.4), accuracy: { kind: "sf", sf: 3 } }, feedback: `Each V gains ${electrons} electron${electrons > 1 ? "s" : ""}, and each Zn gives 2.` }] }, 2, [`M1 electrons = ${sgf(p.n, 3)} × ${electrons} = ${sgf(p.n * electrons, 3)} mol; Zn = ÷ 2`, `A1 ${sgf(m, 3)} g`], `+5 → +${p.to}: ${electrons} e⁻ per V, ${sgf(p.n * electrons, 3)} mol e⁻, ${sgf(nZn, 3)} mol Zn = ${sgf(m, 3)} g.`)
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// TR2 · Precipitation and ligand exchange
// ---------------------------------------------------------------------------

const OBS: Array<{ ion: string; naoh: string; nh3: string; excess: string; formula?: string; shown?: string }> = [
  { ion: "Cu²⁺", naoh: "a blue precipitate, insoluble in excess", nh3: "a blue precipitate that dissolves in excess to give a deep blue solution", excess: "[Cu(NH₃)₄(H₂O)₂]²⁺", formula: "[Cu(NH3)4(H2O)2] 2+", shown: "[Cu(NH₃)₄(H₂O)₂]²⁺" },
  { ion: "Fe²⁺", naoh: "a green precipitate that darkens on standing, insoluble in excess", nh3: "a green precipitate, insoluble in excess", excess: "" },
  { ion: "Fe³⁺", naoh: "an orange-brown precipitate, insoluble in excess", nh3: "an orange-brown precipitate, insoluble in excess", excess: "" },
  { ion: "Cr³⁺", naoh: "a grey-green precipitate that dissolves in excess to give a dark green solution", nh3: "a grey-green precipitate that dissolves in excess to give a purple solution", excess: "[Cr(NH₃)₆]³⁺", formula: "[Cr(NH3)6] 3+", shown: "[Cr(NH₃)₆]³⁺" },
  { ion: "Co²⁺", naoh: "a blue precipitate that turns pink on warming, insoluble in excess", nh3: "a blue precipitate that dissolves in excess to give a straw-coloured solution, darkening in air", excess: "[Co(NH₃)₆]²⁺", formula: "[Co(NH3)6] 2+", shown: "[Co(NH₃)₆]²⁺" },
  { ion: "Zn²⁺", naoh: "a white precipitate that dissolves in excess to give a colourless solution", nh3: "a white precipitate that dissolves in excess to give a colourless solution", excess: "[Zn(NH₃)₄]²⁺", formula: "[Zn(NH3)4] 2+", shown: "[Zn(NH₃)₄]²⁺" },
  { ion: "Mn²⁺", naoh: "an off-white precipitate that darkens in air, insoluble in excess", nh3: "an off-white precipitate that darkens in air, insoluble in excess", excess: "" }
];
const WITH_EXCESS = OBS.filter((o) => o.formula);

type TR2 = { o: number; q: number };

export const tr2: Pattern<TR2> = {
  pick(rng) {
    return { o: rng.int(0, OBS.length - 1), q: rng.int(0, 1) };
  },
  build(p, difficulty): QuestionContent {
    const O = OBS[p.o];
    if (difficulty === "easy") {
      return {
        stem: `A solution of a metal ion gives ${O.naoh} with aqueous sodium hydroxide.`,
        parts: [hashChoice("a", "(a)", "Which ion is present?", O.ion, OBS.filter((x) => x.ion !== O.ion && x.naoh !== O.naoh).slice(0, 3).map((x) => [x.ion, `${x.ion} gives ${x.naoh}.`] as [string, string]), `${O.ion}: ${O.naoh}.`), pickOne("b", "(b)", `What is seen when aqueous ammonia is added to ${O.ion}(aq), dropwise then in excess?`, O.nh3, OBS.filter((x) => x.nh3 !== O.nh3).slice(0, 3).map((x) => [x.nh3, `That is ${x.ion}.`] as [string, string]), `${O.ion} with ammonia: ${O.nh3}.`)]
      };
    }
    if (difficulty === "medium") {
      return {
        stem: `Aqueous ammonia is added to [${O.ion.replace(/[²³]⁺/, "")}(H₂O)₆]${O.ion.slice(-2)} ions, a few drops at first.`,
        parts: [
          pickOne("a", "(a)", "What type of reaction forms the precipitate?", "acid–base (deprotonation): ammonia removes H⁺ from water ligands", [["ligand exchange: ammonia replaces water ligands", "With a little ammonia it acts as a base."], ["redox: the metal is oxidised", "The oxidation state doesn't change."], ["addition: ammonia adds to the complex", "H⁺ is removed from water ligands."]], "NH₃ acts as a base, removing H⁺ from coordinated water: the neutral hydroxide precipitates."),
          pickOne("b", "(b)", "When the hexaaqua ion is added to excess concentrated hydrochloric acid instead, what type of reaction happens?", "ligand exchange: chloride ions replace water ligands", [["deprotonation", "Cl⁻ replaces water."], ["precipitation", "A soluble chloro complex forms."], ["redox", "No change of oxidation state."]], "Cl⁻ ligands replace water; Cl⁻ is larger, so a tetrahedral [MCl₄]²⁻ ion often forms.")
        ]
      };
    }
    const X = WITH_EXCESS[p.o % WITH_EXCESS.length];
    return {
      stem: `${X.ion}(aq) gives ${X.nh3} with aqueous ammonia.`,
      parts: [
        { id: "a", label: "(a)", stem: "Give the formula of the complex ion in the final solution.", boxes: [{ id: "f", label: "Formula:", answer: cplx(X.formula!) }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 ${X.shown}`], explanation: `Excess ammonia exchanges ligands: ${X.shown}.` },
        p.q
          ? pickOne("b", "(b)", "Why are chelating ligands such as EDTA⁴⁻ used to treat heavy-metal poisoning?", "they form very stable complexes with the metal ions (large entropy increase), which are excreted", [["they oxidise the metal ions", "They bind them in complexes."], ["they precipitate the metal as the hydroxide", "The complexes are soluble."], ["they are monodentate, so bind easily", "EDTA is hexadentate."]], "The chelate effect makes the complex very stable, holding the metal ion so it can be excreted.")
          : pickOne("b", "(b)", "What is the role of ammonia when it is in excess?", "a ligand (Lewis base), donating a lone pair to the metal ion", [["a Brønsted–Lowry acid", "It accepts H⁺ or donates a lone pair: it isn't an acid here."], ["an oxidising agent", "No change of oxidation state."], ["a catalyst", "It ends up in the complex."]], "NH₃ donates its lone pair to the metal ion: a ligand.")
      ]
    };
  }
};
