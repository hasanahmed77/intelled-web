// The electromagnetic spectrum (pattern catalogue:
// content/physics/analysis/patterns/electromagnetic-spectrum.md). Both papers (spec 3D).
// The spectrum strip is written out as text with gaps (M-15) rather than drawn; labelling
// wavelength or amplitude on a wave diagram needs M-9 and is not asked.
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import type { GapsSpec, MatchSpec, OrderSpec, SelectSpec } from "@/features/marking/types";
import { choice, fmt, formulaPart, qty, sig, written, type Pattern, type Point } from "./common";

const slug = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const REGIONS = ["radio waves", "microwaves", "infrared", "visible light", "ultraviolet", "X-rays", "gamma rays"];
const COLOURS = ["red", "orange", "yellow", "green", "blue", "indigo", "violet"];

/** a × 10^n as LaTeX content, to `sf` significant figures */
function std(x: number, sf = 2): string {
  const n = Math.floor(Math.log10(Math.abs(x)) + 1e-9);
  const m = sig(x / 10 ** n, sf);
  return n === 0 ? fmt(m) : `${fmt(m)} \\times 10^{${n}}`;
}

// ---------------------------------------------------------------------------
// EM1 · Order of the spectrum
// ---------------------------------------------------------------------------

type EM1 = { gaps: number[]; picks: number[]; byFreq: boolean; cols: number[] };

export const em1: Pattern<EM1> = {
  pick(rng, difficulty) {
    const gaps = rng.shuffle([0, 1, 2, 3, 4, 5, 6]).slice(0, difficulty === "easy" ? 2 : 3).sort((a, b) => a - b);
    const picks = rng.shuffle([0, 1, 2, 3, 4, 5, 6]).slice(0, 5).sort((a, b) => a - b);
    const cols = rng.shuffle([0, 1, 2, 3, 4, 5, 6]).slice(0, 4).sort((a, b) => a - b);
    return { gaps, picks, byFreq: rng.bool(), cols };
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const text = REGIONS.map((r, i) => (p.gaps.includes(i) ? `[[g${i}]]` : r)).join(" → ");
      const spec: GapsSpec = {
        type: "gaps",
        text: `In order of increasing frequency: ${text}`,
        words: { regions: [...REGIONS] },
        gaps: p.gaps.map((i) => ({ id: `g${i}`, words: "regions", answer: [REGIONS[i]] }))
      };
      return {
        stem: "The electromagnetic spectrum is a family of waves.",
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: "Complete the spectrum by choosing the missing regions.",
            boxes: [{ id: "g", label: "Spectrum:", answer: spec }],
            rule: { kind: "regions", box: "g", marks: 2, partial: [{ minCorrect: 1, marks: 1 }] },
            markScheme: p.gaps.map((i) => `B1 ${REGIONS[i]}`),
            explanation: `From lowest to highest frequency: ${REGIONS.join(", ")}.`
          },
          {
            id: "b",
            label: "(b)",
            stem: `Which region has a lower frequency than ${REGIONS[p.picks[2]]}?`,
            boxes: [
              {
                id: "c",
                label: "Region:",
                answer: choice(slug(REGIONS[p.picks[1]]), [
                  { id: slug(REGIONS[p.picks[1]]), text: REGIONS[p.picks[1]] },
                  { id: slug(REGIONS[p.picks[3]]), text: REGIONS[p.picks[3]], feedback: `${REGIONS[p.picks[3]]} comes after ${REGIONS[p.picks[2]]}: higher frequency.` },
                  { id: slug(REGIONS[p.picks[4]]), text: REGIONS[p.picks[4]], feedback: `${REGIONS[p.picks[4]]} comes after ${REGIONS[p.picks[2]]}: higher frequency.` }
                ])
              }
            ],
            rule: { kind: "all", marks: 1 },
            markScheme: [`B1 ${REGIONS[p.picks[1]]}`],
            explanation: `Frequency increases from radio waves to gamma rays, so ${REGIONS[p.picks[1]]} has a lower frequency than ${REGIONS[p.picks[2]]}.`
          }
        ]
      };
    }
    if (difficulty === "medium") {
      const items = p.picks.map((i) => ({ id: slug(REGIONS[i]), text: REGIONS[i] }));
      const ordered = p.byFreq ? items : [...items];
      const order: OrderSpec = { type: "order", items, answer: (p.byFreq ? ordered : ordered.slice().reverse()).map((x) => x.id) };
      return {
        stem: "Some regions of the electromagnetic spectrum are listed.",
        parts: [
          {
            id: "a",
            label: "",
            stem: p.byFreq ? "Put them in order of increasing frequency (1 = lowest frequency)." : "Put them in order of increasing wavelength (1 = shortest wavelength).",
            boxes: [{ id: "o", label: "Order:", answer: order }],
            rule: { kind: "regions", box: "o", marks: 2, partial: [{ minCorrect: 3, marks: 1 }] },
            markScheme: ["2 marks for all five in order", "1 mark for three or four in the right place"],
            explanation: p.byFreq
              ? `Frequency increases: ${p.picks.map((i) => REGIONS[i]).join(" → ")}.`
              : `Wavelength increases from gamma to radio: ${p.picks.slice().reverse().map((i) => REGIONS[i]).join(" → ")}.`
          }
        ]
      };
    }
    // hard: colours within visible light
    const cols = p.cols.map((i) => COLOURS[i]);
    const ask = p.byFreq ? "the shortest wavelength" : "the lowest frequency";
    const ans = p.byFreq ? cols[cols.length - 1] : cols[0];
    return {
      stem: "White light is made of a spectrum of colours.",
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: `Which of these colours has ${ask}?`,
          boxes: [{ id: "c", label: "Colour:", answer: choice(ans, cols.map((c) => ({ id: c, text: c }))) }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 ${ans}`],
          explanation: `Red has the longest wavelength and lowest frequency; violet the shortest wavelength and highest frequency. Order: ${COLOURS.join(", ")}.`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Put the colours in order of increasing frequency (1 = lowest).",
          boxes: [{ id: "o", label: "Order:", answer: { type: "order", items: cols.map((c) => ({ id: c, text: c })), answer: cols } as OrderSpec }],
          rule: { kind: "regions", box: "o", marks: 2, partial: [{ minCorrect: 2, marks: 1 }] },
          markScheme: ["2 marks for all four in order", "1 mark for two or three in the right place"],
          explanation: `Frequency rises from red to violet: ${cols.join(" → ")}.`
        },
        {
          id: "c",
          label: "(c)",
          stem: "Name the region of the electromagnetic spectrum next to the violet end of visible light.",
          boxes: [{ id: "r", label: "Region:", answer: choice("ultraviolet", REGIONS.filter((r) => r !== "visible light").map((r) => ({ id: slug(r), text: r }))) }],
          rule: { kind: "all", marks: 1 },
          markScheme: ["B1 ultraviolet"],
          explanation: "Beyond violet (higher frequency) comes ultraviolet; beyond red comes infrared."
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// EM2 · Properties shared by all EM waves
// ---------------------------------------------------------------------------

const COMMON: Point[] = [
  { id: "speed", text: "They travel at the same speed in a vacuum (3 × 10⁸ m/s)", accept: [["same speed|speed of light|3 x 10|3×10|300 000 000|300000000|same velocity"]] },
  { id: "transverse", text: "They are transverse waves", accept: [["transverse"]] },
  { id: "vacuum", text: "They can travel through a vacuum (space)", accept: [["vacuum|space|no medium|without a medium"]] },
  { id: "energy", text: "They transfer energy (and information)", accept: [["energy|information"]] }
];

const STATEMENTS = [
  { text: "All electromagnetic waves are transverse.", yes: true },
  { text: "All electromagnetic waves travel at the same speed in a vacuum.", yes: true },
  { text: "Electromagnetic waves can travel through a vacuum.", yes: true },
  { text: "Electromagnetic waves transfer energy.", yes: true },
  { text: "All electromagnetic waves have the same frequency.", yes: false },
  { text: "All electromagnetic waves can be seen by the eye.", yes: false },
  { text: "Electromagnetic waves are longitudinal.", yes: false },
  { text: "Radio waves travel faster than gamma rays in a vacuum.", yes: false },
  { text: "All electromagnetic waves are ionising.", yes: false }
];

type EM2 = { a: number; b: number; picks: number[] };

export const em2: Pattern<EM2> = {
  pick(rng) {
    const [a, b] = rng.shuffle([0, 1, 2, 3, 4, 5, 6]).slice(0, 2).sort((x, y) => x - y);
    const yes = rng.shuffle([0, 1, 2, 3]).slice(0, rng.int(2, 3));
    const no = rng.shuffle([4, 5, 6, 7, 8]).slice(0, 6 - yes.length);
    return { a, b, picks: [...yes, ...no].sort((x, y) => x - y) };
  },
  build(p, difficulty): QuestionContent {
    const A = REGIONS[p.a];
    const Acap = A[0].toUpperCase() + A.slice(1);
    const B = REGIONS[p.b];
    const same: QuestionPart = {
      id: "a",
      label: "(a)",
      stem: `Give ${difficulty === "easy" ? "one property" : "two properties"} that ${A} and ${B} have in common.`,
      boxes: [{ id: "x", label: "Answer:", answer: written(COMMON.map((pt) => (pt.id === "speed" ? { ...pt, reject: [["same frequency|same wavelength"]] } : pt)), COMMON.map((pt) => pt.text).join(". ") + ".") }],
      rule: { kind: "points", box: "x", marks: difficulty === "easy" ? 1 : 2 },
      markScheme: [`Any ${difficulty === "easy" ? "one" : "two"} from:`, ...COMMON.map((pt) => `B1 ${pt.text}`), "Do not credit “same frequency” or “same wavelength”."],
      explanation: "All electromagnetic waves are transverse, travel through a vacuum at 3 × 10⁸ m/s and transfer energy. They differ in wavelength and frequency."
    };
    if (difficulty === "easy") {
      return {
        stem: `${A[0].toUpperCase()}${A.slice(1)} and ${B} are both part of the electromagnetic spectrum.`,
        parts: [
          same,
          {
            id: "b",
            label: "(b)",
            stem: `Which of the two has the longer wavelength?`,
            boxes: [{ id: "c", label: "Region:", answer: choice(slug(A), [{ id: slug(A), text: A }, { id: slug(B), text: B, feedback: `${B} is further towards gamma rays: shorter wavelength.` }], true) }],
            rule: { kind: "all", marks: 1 },
            markScheme: [`B1 ${A}`],
            explanation: `Wavelength decreases from radio waves to gamma rays, so ${A} has the longer wavelength.`
          }
        ]
      };
    }
    const differ: Point[] = [
      { id: "wavelength", text: `${Acap} has a longer wavelength`, accept: [["wavelength"]], reject: [["same wavelength"]] },
      { id: "frequency", text: `${Acap} has a lower frequency`, accept: [["frequency"]], reject: [["same frequency"]] }
    ];
    const parts: QuestionPart[] = [same];
    if (difficulty === "medium") {
      parts.push({
        id: "b",
        label: "(b)",
        stem: `State two ways in which ${A} are different from ${B}.`.replace(`${A} are`, `${A} ${A.endsWith("s") ? "are" : "is"}`),
        boxes: [{ id: "y", label: "Answer:", answer: written(differ, `${Acap} has a longer wavelength. ${Acap} has a lower frequency.`) }],
        rule: { kind: "points", box: "y", marks: 2 },
        markScheme: differ.map((pt) => `B1 ${pt.text} (or the reverse for ${B})`),
        explanation: `${A} is nearer the radio end, so it has a longer wavelength and lower frequency than ${B}. Both travel at the same speed in a vacuum.`
      });
    } else {
      const opts = p.picks.map((i) => STATEMENTS[i]);
      const select: SelectSpec = { type: "select", options: opts.map((o) => ({ id: slug(o.text), text: o.text })), answers: opts.filter((o) => o.yes).map((o) => slug(o.text)) };
      const right = opts.filter((o) => o.yes).length;
      parts.push({
        id: "b",
        label: "(b)",
        stem: "Tick every statement that is true.",
        boxes: [{ id: "s", label: "Statements:", answer: select }],
        rule: { kind: "regions", box: "s", marks: right, partial: right === 3 ? [{ minCorrect: 2, marks: 2 }, { minCorrect: 1, marks: 1 }] : [{ minCorrect: 1, marks: 1 }] },
        markScheme: [`1 mark for each true statement ticked: ${opts.filter((o) => o.yes).map((o) => o.text).join(" ")}`, "Each wrong tick cancels a right one."],
        explanation: "EM waves are transverse, travel through a vacuum at the same speed and transfer energy. Their frequencies differ, only visible light can be seen, and only UV, X-rays and gamma are ionising."
      });
    }
    return { stem: `${A[0].toUpperCase()}${A.slice(1)} and ${B} are both part of the electromagnetic spectrum.`, parts };
  }
};

// ---------------------------------------------------------------------------
// EM3 · Uses and dangers
// ---------------------------------------------------------------------------

const USES = [
  { region: "radio waves", use: "broadcasting and communications" },
  { region: "microwaves", use: "cooking food and satellite transmissions" },
  { region: "infrared", use: "heaters, night vision and remote controls" },
  { region: "visible light", use: "optical fibres and photography" },
  { region: "ultraviolet", use: "fluorescent lamps and security marking" },
  { region: "X-rays", use: "seeing the bones inside the body" },
  { region: "gamma rays", use: "sterilising food and medical equipment" }
];

const DANGERS = [
  { region: "microwaves", harm: "internal heating of body tissue" },
  { region: "infrared", harm: "skin burns" },
  { region: "ultraviolet", harm: "damage to surface cells and eyes, leading to skin cancer and eye conditions" },
  { region: "X-rays", harm: "mutation or damage to cells, leading to cancer" },
  { region: "gamma rays", harm: "mutation or damage to cells, leading to cancer" }
];

const EXPLAIN = [
  {
    stem: "A fluorescent lamp contains a gas that emits ultraviolet when a current passes through it. The inside of the glass is coated with a fluorescent powder.",
    q: "Explain why the coating is needed.",
    points: [
      { id: "absorb", text: "The coating absorbs the ultraviolet", accept: [["absorb*|takes in|soaks up", "ultraviolet|uv|radiation"]] },
      { id: "emit", text: "and emits (gives out) visible light", accept: [["emit*|gives out|gives off|releases|produces|glows|converts", "visible|light"]] }
    ] as Point[],
    model: "The coating absorbs the ultraviolet. It emits visible light."
  },
  {
    stem: "A microwave oven heats food. People are protected by the metal case and a metal mesh in the door.",
    q: "Explain how microwaves cook food and why the mesh is needed.",
    points: [
      { id: "water", text: "Microwaves are absorbed by water molecules in the food, heating it (internal heating)", accept: [["absorb*|water|heat*", "water|food|molecule*|inside|internal"]] },
      { id: "mesh", text: "The mesh reflects (blocks) microwaves so they don't escape", accept: [["reflect*|block*|stop*|absorb*|keep* in|keeps the|escape|leak*|through"]] },
      { id: "harm", text: "Microwaves would heat body tissue (internal heating of cells)", accept: [["tissue|body|cells|burn*|organ*|people|skin"]] }
    ] as Point[],
    model: "Microwaves are absorbed by water molecules in the food, heating it. The mesh reflects microwaves so they stay inside. Microwaves would heat body tissue."
  },
  {
    stem: "Sunbeds emit ultraviolet radiation to tan the skin.",
    q: "Explain why using a sunbed too often is dangerous.",
    points: [
      { id: "ionising", text: "Ultraviolet is ionising (has high energy)", accept: [["ionis*|ioniz*|high energy|high frequency|energy"]] },
      { id: "cells", text: "It damages skin cells (DNA, mutations)", accept: [["cell*|dna|mutat*|damage*"]] },
      { id: "cancer", text: "which can cause skin cancer (or eye damage)", accept: [["cancer|eye*|blind*|cataract*|ageing|aging"]] }
    ] as Point[],
    model: "Ultraviolet is ionising. It damages skin cells and their DNA. This can cause skin cancer."
  },
  {
    stem: "Radiographers take X-ray images of patients' bones.",
    q: "Explain why the radiographer stands behind a lead screen.",
    points: [
      { id: "absorbed", text: "Lead absorbs X-rays", accept: [["lead", "absorb*|block*|stop*"], ["absorb*|block*|stop*", "x-ray*|xray*|radiation"]] },
      { id: "ionising", text: "X-rays are ionising and damage cells (cancer)", accept: [["ionis*|ioniz*|cell*|cancer|mutat*|dna"]] },
      { id: "dose", text: "The radiographer takes many images a day, so their dose would build up", accept: [["many|every day|often|repeated|build* up|dose|exposure|regular*"]] }
    ] as Point[],
    model: "Lead absorbs X-rays. X-rays are ionising and damage cells. The radiographer takes many images a day, so their dose would build up."
  }
];

type EM3 = { i: number; d: number; e: number };

export const em3: Pattern<EM3> = {
  pick(rng) {
    return { i: rng.int(0, 3), d: rng.int(0, DANGERS.length - 1), e: rng.int(0, EXPLAIN.length - 1) };
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const set = USES.slice(p.i, p.i + 4);
      const match: MatchSpec = {
        type: "match",
        left: set.map((u) => ({ id: slug(u.region), text: u.region })),
        right: set.map((u) => ({ id: slug(u.use), text: u.use })),
        answer: Object.fromEntries(set.map((u) => [slug(u.region), slug(u.use)]))
      };
      return {
        stem: "Each region of the electromagnetic spectrum has uses.",
        parts: [
          {
            id: "a",
            label: "",
            stem: "Draw one line from each region to a use.",
            boxes: [{ id: "m", label: "Match:", answer: match }],
            rule: { kind: "regions", box: "m", marks: 3, partial: [{ minCorrect: 2, marks: 2 }, { minCorrect: 1, marks: 1 }] },
            markScheme: ["3 marks for all four", "2 marks for two or three", "1 mark for one", ...set.map((u) => `${u.region}: ${u.use}`)],
            explanation: set.map((u) => `${u.region[0].toUpperCase()}${u.region.slice(1)}: ${u.use}.`).join(" ")
          }
        ]
      };
    }
    if (difficulty === "medium") {
      const d = DANGERS[p.d];
      const harms = [...new Set(DANGERS.map((x) => x.harm))];
      return {
        stem: `Too much exposure to ${d.region} is harmful.`,
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: `What harm can ${d.region} do to the body?`,
            boxes: [
              {
                id: "c",
                label: "Harm:",
                answer: choice(
                  slug(d.harm),
                  harms.map((h) => ({ id: slug(h), text: h, ...(h === d.harm ? {} : { feedback: `That is the effect of ${DANGERS.find((x) => x.harm === h)!.region}.` }) }))
                )
              }
            ],
            rule: { kind: "all", marks: 1 },
            markScheme: [`B1 ${d.harm}`],
            explanation: DANGERS.map((x) => `${x.region}: ${x.harm}`).join("; ") + "."
          },
          {
            id: "b",
            label: "(b)",
            stem: `Give one use of ${d.region}.`,
            boxes: [
              {
                id: "u",
                label: "Use:",
                answer: choice(
                  slug(USES.find((u) => u.region === d.region)!.use),
                  USES.filter((u) => u.region === d.region || ["radio waves", "visible light"].includes(u.region) || u.region === (d.region === "X-rays" ? "gamma rays" : "X-rays")).map((u) => ({ id: slug(u.use), text: u.use }))
                )
              }
            ],
            rule: { kind: "all", marks: 1 },
            markScheme: [`B1 ${USES.find((u) => u.region === d.region)!.use}`],
            explanation: USES.map((u) => `${u.region}: ${u.use}`).join("; ") + "."
          }
        ]
      };
    }
    const e = EXPLAIN[p.e];
    const marks = Math.min(e.points.length, 3) === 3 ? 3 : 2;
    return {
      stem: e.stem,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: e.q,
          boxes: [{ id: "x", label: "Answer:", answer: written(e.points, e.model) }],
          rule: { kind: "points", box: "x", marks },
          markScheme: [...(marks < e.points.length ? [`Any ${marks === 2 ? "two" : "three"} from:`] : []), ...e.points.map((pt) => `B1 ${pt.text}`)],
          explanation: e.model
        },
        {
          id: "b",
          label: "(b)",
          stem: `What harm can too much ${DANGERS[p.d].region} do to the body?`,
          boxes: [
            {
              id: "c",
              label: "Harm:",
              answer: choice(
                slug(DANGERS[p.d].harm),
                [...new Set(DANGERS.map((x) => x.harm))].map((h) => ({ id: slug(h), text: h, ...(h === DANGERS[p.d].harm ? {} : { feedback: `That is the effect of ${DANGERS.find((x) => x.harm === h)!.region}.` }) }))
              )
            }
          ],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 ${DANGERS[p.d].harm}`],
          explanation: DANGERS.map((x) => `${x.region}: ${x.harm}`).join("; ") + "."
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// EM4 · Calculations with EM waves (c = 3.0 × 10⁸ m/s)
// ---------------------------------------------------------------------------

const C = 3e8;
const SETTINGS = [
  { what: "A radio station broadcasts", region: "radio waves", unit: "MHz", f: [88, 108], mult: 1e6 },
  { what: "A Wi-Fi router transmits", region: "microwaves", unit: "GHz", f: [2.4, 5.8], mult: 1e9 },
  { what: "A mobile phone mast transmits", region: "microwaves", unit: "GHz", f: [0.8, 2.6], mult: 1e9 },
  { what: "A long-wave radio transmitter broadcasts", region: "radio waves", unit: "kHz", f: [150, 280], mult: 1e3 }
];

type EM4 = { s: number; f: number; lamCm: number; dist: number };

export const em4: Pattern<EM4> = {
  pick(rng) {
    const s = rng.int(0, SETTINGS.length - 1);
    const st = SETTINGS[s];
    const step = st.unit === "GHz" ? 0.1 : st.unit === "MHz" ? 0.5 : 5;
    const f = Math.round(rng.int(Math.round(st.f[0] / step), Math.round(st.f[1] / step)) * step * 10) / 10;
    return { s, f, lamCm: rng.int(3, 30), dist: rng.pick([36000, 38000, 384000, 20000, 1500]) };
  },
  build(p, difficulty): QuestionContent {
    const st = SETTINGS[p.s];
    const fHz = p.f * st.mult;
    const lam = C / fHz;
    const given = "The speed of electromagnetic waves is \\(3.0 \\times 10^{8}\\) m/s.";
    if (difficulty === "easy") {
      return {
        stem: `${st.what} ${st.region} with a frequency of ${fmt(p.f)} ${st.unit}. ${given}`,
        parts: [
          formulaPart("a", "(a)", "wave"),
          {
            id: "b",
            label: "(b)",
            stem: "Calculate the wavelength of the waves.",
            boxes: [{ id: "l", label: "Wavelength:", answer: qty(lam, ["m"], { sf: 3 }), commonErrors: [{ match: qty(C * fHz, ["m"], { sf: 3, pot: false }), feedback: "Wavelength = speed ÷ frequency." }] }],
            rule: { kind: "final", final: "l", marks: 3 },
            markScheme: [`M1 for ${fmt(p.f)} ${st.unit} = \\(${std(fHz, 3)}\\) Hz`, `M1 for \\(\\lambda = \\frac{3.0 \\times 10^{8}}{${std(fHz, 3)}}\\)`, `A1 for ${fmt(sig(lam, 3))} m (−1 for a power-of-ten error)`],
            explanation: `\\(\\lambda = \\frac{v}{f} = \\frac{3.0 \\times 10^{8}}{${std(fHz, 3)}} = ${fmt(sig(lam, 3))}\\) m.`
          }
        ]
      };
    }
    if (difficulty === "medium") {
      const lamM = p.lamCm / 100;
      const f = C / lamM;
      return {
        stem: `A microwave transmitter emits microwaves with a wavelength of ${p.lamCm} cm. ${given}`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "Calculate the frequency of the microwaves. Give your answer in GHz.",
            boxes: [
              {
                id: "f",
                label: "Frequency:",
                answer: { ...qty(f / 1e9, ["GHz"], { sf: 3 }), unit: { accept: ["GHz", "Hz"] } },
                commonErrors: [{ match: qty(C / p.lamCm / 1e9, ["GHz"], { sf: 3, pot: false }), feedback: "Convert the wavelength to metres first: divide cm by 100." }]
              }
            ],
            rule: { kind: "final", final: "f", marks: 3 },
            markScheme: [`M1 for ${p.lamCm} cm = ${fmt(lamM)} m`, `M1 for \\(f = \\frac{3.0 \\times 10^{8}}{${fmt(lamM)}}\\)`, `A1 for ${fmt(sig(f / 1e9, 3))} GHz (−1 for a power-of-ten error)`],
            explanation: `\\(f = \\frac{v}{\\lambda} = \\frac{3.0 \\times 10^{8}}{${fmt(lamM)}} = ${std(f, 3)}\\) Hz = ${fmt(sig(f / 1e9, 3))} GHz.`
          }
        ]
      };
    }
    // hard: travel time to a satellite or the Moon, then distance travelled
    const dKm = p.dist;
    const t = (dKm * 1000) / C;
    const what = dKm === 384000 ? "the Moon" : dKm === 1500 ? "an aircraft" : dKm === 20000 ? "a GPS satellite" : "a communications satellite";
    return {
      stem: `A signal is sent from the ground to ${what}, ${fmt(dKm)} km away. ${given}`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: "Calculate the time for the signal to reach it.",
          boxes: [{ id: "t", label: "Time:", answer: qty(t, ["s"], { sf: 2 }), commonErrors: [{ match: qty(dKm / C, ["s"], { sf: 2, pot: false }), feedback: "Convert km to m first: × 1000." }] }],
          rule: { kind: "final", final: "t", marks: 3 },
          markScheme: [`M1 for ${fmt(dKm)} km = \\(${std(dKm * 1000, 3)}\\) m`, `M1 for \\(t = \\frac{${std(dKm * 1000, 3)}}{3.0 \\times 10^{8}}\\)`, `A1 for ${fmt(sig(t, 2))} s`],
          explanation: `\\(t = \\frac{d}{v} = \\frac{${std(dKm * 1000, 3)}}{3.0 \\times 10^{8}} = ${fmt(sig(t, 3))}\\) s.`
        },
        {
          id: "b",
          label: "(b)",
          stem: `The signal uses ${st.region} of frequency ${fmt(p.f)} ${st.unit}. How many complete waves are there between the ground and ${what}?`,
          boxes: [{ id: "n", label: "Number of waves:", answer: { type: "number", value: Number(sig((dKm * 1000) / lam, 12).toPrecision(12)), accuracy: { kind: "sf", sf: 2 } } }],
          rule: { kind: "final", final: "n", marks: 2 },
          markScheme: [`M1 for \\(\\lambda = \\frac{3.0 \\times 10^{8}}{${std(fHz, 3)}} = ${fmt(sig(lam, 3))}\\) m`, `A1 for \\(\\frac{${std(dKm * 1000, 3)}}{${fmt(sig(lam, 3))}} = ${std((dKm * 1000) / lam, 2)}\\)`],
          explanation: `Wavelength \\(= ${fmt(sig(lam, 3))}\\) m, so the number of waves is \\(\\frac{${std(dKm * 1000, 3)}}{${fmt(sig(lam, 3))}} = ${std((dKm * 1000) / lam, 2)}\\) (or frequency × time).`
        }
      ]
    };
  }
};
