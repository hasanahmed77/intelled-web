// Mass spectra and infrared spectra (pattern catalogue: content/ial-chemistry/analysis/patterns/mass-spectra-and-ir.md).
// Spec 2L, Unit 2. Spectra are described in words (peaks listed, absorptions given as ranges).
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import type { ChemFormulaSpec, SelectSpec } from "@/features/marking/types";
import { pickOne, plain, slug, type Pattern } from "./common";

const ion = (value: string): ChemFormulaSpec => ({ type: "chem-formula", value, match: "composition" });
const fragPart = (id: string, label: string, mz: number, compound: string, value: string, shown: string): QuestionPart => ({
  id,
  label,
  stem: `Give the formula of the fragment responsible for the peak at m/z = ${mz} in the spectrum of ${compound}. Include its charge.`,
  boxes: [{ id: "f", label: "Fragment:", answer: ion(value) }],
  rule: { kind: "all", marks: 1 },
  markScheme: [`B1 ${shown} (positive charge needed)`],
  explanation: `The peak at m/z ${mz} is ${shown}: fragments are detected only as positive ions.`
});

// ---------------------------------------------------------------------------
// MS1 · Mass spectra
// ---------------------------------------------------------------------------

type Spec = { name: string; f: string; M: number; peaks: number[]; frags: Array<[number, string, string]> };
const SPECS: Spec[] = [
  { name: "ethanol", f: "CH₃CH₂OH", M: 46, peaks: [15, 29, 31, 45, 46], frags: [[31, "CH2OH+", "CH₂OH⁺"], [15, "CH3+", "CH₃⁺"], [45, "C2H5O+", "CH₃CH₂O⁺ (C₂H₅O⁺)"]] },
  { name: "propan-1-ol", f: "CH₃CH₂CH₂OH", M: 60, peaks: [29, 31, 42, 59, 60], frags: [[31, "CH2OH+", "CH₂OH⁺"], [29, "C2H5+", "C₂H₅⁺"]] },
  { name: "propanone", f: "CH₃COCH₃", M: 58, peaks: [15, 28, 43, 58], frags: [[43, "CH3CO+", "CH₃CO⁺"], [15, "CH3+", "CH₃⁺"]] },
  { name: "butane", f: "CH₃CH₂CH₂CH₃", M: 58, peaks: [15, 29, 43, 58], frags: [[43, "C3H7+", "C₃H₇⁺"], [29, "C2H5+", "C₂H₅⁺"], [15, "CH3+", "CH₃⁺"]] },
  { name: "ethanoic acid", f: "CH₃COOH", M: 60, peaks: [15, 43, 45, 60], frags: [[45, "COOH+", "COOH⁺"], [43, "CH3CO+", "CH₃CO⁺"]] },
  { name: "propanal", f: "CH₃CH₂CHO", M: 58, peaks: [28, 29, 57, 58], frags: [[57, "C2H5CO+", "C₂H₅CO⁺"]] },
  { name: "butan-2-ol", f: "CH₃CH₂CH(OH)CH₃", M: 74, peaks: [29, 45, 59, 74], frags: [[45, "C2H5O+", "CH₃CHOH⁺ (C₂H₅O⁺)"], [59, "C3H7O+", "CH₃CH₂CHOH⁺ (C₃H₇O⁺)"]] },
  { name: "pentan-3-one", f: "CH₃CH₂COCH₂CH₃", M: 86, peaks: [29, 57, 86], frags: [[57, "C2H5CO+", "C₂H₅CO⁺"], [29, "C2H5+", "C₂H₅⁺"]] }
];
const WHICH: Array<[string, string, Array<[string, string]>, string, number, string, string]> = [
  ["Which isomer of C₃H₈O gives a large peak at m/z = 31?", "propan-1-ol", [["propan-2-ol", "Propan-2-ol breaks to CH₃CHOH⁺ (45), not CH₂OH⁺."]], "Only propan-1-ol has a CH₂OH group at the end of the chain, giving CH₂OH⁺ (31).", 31, "CH2OH+", "CH₂OH⁺"],
  ["Which isomer of C₄H₁₀O gives a large peak at m/z = 31?", "butan-1-ol", [["butan-2-ol", "Butan-2-ol gives CH₃CHOH⁺ (45)."], ["2-methylpropan-2-ol", "It has no CH₂OH group."]], "Butan-1-ol has a terminal CH₂OH, giving CH₂OH⁺ at 31.", 31, "CH2OH+", "CH₂OH⁺"],
  ["Which isomer of C₃H₆O gives a large peak at m/z = 29?", "propanal", [["propanone", "Propanone breaks to CH₃CO⁺ (43) and CH₃⁺ (15), not 29."], ["prop-2-en-1-ol", "Its main fragments don't include C₂H₅⁺."]], "Propanal, CH₃CH₂CHO, gives C₂H₅⁺ (29) and CHO⁺ (29).", 29, "C2H5+", "C₂H₅⁺"],
  ["Which isomer of C₃H₆O gives a large peak at m/z = 43?", "propanone", [["propanal", "Propanal gives C₂H₅⁺ and CHO⁺ at 29, and C₂H₅CO⁺ at 57."], ["prop-2-en-1-ol", "It has no CH₃CO group."]], "Propanone, CH₃COCH₃, gives CH₃CO⁺ at 43.", 43, "CH3CO+", "CH₃CO⁺"],
  ["Which isomer of C₅H₁₀O gives a large peak at m/z = 57 but not at 43?", "pentan-3-one", [["pentan-2-one", "Pentan-2-one gives CH₃CO⁺ at 43."], ["pentanal", "Pentanal's fragments are mainly CHO⁺ (29) and C₄H₉⁺ (57), with others at 43."]], "Pentan-3-one, C₂H₅COC₂H₅, splits either side of C=O to give C₂H₅CO⁺ (57) and C₂H₅⁺ (29).", 57, "C2H5CO+", "C₂H₅CO⁺"]
];
type Comb = { f: string; value: string; c: number; h: number; o: number };
const COMB: Comb[] = [
  { f: "C₂H₆O", value: "C2H6O", c: 2, h: 6, o: 1 }, { f: "C₃H₈O", value: "C3H8O", c: 3, h: 8, o: 1 }, { f: "C₄H₈O", value: "C4H8O", c: 4, h: 8, o: 1 },
  { f: "C₃H₆O", value: "C3H6O", c: 3, h: 6, o: 1 }, { f: "C₄H₁₀O", value: "C4H10O", c: 4, h: 10, o: 1 }, { f: "C₂H₄O₂", value: "C2H4O2", c: 2, h: 4, o: 2 },
  { f: "C₃H₆O₂", value: "C3H6O2", c: 3, h: 6, o: 2 }, { f: "C₅H₁₀O", value: "C5H10O", c: 5, h: 10, o: 1 }, { f: "C₄H₈O₂", value: "C4H8O2", c: 4, h: 8, o: 2 }
];
const molar = (x: Comb) => x.c * 12.0 + x.h * 1.0 + x.o * 16.0;

type MS1 = { s: number; fr: number; w: number; c: number; m: number };

export const ms1: Pattern<MS1> = {
  pick(rng) {
    return { s: rng.int(0, SPECS.length - 1), fr: rng.int(0, 2), w: rng.int(0, WHICH.length - 1), c: rng.int(0, COMB.length - 1), m: rng.int(20, 60) / 100 };
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const S = SPECS[p.s];
      const [mz, value, shown] = S.frags[p.fr % S.frags.length];
      return {
        stem: `The mass spectrum of ${S.name}, ${S.f}, has peaks at m/z = ${S.peaks.join(", ")}.`,
        parts: [
          pickOne("a", "(a)", "Which peak is the molecular ion peak?", String(S.M), S.peaks.filter((x) => x !== S.M).slice(-3).map((x) => [String(x), `The molecular ion has the largest m/z (apart from tiny M+1 peaks): ${S.M} = \\(M_r\\).`] as [string, string]), `The molecular ion M⁺ is at the highest m/z, ${S.M}, equal to \\(M_r\\).`),
          fragPart("b", "(b)", mz, S.name, value, shown)
        ]
      };
    }
    if (difficulty === "medium") {
      const [q, right, wrong, why, mz, value, shown] = WHICH[p.w];
      return { stem: "Isomers can be told apart by the fragments in their mass spectra.", parts: [pickOne("a", "(a)", q, right, wrong, why), fragPart("b", "(b)", mz, right, value, shown)] };
    }
    const C = COMB[p.c];
    const M = molar(C);
    const n = p.m / M;
    const co2 = Number((n * C.c * 44.0).toPrecision(3));
    const h2o = Number((n * (C.h / 2) * 18.0).toPrecision(3));
    const nC = co2 / 44.0;
    const nH = (2 * h2o) / 18.0;
    return {
      stem: `${p.m.toFixed(2)} g of an organic compound containing carbon, hydrogen and oxygen burns completely to give ${co2} g of carbon dioxide and ${h2o} g of water. Its mass spectrum has a molecular ion peak at m/z = ${M}. [\\(A_r\\): H = 1.0, C = 12.0, O = 16.0]`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: "Find the molecular formula of the compound.",
          boxes: [
            { id: "w", label: "Amount of C / mol:", answer: { ...plain(nC), accuracy: { kind: "range", min: nC * 0.98, max: nC * 1.02 } } },
            { id: "x", label: "Amount of H / mol:", answer: { ...plain(nH), accuracy: { kind: "range", min: nH * 0.98, max: nH * 1.02 } } },
            { id: "v", label: "Molecular formula:", answer: ion(C.value) }
          ],
          rule: { kind: "final", final: "v", marks: 4, method: [{ box: "w", marks: 1 }, { box: "x", marks: 1 }] },
          markScheme: [`M1 C: ${co2} ÷ 44.0 = ${nC.toPrecision(3)} mol`, `M1 H: 2 × ${h2o} ÷ 18.0 = ${nH.toPrecision(3)} mol`, `A2 ${C.f}: O by difference (${p.m.toFixed(2)} − ${(nC * 12).toPrecision(3)} − ${nH.toPrecision(3)} g), the mole ratio, then scaled to M⁺ = ${M}`],
          explanation: `C: ${nC.toPrecision(3)} mol (${(nC * 12).toPrecision(3)} g). H: ${nH.toPrecision(3)} mol (${nH.toPrecision(3)} g). O: ${(p.m - nC * 12 - nH).toPrecision(3)} g = ${((p.m - nC * 12 - nH) / 16).toPrecision(3)} mol. Divide by the smallest to get the empirical formula, then scale so the mass is ${M}: ${C.f}.`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// MS2 · Infrared spectra
// ---------------------------------------------------------------------------

const B = {
  ohAlc: "O–H (alcohol), 3750–3200 cm⁻¹, broad",
  ohAcid: "O–H (carboxylic acid), 3300–2500 cm⁻¹, very broad",
  coAld: "C=O (aldehyde), 1740–1720 cm⁻¹",
  coKet: "C=O (ketone), 1720–1700 cm⁻¹",
  coAcid: "C=O (carboxylic acid), 1725–1700 cm⁻¹",
  coEst: "C=O (ester), 1750–1735 cm⁻¹",
  ch: "C–H (alkane), 2962–2853 cm⁻¹",
  cc: "C=C (alkene), 1669–1645 cm⁻¹",
  nh: "N–H (amine), 3500–3300 cm⁻¹"
};
const PAIRS: Array<{ a: string; b: string; only: string; inA: boolean }> = [
  { a: "propan-1-ol", b: "propanal", only: B.ohAlc, inA: true },
  { a: "propan-2-ol", b: "propanone", only: B.coKet, inA: false },
  { a: "hex-1-ene", b: "hexane", only: B.cc, inA: true },
  { a: "ethanol", b: "ethanal", only: B.coAld, inA: false },
  { a: "propanoic acid", b: "propanal", only: B.ohAcid, inA: true },
  { a: "butan-1-ol", b: "butane", only: B.ohAlc, inA: true },
  { a: "ethylamine", b: "ethane", only: B.nh, inA: true }
];
const OXID: Array<{ alc: string; prod: string; how: string; change: string }> = [
  { alc: "propan-1-ol", prod: "propanal", how: "distilled off as it forms", change: "C=O at 1740–1720 cm⁻¹ appears, and the broad alcohol O–H at 3750–3200 cm⁻¹ disappears" },
  { alc: "ethanol", prod: "ethanoic acid", how: "heated under reflux", change: "C=O at 1725–1700 cm⁻¹ appears, and the O–H becomes very broad at 3300–2500 cm⁻¹" },
  { alc: "propan-2-ol", prod: "propanone", how: "heated under reflux", change: "C=O at 1720–1700 cm⁻¹ appears, and the broad alcohol O–H at 3750–3200 cm⁻¹ disappears" },
  { alc: "butan-1-ol", prod: "butanal", how: "distilled off as it forms", change: "C=O at 1740–1720 cm⁻¹ appears, and the broad alcohol O–H at 3750–3200 cm⁻¹ disappears" },
  { alc: "butan-2-ol", prod: "butanone", how: "heated under reflux", change: "C=O at 1720–1700 cm⁻¹ appears, and the broad alcohol O–H at 3750–3200 cm⁻¹ disappears" },
  { alc: "propan-1-ol", prod: "propanoic acid", how: "heated under reflux", change: "C=O at 1725–1700 cm⁻¹ appears, and the O–H becomes very broad at 3300–2500 cm⁻¹" }
];
const CHANGES = [...new Set(OXID.map((o) => o.change))].concat(["no change: alcohols and their oxidation products have the same absorptions", "C=C at 1669–1645 cm⁻¹ appears"]);
const HARD: Array<{ name: string; bonds: string[]; vs: string; key: string; keyWrong: Array<[string, string]> }> = [
  { name: "propanoic acid", bonds: [B.ohAcid, B.coAcid, B.ch], vs: "propanal", key: "a very broad O–H absorption at 3300–2500 cm⁻¹", keyWrong: [["a C=O absorption at about 1720 cm⁻¹", "Both have C=O."], ["a C–H absorption at 2962–2853 cm⁻¹", "Both have C–H."]] },
  { name: "ethanal", bonds: [B.coAld, B.ch], vs: "ethanol", key: "a C=O absorption at 1740–1720 cm⁻¹", keyWrong: [["a broad O–H absorption at 3750–3200 cm⁻¹", "That would be ethanol."], ["a C–H absorption at 2962–2853 cm⁻¹", "Both have C–H."]] },
  { name: "butanone", bonds: [B.coKet, B.ch], vs: "butan-2-ol", key: "a C=O absorption at 1720–1700 cm⁻¹", keyWrong: [["a broad O–H absorption at 3750–3200 cm⁻¹", "That would be butan-2-ol."], ["a C–H absorption at 2962–2853 cm⁻¹", "Both have C–H."]] },
  { name: "ethyl ethanoate", bonds: [B.coEst, B.ch], vs: "ethanoic acid", key: "no broad O–H absorption at 3300–2500 cm⁻¹", keyWrong: [["a C=O absorption", "Both have C=O."], ["a C–H absorption", "Both have C–H."]] },
  { name: "propan-1-ol", bonds: [B.ohAlc, B.ch], vs: "propanal", key: "a broad O–H absorption at 3750–3200 cm⁻¹ and no C=O", keyWrong: [["a C=O absorption at 1740–1720 cm⁻¹", "That is propanal."], ["a C–H absorption", "Both have C–H."]] }
];
const ALL = [B.ohAlc, B.ohAcid, B.coAld, B.coKet, B.coAcid, B.ch, B.cc, B.nh];

type MS2 = { pr: number; o: number; h: number; v: number };

export const ms2: Pattern<MS2> = {
  pick(rng) {
    return { pr: rng.int(0, PAIRS.length - 1), o: rng.int(0, OXID.length - 1), h: rng.int(0, HARD.length - 1), v: rng.int(0, 1) };
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const P = PAIRS[p.pr];
      const yes = P.inA ? P.a : P.b;
      const no = P.inA ? P.b : P.a;
      return {
        stem: `The infrared spectra of ${P.a} and ${P.b} are compared.`,
        parts: [pickOne("a", "(a)", `Which absorption appears in the spectrum of ${yes} but not ${no}?`, P.only, ALL.filter((x) => x !== P.only && x !== B.ch).slice(0, 3).map((x) => [x, `${yes[0].toUpperCase() + yes.slice(1)} has ${P.only.split(",")[0]}; ${no} doesn't.`] as [string, string]), `${yes[0].toUpperCase() + yes.slice(1)} contains the ${P.only.split(",")[0]} bond, which ${no} lacks.`)]
      };
    }
    if (difficulty === "medium") {
      const O = OXID[p.o];
      return {
        stem: `${O.alc[0].toUpperCase() + O.alc.slice(1)} is oxidised with acidified potassium dichromate(VI), ${O.how}, to give ${O.prod}.`,
        parts: [
          pickOne("a", "(a)", "How does the infrared spectrum change from the alcohol to the product?", O.change, CHANGES.filter((c) => c !== O.change).slice(0, 3).map((c) => [c, `${O.prod[0].toUpperCase() + O.prod.slice(1)}: ${O.change}.`] as [string, string]), `${O.prod[0].toUpperCase() + O.prod.slice(1)}: ${O.change}.`),
          pickOne("b", "(b)", "What does the region of an IR spectrum below about 1500 cm⁻¹ allow you to do?", "identify the compound by matching its fingerprint region with a database", [["find the molecular mass", "That is mass spectrometry."], ["count the hydrogen atoms", "IR doesn't count atoms."], ["measure the concentration of the compound", "The fingerprint region identifies compounds."]], "The fingerprint region is unique to each compound, so it can be matched to known spectra.")
        ]
      };
    }
    const H = HARD[p.h];
    const select: SelectSpec = { type: "select", options: ALL.map((x) => ({ id: slug(x.split(",")[0].replace(/[–=]/g, (c) => (c === "=" ? " double " : " "))), text: x })), answers: H.bonds.filter((x) => ALL.includes(x)).map((x) => slug(x.split(",")[0].replace(/[–=]/g, (c) => (c === "=" ? " double " : " ")))) };
    const esterExtra = H.bonds.includes(B.coEst);
    const first: QuestionPart = esterExtra
      ? pickOne("a", "(a)", `Which C=O absorption range is expected for ${H.name}?`, "1750–1735 cm⁻¹", [["1740–1720 cm⁻¹", "That is an aldehyde."], ["1720–1700 cm⁻¹", "That is a ketone."], ["1669–1645 cm⁻¹", "That is C=C."]], "Esters absorb at 1750–1735 cm⁻¹.")
      : { id: "a", label: "(a)", stem: `Select every absorption you would expect in the infrared spectrum of ${H.name}.`, boxes: [{ id: "s", label: "Absorptions:", answer: select }], rule: { kind: "regions", box: "s", marks: 2, partial: [{ minCorrect: select.answers.length - 1, marks: 1 }] }, markScheme: [`2 marks for ${H.bonds.join("; ")} (score = right ticks − wrong ticks)`, "1 mark for a score one less"], explanation: `${H.name[0].toUpperCase() + H.name.slice(1)}: ${H.bonds.join("; ")}.` };
    return {
      stem: `A student wants to confirm that a sample is ${H.name} and not ${H.vs}.`,
      parts: [first, pickOne("b", "(b)", `Which feature of the spectrum shows it is ${H.name} rather than ${H.vs}?`, H.key, H.keyWrong, `${H.name[0].toUpperCase() + H.name.slice(1)} shows ${H.key}; ${H.vs} would not.`)]
    };
  }
};
