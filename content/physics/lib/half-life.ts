// Half-life, background radiation, uses and dangers (pattern catalogue:
// content/physics/analysis/patterns/half-life.md). Both papers (spec 7C, 7D).
// Not asked: reading or drawing decay graphs and plotting absorption data (HL4, HL5:
// C-6, M-18, M-9). Readings are given as numbers in the stem instead.
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import type { SelectSpec, GapsSpec, TickTableSpec } from "@/features/marking/types";
import { choice, fmt, plain, qty, sig, unitBox, written, type Pattern, type Point } from "./common";

const slug = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// ---------------------------------------------------------------------------
// HL1 · Background radiation and count rate
// ---------------------------------------------------------------------------

const BACKGROUND = [
  { text: "radon gas from the ground", yes: true },
  { text: "rocks such as granite", yes: true },
  { text: "cosmic rays from space", yes: true },
  { text: "medical X-rays and scans", yes: true },
  { text: "food and drink", yes: true },
  { text: "nuclear power and weapons testing", yes: true },
  { text: "mobile phone signals", yes: false },
  { text: "microwave ovens", yes: false },
  { text: "Wi-Fi routers", yes: false },
  { text: "overhead power lines", yes: false },
  { text: "loud sounds", yes: false }
];

const CORRECT_BG: Point[] = [
  { id: "measure", text: "Measure the count (rate) with the source removed (far away), over a long time", accept: [["without|no source|remove*|away|absent|taken away|before", "source|count*|measure*|background|reading"]] },
  { id: "subtract", text: "Subtract this background count rate from each reading", accept: [["subtract*|take away|minus|deduct*|take off|takes away"]] }
];

type HL1 = { picks: number[]; bg: number; counts: number[]; bad: number; t: number };

export const hl1: Pattern<HL1> = {
  pick(rng) {
    const yes = rng.shuffle([0, 1, 2, 3, 4, 5]).slice(0, rng.int(2, 4));
    const no = rng.shuffle([6, 7, 8, 9, 10]).slice(0, 6 - yes.length);
    const mean = rng.int(60, 400);
    const counts = [0, 1, 2, 3].map(() => mean + rng.int(-12, 12));
    return { picks: [...yes, ...no].sort((a, b) => a - b), bg: rng.int(12, 40), counts, bad: rng.int(0, 3), t: rng.pick([1, 2, 5]) };
  },
  accept(p) {
    return new Set(p.counts).size === p.counts.length;
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const opts = p.picks.map((i) => BACKGROUND[i]);
      const want = opts.filter((o) => o.yes);
      const select: SelectSpec = { type: "select", options: opts.map((o) => ({ id: slug(o.text), text: o.text })), answers: want.map((o) => slug(o.text)) };
      return {
        stem: "There is background radiation all around us.",
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: "Tick every source of background radiation.",
            boxes: [{ id: "s", label: "Sources:", answer: select }],
            rule: { kind: "regions", box: "s", marks: 2, partial: [{ minCorrect: Math.max(1, want.length - 1), marks: 1 }] },
            markScheme: [`2 marks for exactly: ${want.map((o) => o.text).join(", ")}`, `1 mark for ${Math.max(1, want.length - 1)} right (each wrong tick cancels a right one)`],
            explanation: "Background radiation is ionising radiation from radioactive materials and space: radon, rocks, cosmic rays, food, medical uses and nuclear testing. Phone signals, microwaves, Wi-Fi and power lines are not ionising."
          },
          {
            id: "b",
            label: "(b)",
            stem: "A detector measures a count rate with a radioactive source near it. Describe how to find the count rate from the source alone.",
            boxes: [{ id: "x", label: "Answer:", answer: written(CORRECT_BG, "Measure the count rate with the source removed, over a long time, to find the background. Subtract this background count rate from each reading.") }],
            rule: { kind: "points", box: "x", marks: 2 },
            markScheme: CORRECT_BG.map((pt) => `B1 ${pt.text}`),
            explanation: "The detector always picks up background radiation, so measure it with the source away and subtract it."
          }
        ]
      };
    }
    // medium/hard: a mean count with an anomaly, then corrected for background
    const anomaly = p.counts.map((c, i) => (i === p.bad ? c + (difficulty === "hard" ? 90 : 70) : c));
    const good = anomaly.filter((_, i) => i !== p.bad);
    const mean = good.reduce((a, b) => a + b, 0) / good.length;
    const per = p.t === 1 ? "1 minute" : `${p.t} minutes`;
    const corrected = mean / p.t - p.bg;
    const parts: QuestionPart[] = [
      {
        id: "a",
        label: "(a)",
        stem: `Calculate the mean count in ${per}. Ignore the anomalous result. Give your answer to 3 significant figures.`,
        boxes: [{ id: "m", label: "Mean count:", answer: plain(mean, 3), commonErrors: [{ match: plain(anomaly.reduce((a, b) => a + b, 0) / anomaly.length, 3), feedback: `Leave out the anomalous reading (${anomaly[p.bad]}) before taking the mean.` }] }],
        rule: { kind: "final", final: "m", marks: 2 },
        markScheme: [`M1 for \\(\\frac{${good.join(" + ")}}{3}\\) (anomaly ${anomaly[p.bad]} left out)`, `A1 for ${fmt(sig(mean, 3))}`],
        explanation: `${anomaly[p.bad]} is far from the others, so leave it out: \\(\\frac{${good.join(" + ")}}{3} = ${fmt(sig(mean, 5))}\\).`
      },
      {
        id: "b",
        label: "(b)",
        stem: `The background count rate is ${p.bg} counts per minute. Calculate the count rate from the source alone, in counts per minute.`,
        boxes: [{ id: "c", label: "Count rate (counts per minute):", answer: plain(corrected, 3), commonErrors: [{ match: plain(mean - p.bg, 3), feedback: `First divide the mean by ${p.t} to get counts per minute, then subtract the background.` }] }],
        rule: { kind: "final", final: "c", marks: 2 },
        markScheme: [`M1 for ${p.t === 1 ? fmt(sig(mean, 4)) : `\\(\\frac{${fmt(sig(mean, 4))}}{${p.t}}\\)`} − ${p.bg}`, `A1 for ${fmt(sig(corrected, 3))}`],
        explanation: `${p.t === 1 ? "" : `Per minute: \\(\\frac{${fmt(sig(mean, 4))}}{${p.t}} = ${fmt(sig(mean / p.t, 4))}\\). `}Subtract the background: ${fmt(sig(mean / p.t, 4))} − ${p.bg} = ${fmt(sig(corrected, 4))} counts per minute.`
      }
    ];
    if (p.t === 1) parts[1].boxes[0].commonErrors = [{ match: plain(mean + p.bg, 3), feedback: "Subtract the background, don't add it." }];
    if (difficulty === "hard") {
      parts.push({
        id: "c",
        label: "(c)",
        stem: "Explain why the readings are not all the same, even though nothing was changed.",
        boxes: [
          {
            id: "x",
            label: "Answer:",
            answer: written(
              [{ id: "random", text: "Radioactive decay is random (you can't predict when a nucleus will decay)", accept: [["random|chance|unpredictable|spontaneous|cannot predict|can't predict|cant predict"]] }],
              "Radioactive decay is random, so the number of decays in each time interval varies."
            )
          }
        ],
        rule: { kind: "points", box: "x", marks: 1 },
        markScheme: ["B1 decay is random"],
        explanation: "Each nucleus decays at random, so the count in a fixed time varies around a mean. That is why several readings are averaged."
      });
    }
    return { stem: `A student measures the count from a radioactive source in ${per}, four times: ${anomaly.join(", ")}.`, parts };
  }
};

// ---------------------------------------------------------------------------
// HL2 · Activity and half-life definitions
// ---------------------------------------------------------------------------

const HALF_LIFE_DEF: Point[] = [
  { id: "time", text: "The (average) time taken", accept: [["time|how long|period"]], reject: [["half the time|half of the time|half its life|half of its life"], ["mass", "half|halve*"]] },
  {
    id: "half",
    text: "for half the undecayed nuclei (atoms) to decay, or for the activity (count rate) to halve",
    accept: [["half|halve*|50", "nuclei|nucleus|atoms|activity|count rate|count-rate|countrate|radioactive|isotope|undecayed|decay*"]],
    reject: [["half the time|half of the time|half its life|half of its life"], ["mass", "half|halve*"]]
  }
];

const DEF_STATEMENTS = [
  { text: "Radioactive decay is random.", ticks: ["true"] },
  { text: "The activity of a source is measured in becquerels.", ticks: ["true"] },
  { text: "Heating a source makes it decay faster.", ticks: ["false"] },
  { text: "After two half-lives, none of the source is left.", ticks: ["false"] },
  { text: "One becquerel is one decay each second.", ticks: ["true"] },
  { text: "The half-life of an isotope gets shorter as the source gets older.", ticks: ["false"] },
  { text: "Every nucleus in a sample decays after one half-life.", ticks: ["false"] },
  { text: "We can't predict when one particular nucleus will decay.", ticks: ["true"] },
  { text: "Ionising radiation can remove electrons from atoms.", ticks: ["true"] },
  { text: "A source with a longer half-life loses its activity more quickly.", ticks: ["false"] }
];

type HL2 = { rows: number[] };

export const hl2: Pattern<HL2> = {
  pick(rng) {
    return { rows: rng.shuffle(DEF_STATEMENTS.map((_, i) => i)).slice(0, 4) };
  },
  build(p, difficulty): QuestionContent {
    const unit: QuestionPart = {
      id: "a",
      label: "(a)",
      stem: "Give the unit of activity.",
      boxes: [{ id: "u", label: "Unit:", answer: unitBox(["Bq"], false) }],
      rule: { kind: "all", marks: 1 },
      markScheme: ["B1 becquerel (Bq)"],
      explanation: "Activity is the number of decays each second, measured in becquerels (Bq): 1 Bq = 1 decay per second."
    };
    const def: QuestionPart = {
      id: "b",
      label: "(b)",
      stem: "Define the half-life of a radioactive isotope.",
      boxes: [{ id: "x", label: "Answer:", answer: written(HALF_LIFE_DEF, "The time taken for half the undecayed nuclei to decay.") }],
      rule: { kind: "points", box: "x", marks: 2 },
      markScheme: ["B1 the time taken", "B1 for half the (undecayed) nuclei to decay / for the activity to halve", "Do not credit “half the time to decay” or “the mass halves”."],
      explanation: "Half-life is the time for half the undecayed nuclei in a sample to decay, which is also the time for the activity (or count rate) to fall to half."
    };
    const table: TickTableSpec = {
      type: "tick-table",
      mode: "one",
      columns: [
        { id: "true", text: "true" },
        { id: "false", text: "false" }
      ],
      rows: p.rows.map((i, k) => ({ id: `s${k + 1}`, text: DEF_STATEMENTS[i].text, ticks: DEF_STATEMENTS[i].ticks }))
    };
    const tick: QuestionPart = {
      id: "c",
      label: difficulty === "easy" ? "(b)" : "(c)",
      stem: "Tick one box in each row to show whether the statement is true or false.",
      boxes: [{ id: "t", label: "Statements:", answer: table }],
      rule: { kind: "regions", box: "t", marks: 2, partial: [{ minCorrect: 3, marks: 1 }] },
      markScheme: ["2 marks for all four rows right", "1 mark for three right", ...p.rows.map((i) => `${DEF_STATEMENTS[i].text} ${DEF_STATEMENTS[i].ticks[0]}`)],
      explanation: "Decay is random and unaffected by temperature; a half-life is fixed for an isotope, and the amount left halves each half-life but never reaches zero exactly."
    };
    return {
      stem: "Radioactive sources decay over time.",
      parts: difficulty === "easy" ? [unit, { ...tick, id: "b" }] : [unit, def, tick]
    };
  }
};

// ---------------------------------------------------------------------------
// HL3 · Half-life calculations
// ---------------------------------------------------------------------------

const ISOTOPES = [
  { name: "iodine-131", hl: 8, unit: "days", unitAccept: ["day"] },
  { name: "technetium-99m", hl: 6, unit: "hours", unitAccept: ["h"] },
  { name: "cobalt-60", hl: 5.3, unit: "years", unitAccept: ["yr"] },
  { name: "radon-222", hl: 3.8, unit: "days", unitAccept: ["day"] },
  { name: "sodium-24", hl: 15, unit: "hours", unitAccept: ["h"] },
  { name: "phosphorus-32", hl: 14, unit: "days", unitAccept: ["day"] },
  { name: "strontium-90", hl: 29, unit: "years", unitAccept: ["yr"] },
  { name: "caesium-137", hl: 30, unit: "years", unitAccept: ["yr"] },
  { name: "an isotope of protactinium", hl: 70, unit: "seconds", unitAccept: ["s"] },
  { name: "nitrogen-13", hl: 10, unit: "minutes", unitAccept: ["min"] }
];

const FRACTIONS = [
  { n: 2, frac: "a quarter", pct: "25%" },
  { n: 3, frac: "an eighth", pct: "12.5%" },
  { n: 4, frac: "a sixteenth", pct: "6.25%" },
  { n: 5, frac: "a thirty-second", pct: "3.125%" }
];

type HL3 = { iso: number; A: number; n: number; f: number; mass: boolean };

export const hl3: Pattern<HL3> = {
  pick(rng, difficulty) {
    const n = difficulty === "easy" ? rng.int(1, 2) : rng.int(2, 5);
    return { iso: rng.int(0, ISOTOPES.length - 1), A: rng.int(3, 60) * 2 ** n * (difficulty === "easy" ? 10 : 5), n, f: rng.int(0, FRACTIONS.length - 1), mass: rng.bool() };
  },
  build(p, difficulty): QuestionContent {
    const iso = ISOTOPES[p.iso];
    const end = p.A / 2 ** p.n;
    const t = p.n * iso.hl;
    const unitOf = p.mass ? "mg" : "Bq";
    const halving = Array.from({ length: p.n + 1 }, (_, k) => fmt(p.A / 2 ** k)).join(" → ");
    if (difficulty === "easy" || difficulty === "medium") {
      const parts: QuestionPart[] = [
        {
          id: "a",
          label: "(a)",
          stem: `Calculate the ${p.mass ? "mass of undecayed " + iso.name + " left" : "activity"} after ${fmt(t)} ${iso.unit}.`,
          boxes: [
            {
              id: "e",
              label: p.mass ? "Mass (mg):" : "Activity (Bq):",
              answer: qty(end, [unitOf], { sf: 3 }),
              commonErrors: [
                ...(p.n > 2 ? [{ match: qty(p.A / (2 * p.n), [unitOf], { sf: 3, pot: false }), feedback: "Halve once for every half-life: don't divide by 2 × the number of half-lives." }] : []),
                ...(p.n === 1 ? [{ match: qty(p.A * 2, [unitOf], { sf: 3, pot: false }), feedback: "The activity goes down: halve it." }] : [])
              ]
            }
          ],
          rule: { kind: "final", final: "e", marks: p.n > 1 ? 3 : 2 },
          markScheme: [`M1 for ${fmt(t)} ${iso.unit} = ${p.n} half-li${p.n === 1 ? "fe" : "ves"}`, ...(p.n > 1 ? [`M1 for halving ${p.n} times: ${halving}`] : [`M1 for ${fmt(p.A)} ÷ 2`]), `A1 for ${fmt(end)} ${unitOf}`].slice(0, p.n > 1 ? 3 : 2),
          explanation: `${fmt(t)} ÷ ${fmt(iso.hl)} = ${p.n} half-li${p.n === 1 ? "fe" : "ves"}. ${halving} ${unitOf}.`
        }
      ];
      if (difficulty === "medium") {
        const n2 = p.n + 1;
        parts.push({
          id: "b",
          label: "(b)",
          stem: `How long after the start will the ${p.mass ? "mass" : "activity"} be ${fmt(p.A / 2 ** n2)} ${unitOf}? Give the unit.`,
          boxes: [
            { id: "t", label: "Time:", answer: { ...qty(n2 * iso.hl, iso.unitAccept, { sf: 3 }), unit: { accept: iso.unitAccept, required: true } } }
          ],
          rule: { kind: "final", final: "t", marks: 2 },
          markScheme: [`M1 for ${fmt(p.A)} → ${fmt(p.A / 2 ** n2)} is ${n2} half-lives`, `A1 for ${fmt(n2 * iso.hl)} ${iso.unit}`],
          explanation: `${halving} → ${fmt(p.A / 2 ** n2)}: ${n2} half-lives, so ${n2} × ${fmt(iso.hl)} = ${fmt(n2 * iso.hl)} ${iso.unit}.`
        });
      }
      return { stem: `The half-life of ${iso.name} is ${fmt(iso.hl)} ${iso.unit}. A sample of ${iso.name} has ${p.mass ? `a mass of ${fmt(p.A)} mg` : `an activity of ${fmt(p.A)} Bq`}.`, parts };
    }
    // hard: from a percentage left to the time, then a half-life from start and end values
    const fr = FRACTIONS[p.f];
    const tFr = fr.n * iso.hl;
    const hlB = sig(iso.hl * (1 + (p.A % 7) / 10), 2);
    const nB = p.n;
    return {
      stem: `The half-life of ${iso.name} is ${fmt(iso.hl)} ${iso.unit}.`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: `A hospital stores a sample until its activity has fallen to ${fr.pct} of its starting value. Calculate how long this takes.`,
          boxes: [{ id: "n", label: "Number of half-lives:", answer: plain(fr.n) }, { id: "t", label: "Time:", answer: { ...qty(tFr, iso.unitAccept, { sf: 3 }), unit: { accept: iso.unitAccept, required: true } } }],
          rule: { kind: "final", final: "t", marks: 3, method: [{ box: "n", marks: 2 }] },
          markScheme: [`M1 for 100% → 50% → 25% … (halving to ${fr.pct})`, `M1 for ${fr.n} half-lives`, `A1 for ${fmt(tFr)} ${iso.unit}`],
          explanation: `${fr.pct} is ${fr.frac}, which is \\(\\left(\\frac{1}{2}\\right)^{${fr.n}}\\): ${fr.n} half-lives. ${fr.n} × ${fmt(iso.hl)} = ${fmt(tFr)} ${iso.unit}.`
        },
        {
          id: "b",
          label: "(b)",
          stem: `A different isotope has a count rate of ${fmt(p.A)} counts per minute. After ${fmt(nB * hlB)} ${iso.unit}, its count rate is ${fmt(p.A / 2 ** nB)} counts per minute (corrected for background). Calculate its half-life.`,
          boxes: [
            {
              id: "h",
              label: "Half-life:",
              answer: { ...qty(hlB, iso.unitAccept, { sf: 2 }), unit: { accept: iso.unitAccept, required: true } },
              commonErrors: nB === 2 ? [] : [{ match: qty((nB * hlB) / 2, iso.unitAccept, { sf: 2, pot: false }), feedback: "Count how many times the count rate halves, then divide the time by that number." }]
            }
          ],
          rule: { kind: "final", final: "h", marks: 2 },
          markScheme: [`M1 for ${halving} counts per minute: ${nB} half-lives`, `A1 for ${fmt(nB * hlB)} ÷ ${nB} = ${fmt(hlB)} ${iso.unit}`],
          explanation: `${halving}: the count rate halves ${nB} times, so the half-life is ${fmt(nB * hlB)} ÷ ${nB} = ${fmt(hlB)} ${iso.unit}.`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// HL5 · Which radiation? (absorption data given as numbers; plotting needs M-18)
// ---------------------------------------------------------------------------

const TYPES = ["alpha", "beta", "gamma"] as const;
type Mix = Array<(typeof TYPES)[number]>;
const MIXES: Mix[] = [["alpha"], ["beta"], ["gamma"], ["alpha", "beta"], ["alpha", "gamma"], ["beta", "gamma"]];

type HL5 = { mix: number; bg: number; parts: number[] };

export const hl5: Pattern<HL5> = {
  pick(rng) {
    return { mix: rng.int(0, MIXES.length - 1), bg: rng.int(15, 35), parts: [rng.int(150, 400), rng.int(150, 400), rng.int(150, 400)] };
  },
  build(p, difficulty): QuestionContent {
    const mix = MIXES[p.mix];
    const has = (t: (typeof TYPES)[number]) => mix.includes(t);
    const [a, b, g] = p.parts.map((x, i) => (has(TYPES[i]) ? x : 0));
    const fluct = (x: number, k: number) => x + p.bg + ((p.parts[0] + k * 7) % 9) - 4;
    const none = fluct(a + b + g, 0);
    const paper = fluct(b + g, 1);
    const al = fluct(g, 2);
    const lead = fluct(Math.round(g * 0.05), 3);
    const select: SelectSpec = {
      type: "select",
      options: TYPES.map((t) => ({ id: t, text: t })),
      answers: [...mix],
      fixedOrder: true
    };
    const data = `Count rates (counts per minute): no absorber ${none}; sheet of paper ${paper}; 5 mm of aluminium ${al}; 3 cm of lead ${lead}. The background count rate is about ${p.bg} counts per minute.`;
    const reason: Point[] = [
      { id: "paper", text: has("alpha") ? "The count falls a lot when paper is added, so alpha is emitted" : "Paper makes little difference, so there is no alpha", accept: [["paper", has("alpha") ? "alpha|falls|drops|decreas*|absorb*|stop*|less|lower" : "no alpha|not alpha|no change|same|little|doesnt|does not|hardly|no difference"]] },
      { id: "aluminium", text: has("beta") ? "The count falls further with aluminium, so beta is emitted" : "Aluminium makes little further difference, so there is no beta", accept: [["alumin*", has("beta") ? "beta|falls|drops|decreas*|absorb*|stop*|less|lower" : "no beta|not beta|no change|same|little|doesnt|does not|hardly|no difference"]] },
      { id: "lead", text: has("gamma") ? "Radiation still passes through aluminium (only lead stops it), so gamma is emitted" : "With aluminium the count is down to background, so there is no gamma", accept: [has("gamma") ? ["gamma|lead|through alumin*|passes|still"] : ["background|no gamma|not gamma"]] }
    ];
    const parts: QuestionPart[] = [
      {
        id: "a",
        label: "(a)",
        stem: "Which types of radiation does the source emit? Tick every one.",
        boxes: [{ id: "s", label: "Radiation:", answer: select }],
        rule: mix.length === 2 ? { kind: "regions", box: "s", marks: 2, partial: [{ minCorrect: 1, marks: 1 }] } : { kind: "regions", box: "s", marks: 1, partial: [] },
        markScheme: mix.length === 2 ? [`2 marks for ${mix.join(" and ")} only`, "1 mark for one right (each wrong tick cancels a right one)"] : [`1 mark for ${mix[0]} only (a wrong tick cancels the right one)`],
        explanation: `Paper stops alpha, a few mm of aluminium stops beta, and gamma needs thick lead. Here: ${has("alpha") ? "paper cuts the count, so alpha" : "paper changes little, so no alpha"}; ${has("beta") ? "aluminium cuts it further, so beta" : "aluminium changes little more, so no beta"}; ${has("gamma") ? "the count through aluminium is above background, so gamma" : "through aluminium it is only background, so no gamma"}.`
      }
    ];
    if (difficulty === "hard") {
      parts.push({
        id: "b",
        label: "(b)",
        stem: "Explain how the data show this.",
        boxes: [{ id: "x", label: "Answer:", answer: written(reason, reason.map((r) => r.text).join(". ") + ".") }],
        rule: { kind: "points", box: "x", marks: 3 },
        markScheme: reason.map((r) => `B1 ${r.text}`),
        explanation: parts[0].explanation
      });
    }
    return { stem: `A student places different absorbers between a radioactive source and a detector. ${data}`, parts };
  }
};

// ---------------------------------------------------------------------------
// HL6 · Uses and dangers
// ---------------------------------------------------------------------------

const TRACER_KINDS = [
  { type: "gamma", hl: (k: number) => `${4 + (k % 5)} hours`, ok: true },
  { type: "alpha", hl: (k: number) => `${3 + (k % 6)} hours`, ok: false, why: "Alpha can't get out of the body to the detector, and it is the most ionising inside the body." },
  { type: "gamma", hl: (k: number) => `${20 + 5 * (k % 5)} years`, ok: false, why: "Its half-life is so long that the patient stays radioactive for years." },
  { type: "beta", hl: (k: number) => `${1 + (k % 4)} minutes`, ok: false, why: "Its half-life is so short that it decays before it reaches the organ, and beta is mostly absorbed in the body." }
];
const LETTERS = ["A", "B", "C", "D"];

const USES = [
  {
    use: "A gamma source is used to sterilise medical equipment sealed in plastic bags.",
    q: "Explain why the equipment does not become radioactive.",
    points: [
      { id: "irradiated", text: "The equipment is irradiated, not contaminated (no radioactive material touches or gets inside it)", accept: [["irradiat*|not contaminat*|no contact|doesnt touch|does not touch|no radioactive material|source is outside|outside"]] },
      { id: "gamma", text: "Gamma radiation passes through and doesn't make the material radioactive", accept: [["gamma|radiation", "pass*|through|doesnt|does not|cannot|can't|cant|not"]] }
    ] as Point[]
  },
  {
    use: "A smoke detector contains a small alpha source. Alpha particles ionise the air between two plates so a small current flows.",
    q: "Explain why an alpha source is used, and why it is safe in a home.",
    points: [
      { id: "ionising", text: "Alpha is strongly ionising, so it gives a measurable current, and smoke absorbs it easily", accept: [["ionis*|ioniz*|absorb*|stopped by smoke|smoke stops"]] },
      { id: "range", text: "Alpha has a short range in air (a few cm) and is stopped by the plastic case", accept: [["range|few cm|few centimetres|plastic|case|casing|paper|skin|can't escape|cannot escape|doesnt get out|does not get out"]] },
      { id: "halflife", text: "A long half-life means it lasts for years before it needs replacing", accept: [["half-life|half life|halflife|lasts|years|long time"]] }
    ] as Point[]
  },
  {
    use: "Workers at a nuclear power station wear film badges, and use tongs to handle radioactive samples.",
    q: "Explain how each precaution protects the workers.",
    points: [
      { id: "badge", text: "The film badge measures (records) how much radiation the worker has received", accept: [["badge|film", "measur*|record*|monitor*|dose|how much|detect*|exposure"]] },
      { id: "tongs", text: "Tongs keep the source at a distance from the hands (radiation spreads out and is absorbed by air)", accept: [["tongs|distance|further|far|away|arm's length|arms length"]] },
      { id: "contamination", text: "Using tongs avoids touching the source, keeping radioactive material off the skin (contamination)", accept: [["contaminat*|touch*|skin|on their hands|get on"]] }
    ] as Point[]
  }
];

type HL6 = { u: number; frac: number; age: number; order: number[]; k: number };

export const hl6: Pattern<HL6> = {
  pick(rng) {
    return { u: rng.int(0, USES.length - 1), frac: rng.int(1, 4), age: rng.int(0, 2), order: rng.shuffle([0, 1, 2, 3]), k: rng.int(0, 59) };
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "medium") {
      const TRACERS = p.order.map((kind, i) => ({ ...TRACER_KINDS[kind], name: LETTERS[i], hl: TRACER_KINDS[kind].hl(p.k + i) }));
      const best = TRACERS.find((t) => t.ok)!;
      const gaps: GapsSpec = {
        type: "gaps",
        text: "A source used inside the body should emit [[g1]] radiation, which is [[g2]] ionising and can pass out of the body to a detector. Its half-life should be a few [[g3]].",
        words: { type: ["alpha", "beta", "gamma"], amount: ["weakly", "strongly"], time: ["seconds", "hours", "years"] },
        gaps: [
          { id: "g1", words: "type", answer: ["gamma"] },
          { id: "g2", words: "amount", answer: ["weakly"] },
          { id: "g3", words: "time", answer: ["hours"] }
        ]
      };
      const n = p.frac + 1;
      const years = n * 5700;
      return {
        stem: `A doctor chooses a radioactive tracer to inject into a patient. ${TRACERS.map((t) => `Source ${t.name} emits ${t.type} radiation and has a half-life of ${t.hl}.`).join(" ")}`,
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: "Which source should the doctor use?",
            boxes: [{ id: "c", label: "Source:", answer: choice(`source-${best.name.toLowerCase()}`, TRACERS.map((t) => ({ id: `source-${t.name.toLowerCase()}`, text: `Source ${t.name}`, ...("why" in t && t.why ? { feedback: t.why } : {}) })), true) }],
            rule: { kind: "all", marks: 1 },
            markScheme: [`B1 source ${best.name}`],
            explanation: `Source ${best.name}: gamma passes out of the body to the detector and is the least ionising; a half-life of hours lasts long enough for the scan but soon dies away.`
          },
          {
            id: "b",
            label: "(b)",
            stem: "Choose the words to complete the sentence.",
            boxes: [{ id: "g", label: "Sentence:", answer: gaps }],
            rule: { kind: "regions", box: "g", marks: 2, partial: [{ minCorrect: 2, marks: 1 }] },
            markScheme: ["2 marks for gamma, weakly, hours", "1 mark for two right"],
            explanation: "Gamma is weakly ionising and leaves the body; a half-life of hours is long enough for the test and short enough to keep the dose low."
          },
          {
            id: "c",
            label: "(c)",
            stem: `Carbon-14 has a half-life of 5700 years. A wooden bowl has \\(\\frac{1}{${2 ** n}}\\) of the carbon-14 activity of living wood. Estimate the age of the bowl.`,
            boxes: [{ id: "t", label: "Age (years):", answer: qty(years, ["yr"], { sf: 3 }), commonErrors: n === 2 ? [] : [{ match: qty((5700 * 2 ** n) / 2, ["yr"], { sf: 3, pot: false }), feedback: `\\(\\frac{1}{${2 ** n}}\\) is ${n} halvings, so ${n} half-lives.` }] }],
            rule: { kind: "final", final: "t", marks: 2 },
            markScheme: [`M1 for ${n} half-lives`, `A1 for ${fmt(years)} years`],
            explanation: `\\(\\frac{1}{${2 ** n}} = \\left(\\frac{1}{2}\\right)^{${n}}\\): ${n} half-lives, so ${n} × 5700 = ${fmt(years)} years.`
          }
        ]
      };
    }
    const u = USES[p.u];
    const hlH = 2 + (p.k % 10);
    const a0 = (10 + p.k) * 40;
    const marks = Math.min(u.points.length, 3);
    return {
      stem: u.use,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: u.q,
          boxes: [{ id: "x", label: "Answer:", answer: written(u.points, u.points.map((pt) => pt.text).join(". ") + ".") }],
          rule: { kind: "points", box: "x", marks },
          markScheme: [`Any ${marks === 3 ? "three" : "two"} from:`, ...u.points.map((pt) => `B1 ${pt.text}`)],
          explanation: u.points.map((pt) => pt.text).join(". ") + "."
        },
        {
          id: "b",
          label: "(b)",
          stem: "What is the difference between irradiation and contamination?",
          boxes: [
            {
              id: "y",
              label: "Answer:",
              answer: written(
                [
                  { id: "irr", text: "Irradiation: exposed to radiation from a source outside the object", accept: [["irradiat*", "exposed|radiation|outside|from a source|external"]] },
                  { id: "con", text: "Contamination: radioactive material gets onto or into the object", accept: [["contaminat*", "material|atoms|substance|onto|into|inside|on it|in it|source gets"]] }
                ],
                "Irradiation is when an object is exposed to radiation from a source outside it. Contamination is when radioactive material gets onto or into the object."
              )
            }
          ],
          rule: { kind: "points", box: "y", marks: 2 },
          markScheme: ["B1 irradiation: exposed to radiation from outside", "B1 contamination: radioactive material on or in the object"],
          explanation: "An irradiated object stops receiving radiation when the source is removed. A contaminated object keeps emitting, because the radioactive material is on or in it."
        },
        {
          id: "c",
          label: "(c)",
          stem: `A ${["sample", "source", "tracer"][p.age]} has a half-life of ${hlH} hours and a starting activity of ${fmt(a0)} Bq. Calculate its activity after ${2 * hlH} hours.`,
          boxes: [{ id: "a", label: "Activity (Bq):", answer: qty(a0 / 4, ["Bq"], { sf: 3 }), commonErrors: [{ match: qty(a0 / 2, ["Bq"], { sf: 3, pot: false }), feedback: `${2 * hlH} hours is two half-lives: halve twice.` }] }],
          rule: { kind: "final", final: "a", marks: 2 },
          markScheme: [`M1 for two half-lives: ${fmt(a0)} → ${fmt(a0 / 2)} → ${fmt(a0 / 4)}`, `A1 for ${fmt(a0 / 4)} Bq`],
          explanation: `${2 * hlH} ÷ ${hlH} = 2 half-lives: ${fmt(a0)} → ${fmt(a0 / 2)} → ${fmt(a0 / 4)} Bq.`
        }
      ]
    };
  }
};
