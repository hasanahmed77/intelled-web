// Cosmology and red-shift (pattern catalogue: content/physics/analysis/patterns/cosmology.md).
// Physics-only content (spec 8E), so Paper 2 only. The red-shift formula is given.
// Not asked: reading spectra or drawing a line of best fit on a Hubble-style graph
// (CO4: C-6, M-18); wavelengths and speeds are given as numbers.
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import type { TickTableSpec } from "@/features/marking/types";
import { choice, fmt, qty, sig, written, type Pattern, type Point } from "./common";

/** a × 10^n in standard form, as LaTeX content */
function std(x: number, sf = 3): string {
  const n = Math.floor(Math.log10(Math.abs(x)) + 1e-9);
  return `${fmt(sig(x / 10 ** n, sf))} \\times 10^{${n}}`;
}

const REDSHIFT = "\\(\\frac{\\lambda - \\lambda_0}{\\lambda_0} = \\frac{\\Delta\\lambda}{\\lambda_0} = \\frac{v}{c}\\)";
const C = 3e8;

// ---------------------------------------------------------------------------
// CO1 · Red-shift
// ---------------------------------------------------------------------------

const DESCRIBE: Point[] = [
  { id: "longer", text: "The light's wavelength is increased (stretched) / its frequency is decreased", accept: [["wavelength", "increas*|longer|stretch*|bigger|greater"], ["frequency", "decreas*|lower|smaller|less"]] },
  { id: "red", text: "so the spectral lines shift towards the red end of the spectrum", accept: [["shift*|move*|towards|toward", "red end|red part|red side|red"]], reject: [["turns red|becomes red|goes red|looks red"]] },
  { id: "moving", text: "because the galaxy is moving away from us", accept: [["moving away|receding|recede*|travelling away|going away|further away|away from"]] }
];

const cap = (t: string) => t[0].toUpperCase() + t.slice(1);

type CO1 = { near: number; far: number; k: number };

const GALAXIES = ["P", "Q", "R", "S", "T", "U", "V", "W"].map((x) => `galaxy ${x}`);

export const co1: Pattern<CO1> = {
  pick(rng) {
    const [near, far] = rng.shuffle(GALAXIES.map((_, i) => i)).slice(0, 2);
    return { near, far, k: rng.int(2, 9) };
  },
  build(p, difficulty): QuestionContent {
    const N = GALAXIES[p.near];
    const F = GALAXIES[p.far];
    const describe: QuestionPart = {
      id: "a",
      label: "(a)",
      stem: "Describe what is meant by red-shift.",
      boxes: [{ id: "x", label: "Answer:", answer: written(DESCRIBE, "The light's wavelength is increased. So the spectral lines shift towards the red end of the spectrum. This is because the galaxy is moving away from us.") }],
      rule: { kind: "points", box: "x", marks: 2 },
      markScheme: ["Any two from:", ...DESCRIBE.map((pt) => `B1 ${pt.text}`), "Do not credit “the light turns red”."],
      explanation: "Light from a receding galaxy is stretched: longer wavelength, lower frequency, so its spectral lines move towards the red end."
    };
    return {
      stem: `${cap(F)} is about ${p.k} times further from Earth than ${N}.`,
      parts: [
        describe,
        {
          id: "b",
          label: "(b)",
          stem: `How does the red-shift of light from ${F} compare with that from ${N}?`,
          boxes: [
            {
              id: "c",
              label: "Answer:",
              answer: choice("greater", [
                { id: "greater", text: `${cap(F)} has a greater red-shift` },
                { id: "smaller", text: `${cap(F)} has a smaller red-shift`, feedback: "More distant galaxies are moving away faster, so their red-shift is greater." },
                { id: "same", text: "the red-shifts are the same", feedback: "Red-shift increases with distance." }
              ])
            }
          ],
          rule: { kind: "all", marks: 1 },
          markScheme: ["B1 greater red-shift"],
          explanation: "Red-shift increases with distance: further galaxies are receding faster."
        },
        ...(difficulty === "medium"
          ? [
              {
                id: "c",
                label: "(c)",
                stem: `What does this tell us about the speed of ${F}?`,
                boxes: [
                  {
                    id: "y",
                    label: "Answer:",
                    answer: written([{ id: "faster", text: `${cap(F)} is moving away faster than ${N}`, accept: [["faster|quicker|greater speed|higher speed|greater velocity|higher velocity|more quickly"]] }], `${cap(F)} is moving away faster than ${N}.`)
                  }
                ],
                rule: { kind: "points" as const, box: "y", marks: 1 },
                markScheme: [`B1 ${cap(F)} is moving away faster`],
                explanation: "A greater red-shift means a greater speed of recession."
              }
            ]
          : [])
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// CO2 · Δλ/λ₀ = v/c
// ---------------------------------------------------------------------------

const LINES = [
  { name: "a hydrogen line", l0: 656.3 },
  { name: "another hydrogen line", l0: 486.1 },
  { name: "a calcium line", l0: 393.4 },
  { name: "a sodium line", l0: 589.0 },
  { name: "a magnesium line", l0: 518.4 }
];

type CO2 = { line: number; vKm: number };

export const co2: Pattern<CO2> = {
  pick(rng) {
    return { line: rng.int(0, LINES.length - 1), vKm: rng.int(8, 120) * 250 };
  },
  build(p, difficulty): QuestionContent {
    const L = LINES[p.line];
    const v = p.vKm * 1000;
    const dl = (L.l0 * v) / C;
    const obs = L.l0 + dl;
    const given = `${REDSHIFT}, where c = \\(3.0 \\times 10^{8}\\) m/s.`;
    if (difficulty === "medium") {
      const obsR = Math.round(obs * 10) / 10;
      const vR = ((obsR - L.l0) / L.l0) * C;
      return {
        stem: `In the laboratory, ${L.name} has a wavelength of ${L.l0.toFixed(1)} nm. In light from a distant galaxy, the same line is at ${obsR.toFixed(1)} nm. ${given}`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "Calculate the speed at which the galaxy is moving away from Earth.",
            boxes: [
              { id: "d", label: "Change in wavelength (nm):", answer: qty(obsR - L.l0, ["nm"], { sf: 3 }) },
              {
                id: "v",
                label: "Speed:",
                answer: { ...qty(vR, ["m/s"], { sf: 2 }), unit: { accept: ["m/s", "km/s"] } },
                commonErrors: [{ match: qty(((obsR - L.l0) / obsR) * C, ["m/s"], { sf: 2, pot: false }), feedback: "Divide by the wavelength measured in the laboratory (λ₀), not the observed one." }].filter((e) => sig(((obsR - L.l0) / obsR) * C, 2) !== sig(vR, 2))
              }
            ],
            rule: { kind: "final", final: "v", marks: 3, method: [{ box: "d", marks: 1 }] },
            markScheme: [`M1 for Δλ = ${obsR.toFixed(1)} − ${L.l0.toFixed(1)} = ${fmt(sig(obsR - L.l0, 3))} nm (the change box)`, `M1 for \\(v = \\frac{${fmt(sig(obsR - L.l0, 3))}}{${L.l0.toFixed(1)}} \\times 3.0 \\times 10^{8}\\)`, `A1 for \\(${std(vR, 2)}\\) m/s`],
            explanation: `\\(v = \\frac{\\Delta\\lambda}{\\lambda_0} c = \\frac{${fmt(sig(obsR - L.l0, 3))}}{${L.l0.toFixed(1)}} \\times 3.0 \\times 10^{8} = ${std(vR, 3)}\\) m/s.`
          }
        ]
      };
    }
    return {
      stem: `In the laboratory, ${L.name} has a wavelength of ${L.l0.toFixed(1)} nm. A galaxy is moving away from Earth at ${fmt(p.vKm)} km/s. ${given}`,
      parts: [
        {
          id: "a",
          label: "",
          stem: "Calculate the wavelength of this line in light from the galaxy, as observed on Earth. Give your answer to 5 significant figures.",
          boxes: [
            { id: "d", label: "Change in wavelength (nm):", answer: qty(dl, ["nm"], { sf: 3 }) },
            {
              id: "l",
              label: "Observed wavelength:",
              answer: qty(obs, ["nm"], { sf: 5 }),
              commonErrors: [
                { match: qty(L.l0 - dl, ["nm"], { sf: 5, pot: false }), feedback: "Red-shift makes the wavelength longer: add Δλ." },
                { match: qty(dl, ["nm"], { sf: 5, pot: false }), feedback: "That is only the change: add it to λ₀." }
              ]
            }
          ],
          rule: { kind: "final", final: "l", marks: 4, method: [{ box: "d", marks: 2 }] },
          markScheme: [`M1 for ${fmt(p.vKm)} km/s = \\(${std(v, 4)}\\) m/s`, `M1 for \\(\\Delta\\lambda = ${L.l0.toFixed(1)} \\times \\frac{${std(v, 4)}}{3.0 \\times 10^{8}} = ${fmt(sig(dl, 3))}\\) nm (the change box)`, `M1 for adding to ${L.l0.toFixed(1)}`, `A1 for ${fmt(sig(obs, 5))} nm`],
          explanation: `\\(\\Delta\\lambda = \\lambda_0 \\frac{v}{c} = ${L.l0.toFixed(1)} \\times \\frac{${fmt(v)}}{3.0 \\times 10^{8}} = ${fmt(sig(dl, 4))}\\) nm, so \\(\\lambda = ${L.l0.toFixed(1)} + ${fmt(sig(dl, 4))} = ${fmt(sig(obs, 5))}\\) nm.`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// CO3 · Evidence for the Big Bang
// ---------------------------------------------------------------------------

const EVIDENCE: Point[] = [
  { id: "redshift", text: "Light from distant galaxies is red-shifted, so they are moving away", accept: [["red-shift*|redshift*|red shift*"]] },
  { id: "distance", text: "The further away a galaxy is, the greater its red-shift (the faster it recedes), so the universe is expanding", accept: [["further|farther|distant|distance", "greater|faster|bigger|more|larger|increas*"], ["expand*|expansion"]] },
  { id: "cmbr", text: "Cosmic microwave background radiation (CMBR) comes from all directions", accept: [["cmbr|cmb|microwave background|background radiation|cosmic microwave"]] },
  { id: "cooled", text: "CMBR is radiation from the hot early universe, stretched to microwave wavelengths as the universe expanded and cooled", accept: [["stretch*|cool*|early universe|hot|left over|leftover|remnant|afterglow"]] }
];

const CHANGES = [
  { text: "the temperature of the universe", ticks: ["dec"] },
  { text: "the wavelength of the CMBR", ticks: ["inc"] },
  { text: "the size of the universe", ticks: ["inc"] },
  { text: "the average distance between galaxies", ticks: ["inc"] },
  { text: "the average density of the universe", ticks: ["dec"] },
  { text: "the frequency of the CMBR", ticks: ["dec"] }
];

type CO3 = { rows: number[] };

export const co3: Pattern<CO3> = {
  pick(rng) {
    return { rows: rng.shuffle(CHANGES.map((_, i) => i)).slice(0, 4) };
  },
  build(p, difficulty): QuestionContent {
    const table: TickTableSpec = {
      type: "tick-table",
      mode: "one",
      columns: [
        { id: "inc", text: "increased" },
        { id: "dec", text: "decreased" },
        { id: "same", text: "stayed the same" }
      ],
      rows: p.rows.map((i, k) => ({ id: `s${k + 1}`, text: CHANGES[i].text, ticks: CHANGES[i].ticks }))
    };
    const marks = difficulty === "hard" ? 4 : 2;
    const parts: QuestionPart[] = [
      {
        id: "a",
        label: "(a)",
        stem: difficulty === "hard" ? "Explain how red-shift and the CMBR support the Big Bang theory." : "Give two pieces of evidence for the Big Bang theory.",
        boxes: [{ id: "x", label: "Answer:", answer: written(EVIDENCE, EVIDENCE.map((pt) => pt.text).join(". ") + ".") }],
        rule: { kind: "points", box: "x", marks },
        markScheme: [`Any ${marks === 4 ? "four" : "two"} from:`, ...EVIDENCE.map((pt) => `B1 ${pt.text}`)],
        explanation: "Galaxies are red-shifted, more so the further away they are, so the universe is expanding from a single point. The CMBR is the cooled, stretched radiation from the hot early universe."
      },
      {
        id: "b",
        label: "(b)",
        stem: "Since the Big Bang, how has each quantity changed? Tick one box in each row.",
        boxes: [{ id: "t", label: "Changes:", answer: table }],
        rule: { kind: "regions", box: "t", marks: 2, partial: [{ minCorrect: 3, marks: 1 }] },
        markScheme: ["2 marks for all four rows", "1 mark for three", ...p.rows.map((i) => `${CHANGES[i].text}: ${CHANGES[i].ticks[0] === "inc" ? "increased" : "decreased"}`)],
        explanation: "As the universe expanded it cooled and became less dense; galaxies moved apart and the CMBR was stretched to longer wavelengths (lower frequency)."
      }
    ];
    return { stem: "The Big Bang theory says the universe began from a very small, very hot point and has been expanding ever since.", parts };
  }
};
