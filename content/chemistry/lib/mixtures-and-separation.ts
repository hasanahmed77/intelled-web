// Elements, compounds, mixtures and separating them (pattern catalogue: content/chemistry/analysis/patterns/mixtures-and-separation.md).
// Spec 1C, 1D, both papers. Chromatograms are given as distances (no drawn diagram).
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import type { NumberSpec, OrderSpec } from "@/features/marking/types";
import { calc, explain, fmt, matchUp, pickOne, tickOne, type Pattern, type Point } from "./common";

// ---------------------------------------------------------------------------
// MS1 · Elements, compounds and mixtures; purity from melting points
// ---------------------------------------------------------------------------

const NAMED: Array<[string, string]> = [
  ["copper", "element"], ["oxygen", "element"], ["sulfur", "element"], ["nitrogen", "element"], ["iron", "element"],
  ["carbon dioxide", "compound"], ["water", "compound"], ["sodium chloride", "compound"], ["methane", "compound"], ["calcium carbonate", "compound"],
  ["air", "mixture"], ["sea water", "mixture"], ["crude oil", "mixture"], ["brass", "mixture"], ["ink", "mixture"]
];
const DESCRIBED: Array<[string, string]> = [
  ["atoms of one kind, not joined to each other", "element"],
  ["molecules each made of two atoms of the same kind", "element"],
  ["identical molecules, each with atoms of two different elements joined", "compound"],
  ["a lattice of two kinds of ion in a fixed ratio", "compound"],
  ["two kinds of molecule, not joined to each other", "mixture"],
  ["atoms of one element mixed with molecules of a compound", "mixture"]
];

export const PURE: Point[] = [
  { id: "sharp", text: "A pure substance melts at a fixed (sharp) temperature, its melting point", accept: [["pure", "sharp|fixed|exact|single|one|specific|particular|precise|definite|set"], ["sharp|fixed|exact|single|specific|definite|set", "melting point|melts at|temperature"]], reject: [["pure substances melt over a range|pure substance melts over a range|impure substances have a sharp|impure substance has a sharp|impure has a sharp|impure has a fixed|impure substances have a fixed"]] },
  { id: "range", text: "An impure substance melts over a range of temperatures (below the pure melting point)", accept: [["impur*|mixture|not pure|other substance*", "range|lower|below|different temperatures|gradually|over"], ["range of temperatures|over a range|melts over|melted over"]], reject: [["pure substances melt over a range|pure substance melts over a range|impurities raise|impurity raises|higher melting point"]] }
];

const SUBSTANCES: Array<[string, number]> = [["benzoic acid", 122], ["aspirin", 136], ["paracetamol", 169], ["naphthalene", 80], ["citric acid", 153], ["urea", 133]];

type MS1 = { rows: number[]; desc: number[]; s: number; low: number; width: number; which: number };

export const ms1: Pattern<MS1> = {
  pick(rng) {
    return { rows: rng.shuffle([...NAMED.keys()]).slice(0, 4), desc: rng.shuffle([...DESCRIBED.keys()]).slice(0, 4), s: rng.int(0, SUBSTANCES.length - 1), low: rng.int(3, 9), width: rng.int(2, 5), which: rng.int(0, 1) };
  },
  accept(p) {
    return new Set(p.rows.map((k) => NAMED[k][1])).size >= 2 && new Set(p.desc.map((k) => DESCRIBED[k][1])).size >= 2;
  },
  build(p, difficulty): QuestionContent {
    const cols = ["element", "compound", "mixture"];
    if (difficulty === "easy") {
      return {
        stem: "This question is about elements, compounds and mixtures.",
        parts: [tickOne("a", "(a)", "Tick one box in each row to show whether the substance is an element, a compound or a mixture.", cols, p.rows.map((k) => NAMED[k]), 2, "An element has one kind of atom; a compound has two or more elements chemically joined in a fixed ratio; a mixture has substances that are not chemically joined.")]
      };
    }
    if (difficulty === "medium") {
      return {
        stem: "Each substance is described by its particles.",
        parts: [
          tickOne("a", "(a)", "Tick one box in each row to show whether the substance is an element, a compound or a mixture.", cols, p.desc.map((k) => DESCRIBED[k]), 2, "One kind of atom (joined or not) is an element; different atoms chemically joined in a fixed ratio is a compound; different substances that are not joined is a mixture."),
          pickOne("b", "(b)", "Which statement about a compound is correct?", "its elements are chemically joined in a fixed ratio", [["its substances can be separated by filtering", "Filtering separates mixtures; a compound needs a chemical reaction to break it up."], ["it contains only one kind of atom", "That is an element."], ["its parts keep their own properties", "That describes a mixture; a compound has new properties."]], "A compound has two or more elements chemically combined in a fixed ratio, with properties of its own.")
        ]
      };
    }
    const [name, mp] = SUBSTANCES[p.s];
    const impure = `${mp - p.low - p.width} °C to ${mp - p.low} °C`;
    const samples = p.which === 0 ? [`sample A melts at ${mp} °C`, `sample B melts from ${impure}`] : [`sample A melts from ${impure}`, `sample B melts at ${mp} °C`];
    const pure = p.which === 0 ? "sample A" : "sample B";
    return {
      stem: `A student makes two samples of ${name}. Pure ${name} melts at ${mp} °C. When they are heated, ${samples[0]} and ${samples[1]}.`,
      parts: [
        pickOne("a", "(a)", "Which sample is pure?", pure, [[pure === "sample A" ? "sample B" : "sample A", "That sample melts over a range below the pure melting point, so it contains impurities."], ["both samples", "Only one melts at the fixed melting point."]], `${pure} melts at exactly ${mp} °C, the melting point of pure ${name}.`),
        explain("b", "(b)", "Explain how melting points show whether a substance is pure.", PURE, 2, "A pure substance melts at one fixed temperature, its melting point; impurities make a substance melt over a range of temperatures, usually lower.")
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// MS2 · Separation techniques
// ---------------------------------------------------------------------------

const MIXTURES: Array<[string, string]> = [
  ["sand from a mixture of sand and water", "filtration"],
  ["salt crystals from salt solution", "crystallisation"],
  ["pure water from sea water", "simple distillation"],
  ["ethanol from a mixture of ethanol and water", "fractional distillation"],
  ["the dyes in a black ink", "paper chromatography"],
  ["insoluble chalk from a solution of sodium chloride", "filtration"],
  ["copper(II) sulfate crystals from its solution", "crystallisation"],
  ["water from ink", "simple distillation"],
  ["the colourings in a sweet", "paper chromatography"],
  ["the liquids in crude oil", "fractional distillation"]
];
const METHODS = ["filtration", "crystallisation", "simple distillation", "fractional distillation", "paper chromatography"];

const ROCK_SALT = [
  "Grind the rock salt into a powder.",
  "Add water and stir to dissolve the salt.",
  "Filter the mixture to remove the sand.",
  "Heat the filtrate until about half the water has evaporated.",
  "Leave the solution to cool so that crystals form.",
  "Pat the crystals dry between filter papers."
];

export const DISTIL: Point[] = [
  { id: "boils", text: "Ethanol has a lower boiling point than water, so it boils (evaporates) first", accept: [["ethanol|alcohol|it", "lower boiling|lower boiling point|boils first|boils at a lower|evaporates first|boiling point is lower|smaller boiling|boils before|vaporises first|turns to gas first|evaporates before"]], reject: [["water boils first|water evaporates first|water has a lower boiling|ethanol has a higher boiling|ethanol has a higher|higher boiling point than water"]] },
  { id: "column", text: "The vapours rise up the fractionating column; water condenses in the column and runs back", accept: [["water|less volatile|higher boiling", "condens*|runs back|drips back|falls back|returns|stays"], ["column|glass beads", "separat*|cool*|condens*|rise*|up"]] },
  { id: "thermometer", text: "The thermometer at the top stays at 78 °C while ethanol distils (shows which liquid is coming over)", accept: [["thermometer|temperature", "78|top|side arm|boiling point|reads|shows|constant|stays"]] },
  { id: "condenser", text: "The condenser cools the ethanol vapour so it condenses back to a liquid", accept: [["condenser|cold water|cool*", "condens*|turn* back into|turn* into a liquid|liquid|liquefy|liquefies"]], reject: [["condenser heats|condenser boils|condenser evaporates"]] }
];

type MS2 = { m: number[]; extra: number; swap: number };

export const ms2: Pattern<MS2> = {
  pick(rng) {
    return { m: rng.shuffle([...MIXTURES.keys()]).slice(0, 4), extra: rng.int(0, 4), swap: rng.int(0, 1) };
  },
  accept(p) {
    const methods = p.m.map((k) => MIXTURES[k][1]);
    return new Set(methods).size === 4;
  },
  build(p, difficulty): QuestionContent {
    const rows = p.m.map((k) => MIXTURES[k]);
    const leftOver = METHODS.filter((x) => !rows.some(([, m]) => m === x));
    const match = matchUp(
      "a",
      "(a)",
      "Draw a line from each thing to be separated to the best method.",
      rows.map(([what, how]) => [what, how] as [string, string]),
      3,
      "Filtration removes an insoluble solid; crystallisation gets a dissolved solid out of its solution; simple distillation gets a liquid from a solution; fractional distillation separates liquids with different boiling points; chromatography separates dissolved dyes.",
      leftOver
    );
    if (difficulty === "easy") return { stem: "This question is about separating mixtures.", parts: [match] };
    if (difficulty === "medium") {
      const steps = p.swap ? ROCK_SALT : ROCK_SALT.slice(0, 5);
      const ids = steps.map((_, i) => `s${i + 1}`);
      const order: OrderSpec = { type: "order", items: steps.map((text, i) => ({ id: ids[i], text })), answer: ids };
      const n = steps.length;
      return {
        stem: "Rock salt is a mixture of salt and sand. A student wants pure, dry salt crystals.",
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: `The steps are in the wrong order. Put them in the right order (number them 1 to ${n}).`,
            boxes: [{ id: "o", label: "Order:", answer: order }],
            rule: { kind: "regions", box: "o", marks: 3, partial: [{ minCorrect: n - 2, marks: 2 }, { minCorrect: n - 3, marks: 1 }] },
            markScheme: [`3 marks for all ${n} in the right order`, `2 marks for ${n - 2} or more in the right place`, `1 mark for ${n - 3} or more in the right place`],
            explanation: steps.join(" → ")
          },
          pickOne("b", "(b)", "Why is the salt solution not boiled until it is completely dry?", "the crystals would not form properly and could spit out", [["the salt would evaporate with the water", "Salt doesn't evaporate at these temperatures; the problem is the crystals and spitting."], ["the sand would dissolve", "The sand was already removed by filtering."], ["the salt would turn into a gas", "Salt has a very high boiling point."]], "Boiling it dry gives a powder instead of crystals, and hot salt can spit out of the dish; leaving it to cool lets crystals grow.")
        ]
      };
    }
    return {
      stem: "A student separates ethanol (boiling point 78 °C) from a mixture of ethanol and water (boiling point 100 °C) by fractional distillation.",
      parts: [
        pickOne("a", "(a)", "Where should the bulb of the thermometer be?", "level with the side arm at the top of the column", [["in the liquid in the flask", "There it shows the temperature of the boiling mixture, not of the vapour leaving the column."], ["in the cold water of the condenser", "That only shows the temperature of the cooling water."], ["in the beaker that collects the ethanol", "That is after the separation."]], "At the side arm the thermometer reads the temperature of the vapour going into the condenser, so it shows which liquid is distilling."),
        explain("b", "(b)", "Explain how fractional distillation separates the ethanol from the water.", DISTIL, 3, "Ethanol has the lower boiling point, so more of it evaporates; the vapours rise up the column, where water condenses and runs back; ethanol vapour reaches the top (78 °C on the thermometer) and the condenser cools it back to a liquid, which is collected.")
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// MS3 · Chromatography and Rf values
// ---------------------------------------------------------------------------

const rf = (v: number): NumberSpec => ({ type: "number", value: Math.round(v * 100) / 100, accuracy: { kind: "range", min: Math.round(v * 100) / 100 - 0.01, max: Math.round(v * 100) / 100 + 0.01 } });

export const BASELINE: Point[] = [
  { id: "pencil", text: "The line is drawn in pencil because pencil (graphite) does not dissolve in the solvent and run up the paper (ink would)", accept: [["pencil|graphite", "not dissolve|insoluble|wont dissolve|does not dissolve|doesnt dissolve|wont run|not run|doesnt run|does not run|wont move|not move|not separate|wont smudge|wont mix"], ["ink", "dissolve*|run*|separat*|move*|spread*|mix*|smudge*"]], reject: [["pencil dissolves|pencil would dissolve|pencil runs|ink does not dissolve|ink doesnt dissolve"]] },
  { id: "above", text: "The line is above the solvent so the spots do not dissolve into the solvent in the beaker", accept: [["spot*|dye*|ink|sample*|colour*", "dissolve* into|dissolve* in the solvent|wash* away|wash* off|wash* out|into the solvent|lost|mix* with the solvent|go into the solvent|run into"], ["above|higher than|not in|out of|not under|not below", "solvent", "dissolve*|wash*|run*|lost|mix*"], ["dont|doesnt|wont|not|stop*|prevent*|so that", "dissolve*|wash*|run*|lost|mix*", "solvent|water|beaker"]], reject: [["so the solvent can reach the spots faster|to make it faster"]] }
];

const DYES = ["E102", "E110", "E122", "E124", "E129", "E133"];

type MS3 = { front: number; spots: number[]; dyes: number[]; pick: number };

export const ms3: Pattern<MS3> = {
  pick(rng) {
    const front = rng.int(60, 95) / 10;
    return { front, spots: [rng.int(12, 85) / 100, rng.int(12, 85) / 100, rng.int(12, 85) / 100], dyes: rng.shuffle([0, 1, 2, 3, 4, 5]).slice(0, 4), pick: rng.int(0, 3) };
  },
  accept(p) {
    const s = [...p.spots].sort((a, b) => a - b);
    return s[1] - s[0] >= 0.1 && s[2] - s[1] >= 0.1;
  },
  build(p, difficulty): QuestionContent {
    const d = Math.round(p.spots[0] * p.front * 10) / 10;
    const value = d / p.front;
    const rfPart = (id: string, label: string, stem: string): QuestionPart =>
      calc(
        id,
        label,
        stem,
        { label: "\\(R_f\\):", answer: rf(value), errors: [{ match: rf(p.front / d), feedback: "\\(R_f\\) is the distance moved by the spot divided by the distance moved by the solvent, so it is never more than 1." }] },
        2,
        [`M1 ${fmt(d)} ÷ ${fmt(p.front)}`, `A1 ${(Math.round(value * 100) / 100).toFixed(2)} (no unit)`],
        `\\(R_f\\) = distance moved by the spot ÷ distance moved by the solvent = ${fmt(d)} ÷ ${fmt(p.front)} = ${(Math.round(value * 100) / 100).toFixed(2)}.`
      );
    const base = `A student puts a spot of a food colouring on a pencil line near the bottom of a piece of chromatography paper and stands the paper in water. The solvent front moves ${fmt(p.front)} cm from the line.`;
    if (difficulty === "easy") return { stem: base, parts: [rfPart("a", "(a)", `One spot has moved ${fmt(d)} cm from the line. Calculate its \\(R_f\\) value. Give your answer to 2 decimal places.`)] };
    // Known dyes' Rf values; the unknown spot matches one of them.
    const known = p.dyes.map((k, i) => [DYES[k], p.spots[i % 3] + (i >= 3 ? 0.05 : 0)] as const);
    const target = known[p.pick % 3];
    const dist = Math.round(target[1] * p.front * 10) / 10;
    const ident = pickOne(
      "b",
      "(b)",
      `Another spot has moved ${fmt(dist)} cm. The \\(R_f\\) values of some dyes in water are: ${known.map(([n, v]) => `${n} ${v.toFixed(2)}`).join(", ")}. Which dye is it?`,
      target[0],
      known.filter((k) => k[0] !== target[0]).map(([n, v]) => [n, `\\(R_f\\) of the spot = ${fmt(dist)} ÷ ${fmt(p.front)} = ${(dist / p.front).toFixed(2)}, not ${v.toFixed(2)}.`] as [string, string]),
      `\\(R_f\\) = ${fmt(dist)} ÷ ${fmt(p.front)} = ${(dist / p.front).toFixed(2)}, which matches ${target[0]}.`
    );
    if (difficulty === "medium") return { stem: base, parts: [rfPart("a", "(a)", `One spot has moved ${fmt(d)} cm from the line. Calculate its \\(R_f\\) value. Give your answer to 2 decimal places.`), ident] };
    return {
      stem: base,
      parts: [
        rfPart("a", "(a)", `One spot has moved ${fmt(d)} cm from the line. Calculate its \\(R_f\\) value. Give your answer to 2 decimal places.`),
        explain("b", "(b)", "Explain why the starting line is drawn in pencil, and why it must be above the level of the water in the beaker.", BASELINE, 2, "Pencil (graphite) does not dissolve in the solvent, so the line stays put, while ink would run with the dyes; the line is above the solvent so the spots don't dissolve straight into the water in the beaker."),
        pickOne("c", "(c)", "The food colouring gives three spots. What does this show?", "it is a mixture of at least three dyes", [["it is a pure substance", "A pure substance gives only one spot."], ["it contains three elements", "Chromatography separates dissolved substances, not elements."], ["it dissolves three times", "Each spot is a different dye that moves at its own speed."]], "Each spot is a different dissolved substance, so the colouring contains at least three dyes.")
      ]
    };
  }
};
