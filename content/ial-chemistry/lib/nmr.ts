// Mass spectra, NMR and chromatography (pattern catalogue: content/ial-chemistry/analysis/patterns/spectroscopy-and-chromatography.md).
// Spec 4K, Unit 4. Spectra are described in words; chemical shifts need the Data Booklet and are not asked.
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import type { ChemFormulaSpec, NumberSpec, SelectSpec } from "@/features/marking/types";
import { calc, pickOne, plain, type Pattern } from "./common";

const ion = (value: string): ChemFormulaSpec => ({ type: "chem-formula", value, match: "composition" });

// ---------------------------------------------------------------------------
// SC1 · Fragments
// ---------------------------------------------------------------------------

const KET: Array<{ name: string; f: string; a: [number, string, string]; b: [number, string, string] }> = [
  { name: "butanone", f: "CH₃COCH₂CH₃", a: [43, "CH3CO+", "CH₃CO⁺"], b: [57, "C2H5CO+", "C₂H₅CO⁺"] },
  { name: "pentan-3-one", f: "CH₃CH₂COCH₂CH₃", a: [57, "C2H5CO+", "C₂H₅CO⁺"], b: [29, "C2H5+", "C₂H₅⁺"] },
  { name: "hexan-3-one", f: "CH₃CH₂COCH₂CH₂CH₃", a: [57, "C2H5CO+", "C₂H₅CO⁺"], b: [71, "C3H7CO+", "C₃H₇CO⁺"] },
  { name: "propanone", f: "CH₃COCH₃", a: [43, "CH3CO+", "CH₃CO⁺"], b: [15, "CH3+", "CH₃⁺"] },
  { name: "3-methylbutan-2-one", f: "CH₃COCH(CH₃)₂", a: [43, "CH3CO+", "CH₃CO⁺"], b: [71, "C3H7CO+", "(CH₃)₂CHCO⁺"] },
  { name: "heptan-4-one", f: "CH₃CH₂CH₂COCH₂CH₂CH₃", a: [71, "C3H7CO+", "C₃H₇CO⁺"], b: [43, "C3H7+", "C₃H₇⁺"] },
  { name: "hexan-2-one", f: "CH₃COCH₂CH₂CH₂CH₃", a: [43, "CH3CO+", "CH₃CO⁺"], b: [85, "C4H9CO+", "C₄H₉CO⁺"] },
  { name: "4-methylpentan-2-one", f: "CH₃COCH₂CH(CH₃)₂", a: [43, "CH3CO+", "CH₃CO⁺"], b: [85, "C4H9CO+", "(CH₃)₂CHCH₂CO⁺"] },
  { name: "octan-4-one", f: "CH₃CH₂CH₂COCH₂CH₂CH₂CH₃", a: [71, "C3H7CO+", "C₃H₇CO⁺"], b: [85, "C4H9CO+", "C₄H₉CO⁺"] }
];
const fragPart = (id: string, label: string, mz: number, value: string, shown: string, name: string): QuestionPart => ({
  id, label, stem: `Give the formula of the ion responsible for the peak at m/z = ${mz} in the mass spectrum of ${name}. Include its charge.`,
  boxes: [{ id: "f", label: "Ion:", answer: ion(value) }], rule: { kind: "all", marks: 1 }, markScheme: [`B1 ${shown}`], explanation: `m/z ${mz} is ${shown}: only positive ions are detected.`
});

type SC1 = { k: number; q: number };

export const sc1: Pattern<SC1> = {
  pick(rng) {
    return { k: rng.int(0, KET.length - 1), q: rng.int(0, 1) };
  },
  build(p, difficulty): QuestionContent {
    const K = KET[p.k];
    const stem = `The ketone ${K.name}, ${K.f}, is analysed by mass spectrometry.`;
    if (difficulty === "easy") {
      const [mz, v, sh] = p.q ? K.b : K.a;
      return { stem, parts: [fragPart("a", "(a)", mz, v, sh, K.name), pickOne("b", "(b)", "Why does the uncharged part of the fragmentation not give a peak?", "only ions are deflected and detected; the radical is uncharged", [["it is too heavy", "Mass isn't the reason."], ["it decomposes completely", "It is uncharged, so not detected."], ["it reacts with the detector", "It is uncharged, so not detected."]], "The molecular ion splits into an ion and a radical; only the ion is detected.")] };
    }
    if (difficulty === "medium") {
      const [ma, , sa] = K.a;
      const [mb, , sb] = K.b;
      return {
        stem: `${stem} The molecular ion breaks either side of the C=O group.`,
        parts: [
          calc("a", "(a)", "Give the m/z value of the acylium ion (R–C≡O⁺) with the smaller R group.", { label: "m/z:", answer: plain(Math.min(...[K.a, K.b].filter(([, v]) => v.includes("CO")).map(([m]) => m))), errors: [] }, 1, [`B1 ${Math.min(...[K.a, K.b].filter(([, v]) => v.includes("CO")).map(([m]) => m))}`], `Peaks at ${ma} (${sa}) and ${mb} (${sb}).`),
          p.q
            ? calc("b", "(b)", "At what m/z is the small M+1 peak, caused by ¹³C?", { label: "m/z:", answer: plain(molar(K.name) + 1), errors: [{ match: plain(molar(K.name)), feedback: "That is M⁺; the ¹³C peak is one higher." }] }, 1, [`B1 ${molar(K.name) + 1}`], `M⁺ is at ${molar(K.name)}, so the ¹³C peak is at ${molar(K.name) + 1}.`)
            : calc("b", "(b)", "What is the m/z of the molecular ion?", { label: "m/z:", answer: plain(molar(K.name)), errors: [] }, 1, [`B1 ${molar(K.name)}`], `M⁺ is at the Mr of ${K.name}, ${molar(K.name)}.`)
        ]
      };
    }
    const [mz, v, sh] = p.q ? K.a : K.b;
    return { stem, parts: [fragPart("a", "(a)", mz, v, sh, K.name), pickOne("b", "(b)", "Which equation shows how this fragment forms?", "M⁺• → fragment ion⁺ + radical•", [["M → fragment ion⁺ + radical• + e⁻", "Fragmentation is of the molecular ion, already charged."], ["M⁺• → fragment ion⁺ + ion⁺", "Only one fragment keeps the charge."], ["M⁺• + e⁻ → fragment ion + radical", "Electrons aren't added."]], "The molecular ion M⁺• splits into a positive ion (detected) and a radical (not detected).")] };
  }
};
function molar(name: string): number {
  return ({ butanone: 72, "pentan-3-one": 86, "hexan-3-one": 100, propanone: 58, "3-methylbutan-2-one": 86, "heptan-4-one": 114, "hexan-2-one": 100, "4-methylpentan-2-one": 100, "octan-4-one": 128 } as Record<string, number>)[name];
}

// ---------------------------------------------------------------------------
// SC2 · NMR
// ---------------------------------------------------------------------------

type Env = [number, string, string]; // H count, group, splitting
const NMR: Array<{ name: string; f: string; c: number; h: Env[] }> = [
  { name: "ethanol", f: "CH₃CH₂OH", c: 2, h: [[3, "CH₃", "triplet"], [2, "CH₂", "quartet"], [1, "OH", "singlet"]] },
  { name: "propan-2-ol", f: "(CH₃)₂CHOH", c: 2, h: [[6, "CH₃", "doublet"], [1, "CH", "septet"], [1, "OH", "singlet"]] },
  { name: "propanone", f: "CH₃COCH₃", c: 2, h: [[6, "CH₃", "singlet"]] },
  { name: "butanone", f: "CH₃COCH₂CH₃", c: 4, h: [[3, "CH₃CO", "singlet"], [2, "CH₂", "quartet"], [3, "CH₃ of the ethyl group", "triplet"]] },
  { name: "pentan-3-one", f: "CH₃CH₂COCH₂CH₃", c: 3, h: [[6, "CH₃", "triplet"], [4, "CH₂", "quartet"]] },
  { name: "ethyl ethanoate", f: "CH₃COOCH₂CH₃", c: 4, h: [[3, "CH₃CO", "singlet"], [2, "OCH₂", "quartet"], [3, "CH₃ of the ethyl group", "triplet"]] },
  { name: "methyl propanoate", f: "CH₃CH₂COOCH₃", c: 4, h: [[3, "CH₃ of the ethyl group", "triplet"], [2, "CH₂", "quartet"], [3, "OCH₃", "singlet"]] },
  { name: "2-methylpropan-2-ol", f: "(CH₃)₃COH", c: 2, h: [[9, "CH₃", "singlet"], [1, "OH", "singlet"]] },
  { name: "chloroethane", f: "CH₃CH₂Cl", c: 2, h: [[3, "CH₃", "triplet"], [2, "CH₂", "quartet"]] },
  { name: "2-chloropropane", f: "(CH₃)₂CHCl", c: 2, h: [[6, "CH₃", "doublet"], [1, "CH", "septet"]] },
  { name: "1-chloropropane", f: "CH₃CH₂CH₂Cl", c: 3, h: [[3, "CH₃", "triplet"], [2, "CH₂ in the middle", "sextet"], [2, "CH₂Cl", "triplet"]] },
  { name: "ethanoic acid", f: "CH₃COOH", c: 2, h: [[3, "CH₃", "singlet"], [1, "COOH", "singlet"]] },
  { name: "pentan-2-one", f: "CH₃COCH₂CH₂CH₃", c: 5, h: [[3, "CH₃CO", "singlet"], [2, "COCH₂", "triplet"], [2, "CH₂ next to CH₃", "sextet"], [3, "CH₃ at the end of the chain", "triplet"]] },
  { name: "propanoic acid", f: "CH₃CH₂COOH", c: 3, h: [[3, "CH₃", "triplet"], [2, "CH₂", "quartet"], [1, "COOH", "singlet"]] }
];
const PAIRS: Array<[number, number]> = [[3, 4], [5, 6], [8, 9], [9, 10], [0, 11], [4, 12], [2, 3], [13, 6]];
const ratio = (h: Env[]) => h.map(([n]) => n).join(":");
const SPLITS = ["singlet", "doublet", "triplet", "quartet", "sextet", "septet"];

type SC2 = { a: number; b: number; e: number; pr: number };

export const sc2: Pattern<SC2> = {
  pick(rng) {
    return { a: rng.int(0, NMR.length - 1), b: rng.int(0, NMR.length - 1), e: rng.int(0, 3), pr: rng.int(0, PAIRS.length - 1) };
  },
  accept(p, difficulty) {
    if (difficulty === "easy") return p.a !== p.b;
    if (difficulty === "medium") return NMR[p.a].h.length > 1;
    return NMR[p.a].h.length > 1;
  },
  build(p, difficulty): QuestionContent {
    const A = NMR[p.a];
    if (difficulty === "easy") {
      const B = NMR[p.b];
      const cPart = (id: string, label: string, X: typeof A) => calc(id, label, `How many peaks are there in the ¹³C NMR spectrum of ${X.name}, ${X.f}?`, { label: "Peaks:", answer: plain(X.c), errors: [] }, 1, [`B1 ${X.c}`], `${X.name[0].toUpperCase() + X.name.slice(1)} has ${X.c} carbon environments.`);
      return { stem: "Each carbon environment gives one peak in a ¹³C NMR spectrum.", parts: [cPart("a", "(a)", A), cPart("b", "(b)", B)] };
    }
    if (difficulty === "medium") {
      const right = ratio(A.h);
      const wrongs: Array<[string, string]> = [];
      const flat = A.h.map(() => "1").join(":");
      if (flat !== right) wrongs.push([flat, "The areas are in the ratio of the numbers of H atoms in each environment."]);
      const cc = A.h.map(([n]) => String(n === 1 ? 1 : n === 2 ? 2 : 3)).join(":");
      if (cc !== right && !wrongs.some(([w]) => w === cc)) wrongs.push([cc, "Count every H in equivalent groups."]);
      const rev = [...A.h].reverse().map(([n]) => n).join(":");
      if (rev !== right && !wrongs.some(([w]) => w === rev)) wrongs.push([`${A.h.length + 1} peaks`, "Count the H environments."]);
      else wrongs.push([`${A.h.length + 1} peaks`, "Count the H environments."]);
      return {
        stem: `${A.name[0].toUpperCase() + A.name.slice(1)} is ${A.f}.`,
        parts: [
          calc("a", "(a)", "How many peaks are there in its low-resolution ¹H NMR spectrum?", { label: "Peaks:", answer: plain(A.h.length), errors: [] }, 1, [`B1 ${A.h.length}`], `${A.h.length} hydrogen environments: ${A.h.map(([n, g]) => `${g} (${n}H)`).join(", ")}.`),
          pickOne("b", "(b)", "What is the ratio of the peak areas?", right, wrongs.slice(0, 3), `Areas are proportional to the numbers of H: ${A.h.map(([n, g]) => `${g} ${n}`).join(", ")}.`)
        ]
      };
    }
    const [n, g, split] = A.h[p.e % A.h.length];
    const [i, j] = PAIRS[p.pr];
    const X = NMR[i];
    const Y = NMR[j];
    const fewer = X.h.length === Y.h.length ? null : X.h.length < Y.h.length ? X : Y;
    return {
      stem: `${A.name[0].toUpperCase() + A.name.slice(1)}, ${A.f}, is analysed by high-resolution ¹H NMR. Ignore any coupling to the H of an OH group.`,
      parts: [
        pickOne("a", "(a)", `What is the splitting pattern of the peak for the ${g} protons (${n}H)?`, split, SPLITS.filter((s) => s !== split).slice(0, 3).map((s) => [s, "Use the n + 1 rule: count the H atoms on the neighbouring carbon(s)."] as [string, string]), `The ${g} peak is a ${split}: n + 1 rule with the H on neighbouring carbons${g === "OH" || g === "COOH" ? " (OH protons don't couple here)" : ""}.`),
        fewer
          ? pickOne("b", "(b)", `${X.name[0].toUpperCase() + X.name.slice(1)} (${X.f}) and ${Y.name} (${Y.f}) are compared. Which has fewer peaks in its ¹H NMR spectrum?`, fewer.name, [[fewer === X ? Y.name : X.name, `It has ${(fewer === X ? Y : X).h.length} environments.`], ["they have the same number", `${X.h.length} vs ${Y.h.length}.`]], `${X.name}: ${X.h.length} environments; ${Y.name}: ${Y.h.length}.`)
          : pickOne("b", "(b)", `${X.name[0].toUpperCase() + X.name.slice(1)} (${X.f}) and ${Y.name} (${Y.f}) have the same number of ¹H peaks. Which feature tells them apart?`, X.h.map(([, , s]) => s).sort().join(",") === Y.h.map(([, , s]) => s).sort().join(",") ? "the chemical shifts of the peaks" : "the splitting patterns of the peaks", [[X.h.map(([, , s]) => s).sort().join(",") === Y.h.map(([, , s]) => s).sort().join(",") ? "the splitting patterns of the peaks" : "the chemical shifts of the peaks", "Look at what differs between the two spectra."], ["the number of peaks", "That is the same."], ["the total peak area", "Total area is the same proportion of H."]], `${X.name}: ${X.h.map(([c, gg, s]) => `${gg} ${c}H ${s}`).join(", ")}; ${Y.name}: ${Y.h.map(([c, gg, s]) => `${gg} ${c}H ${s}`).join(", ")}.`)
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// SC3 · Chromatography
// ---------------------------------------------------------------------------

const REF: Array<[string, number]> = [["A", 0.15], ["B", 0.32], ["C", 0.48], ["D", 0.61], ["E", 0.77], ["F", 0.88]];
const RETAIN: Array<[string, string, string, string]> = [
  ["ethanol", "ethane", "ethanol", "it is polar (hydrogen bonds) so it interacts more strongly with the polar stationary phase"],
  ["propanone", "propane", "propanone", "it is polar, so it is held more strongly by the polar stationary phase"],
  ["ethanoic acid", "ethyl ethanoate", "ethanoic acid", "it can hydrogen bond, so it interacts more strongly with the polar stationary phase"],
  ["butan-1-ol", "butane", "butan-1-ol", "it is polar (hydrogen bonds) so it interacts more strongly with the polar stationary phase"],
  ["chloroethane", "ethane", "chloroethane", "it is polar, so it is held more strongly by the polar stationary phase"]
];

type SC3 = { s: number; d: number; sp: number[]; r: number; q: number };

export const sc3: Pattern<SC3> = {
  pick(rng) {
    const idx = [0, 1, 2, 3, 4, 5].sort(() => rng.next() - 0.5).slice(0, rng.int(2, 3));
    return { s: rng.int(60, 95) / 10, d: rng.int(10, 85) / 100, sp: idx, r: rng.int(0, RETAIN.length - 1), q: rng.int(0, 1) };
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const spot = Number((p.s * p.d).toFixed(1));
      const rf = spot / p.s;
      return {
        stem: `In thin-layer chromatography, the solvent front moves ${p.s.toFixed(1)} cm from the base line and a spot moves ${spot.toFixed(1)} cm.`,
        parts: [
          calc("a", "(a)", "Calculate the Rf value, to 2 decimal places.", { label: "Rf:", answer: { ...plain(Number(rf.toFixed(2))), accuracy: { kind: "range", min: rf - 0.011, max: rf + 0.011 } } as NumberSpec, errors: [{ match: { ...plain(Number((p.s / spot).toFixed(2))), accuracy: { kind: "range", min: p.s / spot - 0.011, max: p.s / spot + 0.011 } }, feedback: "Rf = distance moved by the spot ÷ distance moved by the solvent (always less than 1)." }] }, 1, [`B1 ${rf.toFixed(2)}`], `Rf = ${spot.toFixed(1)} ÷ ${p.s.toFixed(1)} = ${rf.toFixed(2)}.`),
          pickOne("b", "(b)", "Why is the base line drawn in pencil?", "pencil (graphite) doesn't dissolve in the solvent and move up the plate", [["pencil marks are easier to see under UV light", "The point is that ink would dissolve and run."], ["pencil reacts with the stationary phase", "Graphite is unreactive and insoluble."], ["ink is too expensive", "Ink would dissolve and separate."]], "Ink would dissolve in the solvent and give its own spots.")
        ]
      };
    }
    if (difficulty === "medium") {
      const present = p.sp.map((i) => REF[i]);
      const front = 10.0;
      const select: SelectSpec = { type: "select", options: REF.map(([n, rf]) => ({ id: n.toLowerCase(), text: `${n} (Rf ${rf.toFixed(2)})` })), answers: present.map(([n]) => n.toLowerCase()) };
      return {
        stem: `A mixture is run on a TLC plate with the solvent front at ${front.toFixed(1)} cm. Its spots are at ${present.map(([, rf]) => (rf * front).toFixed(1)).sort().join(" cm, ")} cm from the base line. Reference Rf values in the same solvent are listed.`,
        parts: [{ id: "a", label: "(a)", stem: "Select every substance present in the mixture.", boxes: [{ id: "s", label: "Substances:", answer: select }], rule: { kind: "regions", box: "s", marks: 2, partial: [{ minCorrect: present.length - 1, marks: 1 }] }, markScheme: [`2 marks for ${present.map(([n]) => n).join(", ")} (score = right ticks − wrong ticks)`, "1 mark for a score one less"], explanation: `Rf of the spots: ${present.map(([n, rf]) => `${rf.toFixed(2)} (${n})`).join(", ")}.` }]
      };
    }
    const [a, b, right, why] = RETAIN[p.r];
    return {
      stem: `A mixture of ${a} and ${b} is separated by gas chromatography on a column with a polar stationary phase.`,
      parts: [
        pickOne("a", "(a)", "Which compound has the longer retention time?", right, [[right === a ? b : a, "The more polar compound is held back by the polar stationary phase."]], `${right[0].toUpperCase() + right.slice(1)}: ${why}.`),
        p.q
          ? pickOne("b", "(b)", "What is the mobile phase in gas chromatography?", "an unreactive carrier gas such as nitrogen or helium", [["the liquid coating the column", "That is the stationary phase."], ["the sample itself", "The sample is carried by the mobile phase."], ["air", "Oxygen could react; an inert gas is used."]], "An inert carrier gas carries the vapour through the column.")
          : pickOne("b", "(b)", "Why is gas chromatography often combined with mass spectrometry?", "each separated component can then be identified from its mass spectrum", [["mass spectrometry separates the mixture better", "GC separates; MS identifies."], ["the mass spectrometer heats the column", "It analyses what leaves the column."], ["it makes the retention times shorter", "MS doesn't affect retention."]], "GC separates; MS gives each component's mass spectrum for identification.")
      ]
    };
  }
};
