// Titration curves, indicators and buffers (pattern catalogue: content/ial-chemistry/analysis/patterns/titration-curves-and-buffers.md).
// Spec 4G, Unit 4. pH answers to 2 dp (± 0.01).
import type { QuestionContent } from "@/features/content/template";
import type { NumberSpec } from "@/features/marking/types";
import { calc, explain, fmt, pickOne, plain, type Pattern, type Point } from "./common";

/** Significant figures with trailing zeros kept (0.0800). */
const sg = (v: number, n = 3) => {
  const t = v.toPrecision(n);
  return t.includes("e") ? fmt(v, n) : t;
};

const ph = (v: number): NumberSpec => ({ ...plain(Number(v.toFixed(2))), accuracy: { kind: "range", min: Number(v.toFixed(2)) - 0.011, max: Number(v.toFixed(2)) + 0.011 } });
const p2 = (v: number) => v.toFixed(2);
const tex = (v: number, sf = 3) => {
  const e = Math.floor(Math.log10(Math.abs(v)));
  return e >= -2 && e <= 3 ? sg(v, sf) : `${(v / 10 ** e).toFixed(sf - 1)} \\(\\times 10^{${e}}\\)`;
};

const IND: Record<string, string> = { mo: "methyl orange (pH 3.2–4.4)", mr: "methyl red (pH 4.2–6.3)", ph: "phenolphthalein (pH 8.2–10.0)", tp: "thymolphthalein (pH 9.3–10.5)" };
const TYPES: Array<{ acid: string; base: string; vert: string; right: string; wrong: string[]; why: string }> = [
  { acid: "ethanoic acid", base: "sodium hydroxide", vert: "about pH 7 to 11", right: IND.ph, wrong: [IND.mo, IND.mr], why: "A weak acid–strong base titration has its vertical section at about pH 7–11, and phenolphthalein changes colour within it." },
  { acid: "methanoic acid", base: "potassium hydroxide", vert: "about pH 7 to 11", right: IND.ph, wrong: [IND.mo, IND.mr], why: "Weak acid–strong base: vertical section about pH 7–11, so phenolphthalein." },
  { acid: "hydrochloric acid", base: "aqueous ammonia", vert: "about pH 3 to 7", right: IND.mo, wrong: [IND.ph, IND.tp], why: "Strong acid–weak base: vertical section about pH 3–7, so methyl orange." },
  { acid: "nitric acid", base: "aqueous ammonia", vert: "about pH 3 to 7", right: IND.mo, wrong: [IND.ph, IND.tp], why: "Strong acid–weak base: vertical section about pH 3–7, so methyl orange." },
  { acid: "ethanoic acid", base: "aqueous ammonia", vert: "none", right: "no indicator is suitable", wrong: [IND.mo, IND.ph], why: "Weak acid–weak base: there is no vertical section, so no indicator gives a sharp end point." }
];
const WEAK: Array<[string, number]> = [["ethanoic acid", 1.7e-5], ["methanoic acid", 1.6e-4], ["propanoic acid", 1.3e-5], ["benzoic acid", 6.3e-5], ["chloroethanoic acid", 1.3e-3]];

type TC1 = { t: number; w: number; c: number; v: number; x: number };

export const tc1: Pattern<TC1> = {
  pick(rng) {
    return { t: rng.int(0, TYPES.length - 1), w: rng.int(0, WEAK.length - 1), c: rng.pick([0.080, 0.100, 0.120, 0.150, 0.200]), v: rng.int(180, 290) / 10, x: rng.pick([2.0, 5.0, 10.0, 15.0, 20.0]) };
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const T = TYPES[p.t];
      return {
        stem: `${T.acid[0].toUpperCase() + T.acid.slice(1)} is titrated with ${T.base}.`,
        parts: [
          pickOne("a", "(a)", "Which indicator is suitable?", T.right, T.wrong.map((w) => [w, T.why] as [string, string]).concat(T.right === "no indicator is suitable" ? [] : [["no indicator is suitable", T.why]]), T.why),
          pickOne("b", "(b)", "What must be true of a suitable indicator?", "it changes colour completely within the vertical section of the curve", [["it changes colour at exactly pH 7", "The end point needn't be at pH 7."], ["its pKa equals the pKa of the acid", "That is the half-equivalence point."], ["it changes colour gradually over many cm³", "A sharp colour change is needed."]], "Its whole colour-change range must lie within the vertical part of the curve, so it changes with one drop.")
        ]
      };
    }
    const [acid, ka] = WEAK[p.w];
    if (difficulty === "medium") {
      const cA = (p.v * 0.1) / 25.0;
      const pka = -Math.log10(ka);
      return {
        stem: `25.0 cm\\(^3\\) of ${acid} is titrated with 0.100 mol dm\\(^{-3}\\) sodium hydroxide. The equivalence point on the pH curve is at ${p.v.toFixed(1)} cm\\(^3\\).`,
        parts: [
          calc("a", "(a)", "Calculate the concentration of the acid, in mol dm\\(^{-3}\\). Give your answer to three significant figures.", { label: "Concentration:", answer: { ...plain(cA), accuracy: { kind: "sf", sf: 3 } }, errors: [] }, 2, [`M1 moles NaOH = ${p.v.toFixed(1)} × 0.100 ÷ 1000 = ${tex((p.v * 0.1) / 1000)}`, `A1 ${sg(cA)} mol dm⁻³`], `Moles NaOH = moles acid (1:1) = ${tex((p.v * 0.1) / 1000)}; ÷ 0.0250 dm³ = ${sg(cA)} mol dm⁻³.`, [{ id: "w", label: "Moles of NaOH:", answer: { ...plain((p.v * 0.1) / 1000), accuracy: { kind: "sf", sf: 3 } }, marks: 1 }]),
          calc("b", "(b)", `\\(K_a\\) for ${acid} is ${tex(ka, 2)} mol dm\\(^{-3}\\). What is the pH after ${(p.v / 2).toFixed(2)} cm\\(^3\\) of alkali has been added? Give your answer to 2 decimal places.`, { label: "pH:", answer: ph(pka), errors: [] }, 1, [`B1 ${p2(pka)} (= pKa at half-neutralisation)`], `At half-neutralisation [HA] = [A⁻], so [H⁺] = Ka and pH = pKa = ${p2(pka)}.`)
        ]
      };
    }
    const cA = p.c;
    const nA = (25.0 * cA) / 1000;
    const veq = nA / 0.1 * 1000;
    const vAdd = veq + p.x;
    const oh = (p.x * 0.1) / 1000 / ((25.0 + vAdd) / 1000);
    const pH = 14 + Math.log10(oh);
    const noTot = 14 + Math.log10((p.x * 0.1) / 1000 / (vAdd / 1000));
    return {
      stem: `25.0 cm\\(^3\\) of ${sg(cA)} mol dm\\(^{-3}\\) ${acid} is titrated with 0.100 mol dm\\(^{-3}\\) sodium hydroxide. [\\(K_w\\) = 1.00 \\(\\times 10^{-14}\\) mol\\(^2\\) dm\\(^{-6}\\)]`,
      parts: [
        calc("a", "(a)", `Calculate the pH after ${sg(vAdd)} cm\\(^3\\) of sodium hydroxide has been added. Give your answer to 2 decimal places.`, { label: "pH:", answer: ph(pH), errors: Math.abs(noTot - pH) > 0.03 ? [{ match: ph(noTot), feedback: "Divide by the total volume: acid plus alkali." }] : [] }, 3, [`M1 excess OH⁻ = ${sg(p.x)} cm³ × 0.100 ÷ 1000 = ${tex((p.x * 0.1) / 1000)} mol`, `M1 [OH⁻] = ÷ ${sg(25 + vAdd)} cm³ = ${tex(oh)} mol dm⁻³`, `A1 ${p2(pH)}`], `The acid needs ${sg(veq)} cm³, so ${sg(p.x)} cm³ is excess: ${tex((p.x * 0.1) / 1000)} mol OH⁻ in ${sg(25 + vAdd)} cm³ = ${tex(oh)} mol dm⁻³. [H⁺] = Kw ÷ [OH⁻]; pH = ${p2(pH)}.`, [{ id: "w", label: "Moles of excess OH⁻:", answer: { ...plain((p.x * 0.1) / 1000), accuracy: { kind: "sf", sf: 3 } }, marks: 1 }]),
        pickOne("b", "(b)", "Why is methyl red (pH 4.2–6.3) unsuitable for this titration?", "it changes colour before the vertical section, while the acid is still being neutralised", [["it changes colour after the equivalence point", "Its range is below the vertical section."], ["methyl red reacts with sodium hydroxide", "All indicators are weak acids; the issue is its range."], ["it has no colour change", "It does change: red to yellow."]], "For a weak acid–strong base titration the vertical section is about pH 7–11; methyl red changes at pH 4–6, during the buffer region.")
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// TC2 · Buffers
// ---------------------------------------------------------------------------

const NOT_BUFFER: Array<[string, string[]]> = [
  ["hydrochloric acid and sodium chloride", ["ethanoic acid and sodium ethanoate", "ammonia and ammonium chloride", "excess ethanoic acid and a little sodium hydroxide"]],
  ["sodium hydroxide and sodium chloride", ["methanoic acid and sodium methanoate", "ammonia and ammonium chloride", "excess ammonia and a little hydrochloric acid"]],
  ["ethanoic acid and excess sodium hydroxide", ["ethanoic acid and sodium ethanoate", "propanoic acid and sodium propanoate", "excess ethanoic acid and a little sodium hydroxide"]],
  ["nitric acid and sodium nitrate", ["ethanoic acid and potassium ethanoate", "ammonia and ammonium chloride", "benzoic acid and sodium benzoate"]],
  ["sodium ethanoate on its own", ["ethanoic acid and sodium ethanoate", "methanoic acid and sodium methanoate", "excess ethanoic acid and a little potassium hydroxide"]]
];
const SALT: Array<[string, string, number, number]> = [["ethanoic acid", "sodium ethanoate", 1.7e-5, 82.0], ["methanoic acid", "sodium methanoate", 1.6e-4, 68.0], ["propanoic acid", "sodium propanoate", 1.3e-5, 96.0], ["benzoic acid", "sodium benzoate", 6.3e-5, 144.0]];
/**
 * "X reacts with Y" with X and Y next to each other in that order, so an answer that pairs the added
 * ion with the wrong buffer component ("H+ reacts with the acid, and OH- with the salt") is never
 * awarded: anything looser is left for the second opinion.
 */
const H_SIDE = ["hydrogen ions", "hydrogen ion", "the hydrogen ions", "added hydrogen ions", "h", "h ions", "h3o", "h3o ions", "added acid", "the added acid", "acid added", "any acid", "extra acid"];
const OH_SIDE = ["hydroxide ions", "hydroxide ion", "the hydroxide ions", "added hydroxide ions", "oh", "oh ions", "added alkali", "the added alkali", "alkali added", "any alkali", "added base", "the added base", "extra alkali"];
const BASE_SIDE = ["a", "the a", "a ions", "the a ions", "conjugate base", "the conjugate base", "anion", "anions", "the anions", "the anion", "salt", "the salt", ...["ethanoate", "methanoate", "propanoate", "benzoate"].flatMap((x) => [x, `the ${x}`, `${x} ions`, `the ${x} ions`])];
const ACID_SIDE = ["ha", "the ha", "weak acid", "the weak acid", "acid molecules", "the acid molecules", "undissociated acid", "the undissociated acid", ...["ethanoic", "methanoic", "propanoic", "benzoic"].flatMap((x) => [`${x} acid`, `the ${x} acid`])];
const reactsWith = (added: string[], part: string[]) =>
  [
    ...added.flatMap((a) => part.flatMap((p) => [`${a} react* with ${p}`, `${a} combine* with ${p}`, `${a} * react* with ${p}`, `${a} are removed by ${p}`, `${a} is removed by ${p}`, `${a} are neutralised by ${p}`, `${a} is neutralised by ${p}`])),
    ...part.flatMap((p) => added.flatMap((a) => [`${p} react* with ${a}`, `${p} remove* ${a}`, `${p} remove* the ${a}`, `${p} * react* with ${a}`, `${p} neutralise* ${a}`, `${p} neutralise* the ${a}`]))
  ].join("|") + (added === H_SIDE ? "|a h ha|h a ha" : "|ha oh a h2o|oh ha a h2o|ha oh h2o a|oh ha h2o a");

const HOW: Point[] = [
  { id: "acid", text: "Added hydrogen ions react with the conjugate base (A⁻) to form HA", accept: [[reactsWith(H_SIDE, BASE_SIDE)]] },
  { id: "base", text: "Added hydroxide ions react with the weak acid (HA) to form A⁻ and water", accept: [[reactsWith(OH_SIDE, ACID_SIDE)]] },
  { id: "ratio", text: "There are large amounts of HA and A⁻, so the ratio [HA]/[A⁻] hardly changes and the pH stays nearly constant", accept: [["large|reservoir|high concentration*|plenty|great amount*", "ha|a-|acid|conjugate base|both|salt|ions"], ["ratio", "hardly|barely|little|almost|approximately|slightly|roughly|nearly|stays about|remains about"]], reject: [["ph stays exactly|ph does not change at all|ph doesnt change at all|changes a lot|changes greatly|large change|changes significantly|changes a great deal"]] }
];

type TC2 = { n: number; s: number; ca: number; cs: number; v: number; tgt: number; q: number; na: number; nb: number };

export const tc2: Pattern<TC2> = {
  pick(rng) {
    return { n: rng.int(0, NOT_BUFFER.length - 1), s: rng.int(0, SALT.length - 1), ca: rng.pick([0.050, 0.10, 0.15, 0.20, 0.25, 0.30]), cs: rng.pick([0.050, 0.10, 0.15, 0.20, 0.25, 0.40]), v: rng.pick([100, 250, 500]), tgt: rng.int(-6, 6) / 10, q: rng.int(0, 2), na: rng.pick([20, 25, 30, 40, 50]), nb: rng.pick([5, 10, 12, 15]) };
  },
  accept(p, difficulty) {
    if (difficulty === "medium") return p.ca !== p.cs;
    if (difficulty === "hard" && p.q === 1) return p.na * 0.2 > p.nb * 0.1 + 0.5;
    return true;
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const [no, yes] = NOT_BUFFER[p.n];
      return {
        stem: "A buffer solution resists changes in pH when small amounts of acid or alkali are added.",
        parts: [
          pickOne("a", "(a)", "Which mixture is not a buffer?", no, yes.map((y) => [y, "A weak acid with its conjugate base (or a weak base with its conjugate acid) is a buffer, including a partly neutralised weak acid."] as [string, string]), `${no[0].toUpperCase() + no.slice(1)} doesn't contain a weak acid and its conjugate base together in reasonable amounts.`),
          pickOne("b", "(b)", "In an ethanoic acid–sodium ethanoate buffer, which reaction removes added acid?", "CH₃COO⁻ + H⁺ → CH₃COOH", [["CH₃COOH + OH⁻ → CH₃COO⁻ + H₂O", "That removes added alkali."], ["CH₃COOH → CH₃COO⁻ + H⁺", "That releases H⁺."], ["Na⁺ + OH⁻ → NaOH", "Sodium ions are spectators."]], "The conjugate base, ethanoate, takes up added H⁺.")
        ]
      };
    }
    const [acid, salt, ka, Ms] = SALT[p.s];
    const pka = -Math.log10(ka);
    if (difficulty === "medium") {
      const h = (ka * p.ca) / p.cs;
      const pH = -Math.log10(h);
      return {
        stem: `A buffer contains ${sg(p.ca)} mol dm\\(^{-3}\\) ${acid} and ${sg(p.cs)} mol dm\\(^{-3}\\) ${salt}. \\(K_a\\) = ${tex(ka, 2)} mol dm\\(^{-3}\\).`,
        parts: [calc("a", "(a)", "Calculate the pH of the buffer, to 2 decimal places.", { label: "pH:", answer: ph(pH), errors: [{ match: ph(-Math.log10((ka * p.cs) / p.ca)), feedback: "[H⁺] = Ka × [HA] ÷ [A⁻]: the acid goes on top." }, { match: ph(-Math.log10(Math.sqrt(ka * p.ca))), feedback: "That is the pH of the acid alone; the salt provides A⁻." }] }, 2, [`M1 [H⁺] = Ka × [HA]/[A⁻] = ${tex(h)}`, `A1 ${p2(pH)}`], `[H⁺] = ${tex(ka, 2)} × ${sg(p.ca)} ÷ ${sg(p.cs)} = ${tex(h)}; pH = ${p2(pH)}.`, [{ id: "w", label: "[H⁺] / mol dm\\(^{-3}\\):", answer: { ...plain(h), accuracy: { kind: "sf", sf: 3 } }, marks: 1 }])]
      };
    }
    if (p.q === 0) {
      const target = Number((pka + p.tgt).toFixed(2));
      const ratio = 10 ** (target - pka);
      const nSalt = (ratio * p.ca * p.v) / 1000;
      const mass = nSalt * Ms;
      return {
        stem: `A student wants a buffer of pH ${target.toFixed(2)} by dissolving ${salt} (\\(M_r\\) = ${Ms}) in ${p.v} cm\\(^3\\) of ${sg(p.ca)} mol dm\\(^{-3}\\) ${acid}. \\(K_a\\) = ${tex(ka, 2)} mol dm\\(^{-3}\\). Assume the volume doesn't change.`,
        parts: [calc("a", "(a)", `Calculate the mass of ${salt} needed, in g. Give your answer to three significant figures.`, { label: "Mass / g:", answer: { ...plain(mass), accuracy: { kind: "range", min: mass * 0.985, max: mass * 1.015 } }, errors: [] }, 4, [`M1 [H⁺] = \\(10^{-${target.toFixed(2)}}\\) = ${tex(10 ** -target)}`, `M1 [A⁻] = Ka × [HA] ÷ [H⁺] = ${tex(ratio * p.ca)} mol dm⁻³`, `M1 moles = × ${p.v / 1000} dm³ = ${tex(nSalt)}`, `A1 ${sg(mass)} g`], `[H⁺] = ${tex(10 ** -target)}; [A⁻] = ${tex(ka, 2)} × ${sg(p.ca)} ÷ ${tex(10 ** -target)} = ${tex(ratio * p.ca)} mol dm⁻³; moles = ${tex(nSalt)}; mass = × ${Ms} = ${sg(mass)} g.`, [{ id: "w", label: "[A⁻] needed / mol dm\\(^{-3}\\):", answer: { ...plain(ratio * p.ca), accuracy: { kind: "range", min: ratio * p.ca * 0.985, max: ratio * p.ca * 1.015 } }, marks: 2 }])]
      };
    }
    if (p.q === 1) {
      const nHA0 = (p.na * 0.2) / 1000;
      const nOH = (p.nb * 0.1) / 1000;
      const h = (ka * (nHA0 - nOH)) / nOH;
      const pH = -Math.log10(h);
      return {
        stem: `${p.na} cm\\(^3\\) of 0.200 mol dm\\(^{-3}\\) ${acid} is mixed with ${p.nb} cm\\(^3\\) of 0.100 mol dm\\(^{-3}\\) sodium hydroxide. \\(K_a\\) = ${tex(ka, 2)} mol dm\\(^{-3}\\).`,
        parts: [calc("a", "(a)", "Calculate the pH of the buffer formed, to 2 decimal places.", { label: "pH:", answer: ph(pH), errors: [{ match: ph(-Math.log10((ka * nHA0) / nOH)), feedback: "Subtract the acid used up by the hydroxide." }] }, 3, [`M1 moles HA left = ${tex(nHA0)} − ${tex(nOH)} = ${tex(nHA0 - nOH)}; moles A⁻ = ${tex(nOH)}`, "M1 [H⁺] = Ka × n(HA) ÷ n(A⁻) (the volume cancels)", `A1 ${p2(pH)}`], `HA left: ${tex(nHA0 - nOH)} mol; A⁻ formed: ${tex(nOH)} mol. [H⁺] = ${tex(ka, 2)} × ${tex(nHA0 - nOH)} ÷ ${tex(nOH)} = ${tex(h)}; pH = ${p2(pH)}.`, [{ id: "w", label: "Moles of HA left:", answer: { ...plain(nHA0 - nOH), accuracy: { kind: "sf", sf: 3 } }, marks: 1 }])]
      };
    }
    return {
      stem: `A buffer is made from ${acid} and ${salt}.`,
      parts: [explain("a", "(a)", "Explain how the buffer keeps the pH nearly constant when small amounts of acid or alkali are added.", HOW, 3, "Added H⁺ reacts with the conjugate base A⁻ to form HA; added OH⁻ reacts with HA to form A⁻ and water. Because there are large amounts of both, the ratio [HA]/[A⁻] hardly changes, so the pH stays nearly constant.")]
    };
  }
};
