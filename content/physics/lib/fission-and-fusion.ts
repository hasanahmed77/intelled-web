// Nuclear fission and fusion (pattern catalogue:
// content/physics/analysis/patterns/fission-and-fusion.md). Nuclide symbols are
// inline LaTeX (\({}^{235}_{92}\mathrm{U}\)); reactor cross-sections are not drawn.
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import type { GapsSpec, MatchSpec, NumberSpec, TickTableSpec } from "@/features/marking/types";
import { choice, fmt, plain, written, type Pattern, type Point } from "./common";

/** A nuclide as inline-LaTeX content (no delimiters): {}^{235}_{92}\mathrm{U}. */
export function nuclide(mass: number | string, atomic: number | string, symbol: string): string {
  return `{}^{${mass}}_{${atomic}}\\mathrm{${symbol}}`;
}

const NEUTRON = nuclide(1, 0, "n");

// ---------------------------------------------------------------------------
// FF1 · Fission and chain reactions
// ---------------------------------------------------------------------------

const FUELS = [
  { id: "uranium", text: "uranium-235", fuel: true },
  { id: "plutonium", text: "plutonium-239", fuel: true },
  { id: "hydrogen", text: "hydrogen-2", fuel: false },
  { id: "helium", text: "helium-4", fuel: false },
  { id: "carbon", text: "carbon-12", fuel: false },
  { id: "iron", text: "iron-56", fuel: false }
];

const FISSION_POINTS: Point[] = [
  {
    id: "absorb",
    text: "A (slow-moving) neutron is absorbed by a uranium-235 nucleus",
    accept: [["neutron*", "absorb*|captur*|taken in|take* in|enters|hits|collid*|strikes|fired"]],
    reject: [["neutron splits|neutrons split|neutron is split"]]
  },
  { id: "unstable", text: "The nucleus becomes unstable", accept: [["unstable|uranium-236|uranium 236|u-236|u236|236|plutonium-240|plutonium 240|240"]] },
  {
    id: "split",
    text: "It splits into two smaller (daughter) nuclei",
    accept: [["split*|break* up|break* apart|divid*", "two|2|smaller|daughter|lighter|fission product*"]],
    reject: [["electron*", "split*"], ["neutron split*|neutron is split|neutrons are split"]]
  },
  { id: "neutrons", text: "Two or three neutrons are released", accept: [["two|three|2|3|more|further|extra|other", "neutron*"]], reject: [["neutron split*|neutron is split|neutrons are split"]] },
  { id: "energy", text: "Energy is released (as kinetic energy of the products and gamma radiation)", accept: [["energy|kinetic|gamma|heat|thermal", "releas*|given out|give* off|produc*|transferred"]] }
];

const FISSION_MODEL =
  "A slow-moving neutron is absorbed by a uranium-235 nucleus. The nucleus becomes unstable. It splits into two smaller daughter nuclei. Two or three neutrons are released. Energy is released as kinetic energy of the products and gamma radiation.";

const CHAIN_POINTS: Point[] = [
  { id: "released", text: "Each fission releases two or three neutrons", accept: [["neutron*", "releas*|given out|produc*|emitted|give* out|two|three|2|3"]] },
  { id: "absorbed", text: "These neutrons are absorbed by other uranium-235 nuclei", accept: [["absorb*|captur*|hit*|collid*|taken in|enter*", "other|more|further|another|nearby|new"]] },
  { id: "further", text: "causing further fissions", accept: [["further|more|another|other|new|again", "fission*|split*"]] },
  { id: "continues", text: "which release more neutrons, so the reaction keeps going (and can grow)", accept: [["continu*|keeps going|keep going|self-sustain*|self sustain*|repeat*|carries on|grows|increas*|cycle|over and over|chain"]] }
];

const CHAIN_MODEL =
  "Each fission releases two or three neutrons. These neutrons are absorbed by other uranium-235 nuclei, causing further fissions. Each of these releases more neutrons, so the reaction continues.";

type FF1 = { fuel: number; others: number[]; extra: number };

export const ff1: Pattern<FF1> = {
  pick(rng) {
    const fuel = rng.int(0, 1);
    const others = rng.shuffle([2, 3, 4, 5]).slice(0, 3);
    return { fuel, others, extra: rng.int(0, 2) };
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const f = FUELS[p.fuel];
      const gaps: GapsSpec = {
        type: "gaps",
        text: "In nuclear fission, a [[g1]] is absorbed by a large nucleus. The nucleus becomes [[g2]] and splits into two smaller [[g3]] nuclei. Two or three [[g4]] are also released, together with [[g5]].",
        words: { words: ["neutron", "neutrons", "proton", "electrons", "unstable", "stable", "daughter", "parent", "energy", "mass"] },
        gaps: [
          { id: "g1", words: "words", answer: ["neutron"] },
          { id: "g2", words: "words", answer: ["unstable"] },
          { id: "g3", words: "words", answer: ["daughter"] },
          { id: "g4", words: "words", answer: ["neutrons"] },
          { id: "g5", words: "words", answer: ["energy"] }
        ]
      };
      return {
        stem: "Nuclear power stations use nuclear fission.",
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: "Which of these can be used as the fuel in a nuclear fission reactor?",
            boxes: [
              {
                id: "c",
                label: "Fuel:",
                answer: choice(
                  f.id,
                  [f, ...p.others.map((i) => FUELS[i])].map((o) => ({
                    id: o.id,
                    text: o.text,
                    ...(o.id === f.id ? {} : { feedback: `${o.text} is not a fission fuel; fission fuels are large nuclei such as uranium-235 and plutonium-239.` })
                  }))
                )
              }
            ],
            rule: { kind: "all", marks: 1 },
            markScheme: [`B1 for ${f.text}`],
            explanation: "Fission splits large, heavy nuclei. The fuels used are uranium-235 and plutonium-239; light nuclei such as hydrogen and helium are used in fusion, not fission."
          },
          {
            id: "b",
            label: "(b)",
            stem: "Complete the sentences using words from the list.",
            boxes: [{ id: "g", label: "Sentences:", answer: gaps }],
            rule: { kind: "regions", box: "g", marks: 3, partial: [{ minCorrect: 4, marks: 2 }, { minCorrect: 2, marks: 1 }] },
            markScheme: ["3 marks for all five gaps: neutron, unstable, daughter, neutrons, energy", "2 marks for four gaps correct", "1 mark for two or three gaps correct"],
            explanation: "A neutron is absorbed, the nucleus becomes unstable and splits into two daughter nuclei, releasing two or three neutrons and energy."
          }
        ]
      };
    }
    const fuelName = FUELS[p.fuel].text;
    const chainModel = CHAIN_MODEL.replace("uranium-235", fuelName);
    const extras: QuestionPart[] = [
      {
        id: "b",
        label: "(b)",
        stem: "Give one disadvantage of generating electricity using nuclear fission.",
        boxes: [
          {
            id: "x",
            label: "Answer:",
            answer: written(
              [
                {
                  id: "disadvantage",
                  text: "Radioactive waste that stays dangerous for a long time / risk of a serious accident releasing radiation / high decommissioning costs",
                  accept: [["waste"], ["accident*|meltdown|explosion|leak*|disaster|release* radiation|radiation leak*"], ["decommission*|expensive|cost*"], ["terroris*|weapon*"]]
                }
              ],
              "It produces radioactive waste, which stays dangerous for thousands of years."
            )
          }
        ],
        rule: { kind: "points", box: "x", marks: 1 },
        markScheme: ["B1 for radioactive waste (long-lived, hard to store) or the risk of a serious accident (or high decommissioning cost)", "Do not credit “causes pollution” or “greenhouse gases”."],
        explanation: "Nuclear power stations produce radioactive waste that must be stored safely for thousands of years, and an accident can release radioactive material. They do not release carbon dioxide while running."
      },
      {
        id: "b",
        label: "(b)",
        stem: "Explain what would happen if nothing absorbed any of the neutrons released in the reactor.",
        boxes: [
          {
            id: "x",
            label: "Answer:",
            answer: written(
              [
                { id: "more", text: "The number of fissions would increase rapidly (the chain reaction would grow out of control)", accept: [["increas*|grow*|more and more|out of control|uncontrol*|runaway|speed* up|faster|rapid*|exponential*"]] },
                { id: "danger", text: "Energy would be released too quickly: the reactor could overheat or explode (meltdown)", accept: [["overheat*|explo*|meltdown|melt*|too hot|too much energy|dangerous|too quickly|too fast|bomb"]] }
              ],
              "The number of fissions would increase rapidly, so the chain reaction would grow out of control. Energy would be released too quickly and the reactor could overheat and explode."
            )
          }
        ],
        rule: { kind: "points", box: "x", marks: 2 },
        markScheme: ["B1 the rate of fission increases rapidly / the chain reaction is out of control", "B1 the reactor overheats / meltdown / explosion"],
        explanation: "Each fission releases two or three neutrons, so without control rods the number of fissions grows very quickly. Energy is released faster than it can be removed, and the reactor could overheat, melt down or explode."
      },
      {
        id: "b",
        label: "(b)",
        stem: "State the form in which most of the energy released by fission is carried away from the fission.",
        boxes: [
          {
            id: "c",
            label: "Answer:",
            answer: choice("kinetic", [
              { id: "kinetic", text: "kinetic energy of the daughter nuclei and neutrons" },
              { id: "chemical", text: "chemical energy of the uranium", feedback: "Fission is a nuclear process, not a chemical one. The products fly apart with a lot of kinetic energy." },
              { id: "electrical", text: "electrical energy of the electrons", feedback: "Fission involves the nucleus. Most energy is carried as kinetic energy of the fission products." },
              { id: "sound", text: "sound waves in the fuel", feedback: "The products fly apart at high speed: most of the energy is their kinetic energy, which then heats the fuel." }
            ])
          }
        ],
        rule: { kind: "all", marks: 1 },
        markScheme: ["B1 for kinetic energy of the fission products"],
        explanation: "The daughter nuclei and neutrons fly apart at very high speed. Their kinetic energy is shared out by collisions, heating the fuel and the coolant."
      }
    ];
    if (difficulty === "medium") {
      const model = FISSION_MODEL.replace("uranium-235", fuelName);
      return {
        stem: `${fuelName[0].toUpperCase()}${fuelName.slice(1)} is used as the fuel in a nuclear reactor.`,
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: `Describe what happens when a ${fuelName} nucleus undergoes fission.`,
            boxes: [{ id: "x", label: "Answer:", answer: written(FISSION_POINTS.map((pt) => ({ ...pt, text: pt.text.replace("uranium-235", fuelName) })), model) }],
            rule: { kind: "points", box: "x", marks: 4 },
            markScheme: ["Any four from:", ...FISSION_POINTS.map((pt) => `B1 ${pt.text.replace("uranium-235", fuelName)}`), "Do not credit “the neutron splits”."],
            explanation: `${model} It is the ${fuelName} nucleus that splits, not the neutron.`
          },
          extras[p.extra]
        ]
      };
    }
    return {
      stem: `In a nuclear reactor, ${fuelName} nuclei undergo fission.`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: "Explain how a chain reaction is set up in the fuel.",
          boxes: [{ id: "x", label: "Answer:", answer: written(CHAIN_POINTS.map((pt) => ({ ...pt, text: pt.text.replace("uranium-235", fuelName) })), chainModel) }],
          rule: { kind: "points", box: "x", marks: 3 },
          markScheme: ["Any three from:", ...CHAIN_POINTS.map((pt) => `B1 ${pt.text.replace("uranium-235", fuelName)}`)],
          explanation: chainModel
        },
        extras[p.extra]
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// FF2 · The reactor
// ---------------------------------------------------------------------------

const PARTS = [
  { id: "rods", text: "control rods", role: { id: "absorb", text: "absorb neutrons to control the rate of fission" } },
  { id: "moderator", text: "moderator", role: { id: "slow", text: "slows down neutrons so they can be absorbed by uranium-235" } },
  { id: "shield", text: "concrete shielding", role: { id: "stop", text: "absorbs radiation so it does not reach the workers" } },
  { id: "coolant", text: "coolant", role: { id: "carry", text: "carries thermal energy from the core to the boiler" } },
  { id: "fuel", text: "fuel rods", role: { id: "contain", text: "contain the uranium-235 that undergoes fission" } }
];

const CONTROL_POINTS: Point[] = [
  { id: "absorb", text: "Control rods absorb neutrons", accept: [["absorb*|captur*|soak* up|take* in", "neutron*"]], reject: [["absorb* radiation|absorb* the energy|absorb* heat"], ["slow* down the neutrons|slow* the neutrons|slow* neutrons|slow* down neutrons"]] },
  { id: "lower", text: "Lowering the rods further into the core absorbs more neutrons", accept: [["lower*|further in|deeper|push* in|insert*|down|into the core|move* in", "more|fewer|less"]] },
  { id: "fewer", text: "so fewer fissions happen and the rate of reaction (energy output) decreases", accept: [["fewer|less|slow*|decreas*|reduc*|lower", "fission*|reaction*|chain|rate|energy|split*"]] }
];

const CONTROL_MODEL = "Control rods absorb neutrons. Lowering the rods further into the core means more neutrons are absorbed. So fewer fissions happen and the rate of the reaction decreases.";

const TRANSFER_POINTS: Point[] = [
  { id: "nuclear", text: "Energy in the nuclear store of the fuel is released by fission as thermal energy", accept: [["nuclear|fission|uranium|fuel", "thermal|heat*|kinetic"]] },
  { id: "steam", text: "The coolant transfers it to water in the boiler, which boils to make steam", accept: [["steam|boil*|water|vapour"]] },
  { id: "turbine", text: "The steam turns a turbine (kinetic energy)", accept: [["turbine*", "turn*|spin*|rotat*|kinetic|drive*|move*"]] },
  { id: "generator", text: "The turbine turns a generator, which transfers the energy electrically to the grid", accept: [["generator|dynamo", "electric*|turn*|spin*|rotat*|drive*"]] }
];

const TRANSFER_MODEL =
  "Fission releases energy from the nuclear store of the fuel as thermal energy. The coolant carries it to a boiler, where water boils to make steam. The steam turns a turbine, giving it kinetic energy. The turbine turns a generator, which transfers the energy electrically to the grid.";

type FF2 = { parts: number[]; ask: number; Pin: number; eff: number };

export const ff2: Pattern<FF2> = {
  pick(rng) {
    return { parts: rng.shuffle([0, 1, 2, 3, 4]).slice(0, 4), ask: rng.int(0, 2), Pin: rng.int(20, 45) * 100, eff: rng.pick([0.3, 0.32, 0.33, 0.34, 0.35, 0.36, 0.37, 0.38, 0.4]) };
  },
  accept(p) {
    return Number.isInteger(p.Pin * p.eff);
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const items = p.parts.map((i) => PARTS[i]);
      const match: MatchSpec = {
        type: "match",
        left: items.map((it) => ({ id: it.id, text: it.text })),
        right: items.map((it) => it.role),
        answer: Object.fromEntries(items.map((it) => [it.id, it.role.id]))
      };
      return {
        stem: "A nuclear reactor has several parts, each with its own job.",
        parts: [
          {
            id: "a",
            label: "",
            stem: "Match each part of the reactor to its job.",
            boxes: [{ id: "m", label: "Match:", answer: match }],
            rule: { kind: "regions", box: "m", marks: 3, partial: [{ minCorrect: 3, marks: 2 }, { minCorrect: 2, marks: 1 }] },
            markScheme: ["3 marks for all four links correct", "2 marks for three links correct", "1 mark for two links correct"],
            explanation: items.map((it) => `The ${it.text}: ${it.role.text}.`).join("\n")
          }
        ]
      };
    }
    if (difficulty === "medium") {
      const asks = [
        { q: "What is the job of the moderator?", ans: "slow", why: "The moderator slows neutrons down so they are more likely to be absorbed by uranium-235 nuclei." },
        { q: "What is the job of the concrete shielding?", ans: "stop", why: "Thick concrete absorbs the radiation from the core so it does not reach the workers or the surroundings." },
        { q: "What is the job of the coolant?", ans: "carry", why: "The coolant carries thermal energy away from the core to the boiler, where it makes steam." }
      ][p.ask];
      const opts = [
        { id: "slow", text: "to slow down neutrons" },
        { id: "absorb", text: "to absorb neutrons and stop the reaction" },
        { id: "stop", text: "to absorb radiation from the core" },
        { id: "carry", text: "to carry thermal energy away from the core" }
      ];
      return {
        stem: "A nuclear reactor has control rods, a moderator, a coolant and thick concrete shielding.",
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: "Explain how the control rods are used to control the rate of the chain reaction.",
            boxes: [{ id: "x", label: "Answer:", answer: written(CONTROL_POINTS, CONTROL_MODEL) }],
            rule: { kind: "points", box: "x", marks: 3 },
            markScheme: CONTROL_POINTS.map((pt) => `B1 ${pt.text}`).concat("Do not credit “control rods slow down neutrons” (that is the moderator)."),
            explanation: `${CONTROL_MODEL} Raising them lets more neutrons cause fissions, so the rate increases.`
          },
          {
            id: "b",
            label: "(b)",
            stem: asks.q,
            boxes: [{ id: "c", label: "Answer:", answer: choice(asks.ans, opts.map((o) => ({ ...o, ...(o.id === asks.ans ? {} : { feedback: asks.why }) }))) }],
            rule: { kind: "all", marks: 1 },
            markScheme: [`B1 for ${opts.find((o) => o.id === asks.ans)!.text}`],
            explanation: asks.why
          }
        ]
      };
    }
    const Pout = p.Pin * p.eff;
    return {
      stem: "A nuclear power station uses the energy released by fission to generate electricity.",
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: "Describe how the energy released in the reactor is transferred to the electricity grid.",
          boxes: [{ id: "x", label: "Answer:", answer: written(TRANSFER_POINTS, TRANSFER_MODEL) }],
          rule: { kind: "points", box: "x", marks: 4 },
          markScheme: TRANSFER_POINTS.map((pt) => `B1 ${pt.text}`),
          explanation: TRANSFER_MODEL
        },
        {
          id: "b",
          label: "(b)",
          stem: `The reactor releases thermal energy at a rate of ${fmt(p.Pin)} MW. The electrical power output of the power station is ${fmt(Pout)} MW. Calculate the efficiency of the power station as a percentage.`,
          boxes: [
            {
              id: "e",
              label: "Efficiency (%):",
              answer: { type: "number", value: Number((p.eff * 100).toPrecision(12)), alternatives: [p.eff] } as NumberSpec,
              commonErrors: [{ match: { type: "number", value: Number((p.Pin / Pout).toPrecision(12)), accuracy: { kind: "sf", sf: 3 } }, feedback: "Efficiency = useful output ÷ total input: the electrical output goes on top." }]
            }
          ],
          rule: { kind: "final", final: "e", marks: 2 },
          markScheme: [`M1 for \\(\\frac{${fmt(Pout)}}{${fmt(p.Pin)}}\\)`, `A1 for ${fmt(p.eff * 100)}%`],
          explanation: `Efficiency = \\(\\frac{\\text{useful power output}}{\\text{total power input}} = \\frac{${fmt(Pout)}}{${fmt(p.Pin)}} = ${fmt(p.eff)}\\), which is ${fmt(p.eff * 100)}%. The rest is wasted, mostly as thermal energy in the cooling water.`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// FF3 · Fission and fusion equations
// ---------------------------------------------------------------------------

type Nuc = [number, number, string];

const ELEMENT_NAMES: Record<string, string> = { Ba: "barium", Kr: "krypton", Xe: "xenon", Sr: "strontium", Cs: "caesium", Rb: "rubidium" };

const FISSION_SPLITS: Array<{ a: Nuc; b: Nuc; n: number }> = [
  { a: [141, 56, "Ba"], b: [92, 36, "Kr"], n: 3 },
  { a: [140, 54, "Xe"], b: [94, 38, "Sr"], n: 2 },
  { a: [137, 55, "Cs"], b: [96, 37, "Rb"], n: 3 },
  { a: [144, 56, "Ba"], b: [89, 36, "Kr"], n: 3 },
  { a: [139, 54, "Xe"], b: [95, 38, "Sr"], n: 2 },
  { a: [143, 54, "Xe"], b: [90, 38, "Sr"], n: 3 }
];

const FUSIONS: Array<{ ins: Nuc[]; outs: Nuc[] }> = [
  { ins: [[2, 1, "H"], [3, 1, "H"]], outs: [[4, 2, "He"], [1, 0, "n"]] },
  { ins: [[2, 1, "H"], [2, 1, "H"]], outs: [[3, 2, "He"], [1, 0, "n"]] },
  { ins: [[2, 1, "H"], [2, 1, "H"]], outs: [[3, 1, "H"], [1, 1, "H"]] },
  { ins: [[1, 1, "H"], [2, 1, "H"]], outs: [[3, 2, "He"]] },
  { ins: [[3, 2, "He"], [3, 2, "He"]], outs: [[4, 2, "He"], [1, 1, "H"], [1, 1, "H"]] }
];

type FF3 = { kind: "fission" | "fusion"; i: number; hide: number };

export const ff3: Pattern<FF3> = {
  pick(rng, difficulty) {
    if (difficulty === "medium" && rng.bool(0.5)) return { kind: "fusion", i: rng.int(0, FUSIONS.length - 1), hide: rng.int(0, 9) };
    return { kind: "fission", i: rng.int(0, FISSION_SPLITS.length - 1), hide: rng.int(0, 9) };
  },
  build(p, difficulty): QuestionContent {
    if (p.kind === "fusion") {
      const f = FUSIONS[p.i];
      const all = [...f.ins, ...f.outs];
      const target = all.length - 1 - (p.hide % Math.min(2, f.outs.length)); // one of the products
      const [A, Z, sym] = all[target];
      const show = (n: Nuc, k: number) => (k === target ? nuclide("X", "Y", n[2]) : nuclide(n[0], n[1], n[2]));
      const lhs = f.ins.map((n, k) => show(n, k)).join(" + ");
      const rhs = f.outs.map((n, k) => show(n, k + f.ins.length)).join(" + ");
      return {
        stem: `The equation shows a fusion reaction:\n\\(${lhs} \\rightarrow ${rhs}\\)`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "Work out the values of X and Y.",
            boxes: [
              { id: "x", label: "X =", answer: plain(A) },
              { id: "y", label: "Y =", answer: plain(Z) }
            ],
            rule: { kind: "each", marks: { x: 1, y: 1 } },
            markScheme: [`B1 for X = ${A} (mass numbers balance)`, `B1 for Y = ${Z} (atomic numbers balance)`],
            explanation: (() => {
              const others = all.filter((_, k) => k >= f.ins.length && k !== target);
              const tail = (i: 0 | 1) => (others.length ? ` − ${others.map((n) => n[i]).join(" − ")}` : "");
              const inA = f.ins.reduce((t, n) => t + n[0], 0);
              const inZ = f.ins.reduce((t, n) => t + n[1], 0);
              return `Mass numbers balance: ${f.ins.map((n) => n[0]).join(" + ")} = ${inA}, so X = ${inA}${tail(0)} = ${A}. Atomic numbers balance: ${f.ins.map((n) => n[1]).join(" + ")} = ${inZ}, so Y = ${inZ}${tail(1)} = ${Z}. The product is ${sym === "n" ? "a neutron" : sym === "H" ? "an isotope of hydrogen" : "an isotope of helium"}.`;
            })()
          }
        ]
      };
    }
    const s = FISSION_SPLITS[p.i];
    const U = nuclide(235, 92, "U");
    const [first, second] = p.hide % 2 === 0 ? [s.a, s.b] : [s.b, s.a];
    if (difficulty === "medium") {
      return {
        stem: `The equation shows the fission of a uranium-235 nucleus after it absorbs a neutron:\n\\(${NEUTRON} + ${U} \\rightarrow ${nuclide("X", "Y", first[2])} + ${nuclide(second[0], second[1], second[2])} + ${s.n}\\,${NEUTRON}\\)`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "Work out the values of X and Y.",
            boxes: [
              { id: "x", label: "X =", answer: plain(first[0]) },
              { id: "y", label: "Y =", answer: plain(first[1]) }
            ],
            rule: { kind: "each", marks: { x: 1, y: 1 } },
            markScheme: [`B1 for X = ${first[0]}`, `B1 for Y = ${first[1]}`],
            explanation: `Mass numbers: 1 + 235 = 236 = X + ${second[0]} + ${s.n}, so X = ${first[0]}. Atomic numbers: 0 + 92 = 92 = Y + ${second[1]}, so Y = ${first[1]}.`
          }
        ]
      };
    }
    // hard: X and Y in different products, then the neutrons in one daughter nucleus
    const name = ELEMENT_NAMES[first[2]];
    return {
      stem: `The equation shows the fission of a uranium-235 nucleus after it absorbs a neutron:\n\\(${NEUTRON} + ${U} \\rightarrow ${nuclide("X", first[1], first[2])} + ${nuclide(second[0], "Y", second[2])} + ${s.n}\\,${NEUTRON}\\)`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: `Work out the values of X and Y, and the number of neutrons in one nucleus of the ${name} produced.`,
          boxes: [
            { id: "x", label: "X =", answer: plain(first[0]) },
            { id: "y", label: "Y =", answer: plain(second[1]) },
            { id: "n", label: `Neutrons in one ${name} nucleus:`, answer: plain(first[0] - first[1]), ft: { kind: "expression", value: `x - ${first[1]}`, inputs: { x: "a/x" } } }
          ],
          rule: { kind: "each", marks: { x: 1, y: 1, n: 1 } },
          markScheme: [
            `B1 for X = ${first[0]} (mass numbers: 1 + 235 = X + ${second[0]} + ${s.n})`,
            `B1 for Y = ${second[1]} (atomic numbers: 92 = ${first[1]} + Y)`,
            `B1 for ${first[0] - first[1]} neutrons (ft their X − ${first[1]})`
          ],
          explanation: `Mass numbers: 1 + 235 = 236 = X + ${second[0]} + ${s.n} × 1, so X = ${first[0]}. Atomic numbers: 0 + 92 = ${first[1]} + Y + 0, so Y = ${second[1]} (neutrons have no charge). Neutrons in the ${name} nucleus = mass number − atomic number = ${first[0]} − ${first[1]} = ${first[0] - first[1]}.`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Explain why the neutrons released are important for a nuclear reactor.",
          boxes: [
            {
              id: "x",
              label: "Answer:",
              answer: written(
                [
                  { id: "absorbed", text: "They can be absorbed by other uranium-235 nuclei, causing further fissions", accept: [["absorb*|captur*|hit*|collid*|taken in|cause*|trigger*|start*", "fission*|split*|other|more|further|another"]] },
                  { id: "chain", text: "so a chain reaction is set up (the reaction keeps going)", accept: [["chain|continu*|keeps going|keep going|self-sustain*|self sustain*"]] }
                ],
                "They can be absorbed by other uranium-235 nuclei and cause further fissions. So a chain reaction is set up."
              )
            }
          ],
          rule: { kind: "points", box: "x", marks: 2 },
          markScheme: ["B1 they are absorbed by other uranium-235 nuclei, causing further fissions", "B1 so a chain reaction is set up / the reaction continues"],
          explanation: "Each fission releases neutrons that can go on to split more uranium-235 nuclei. This chain reaction keeps the reactor running; control rods absorb some of the neutrons to keep the rate steady."
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// FF4 · Fission vs fusion
// ---------------------------------------------------------------------------

const STATEMENTS: Array<{ text: string; ticks: string[] }> = [
  { text: "A large nucleus splits into smaller nuclei", ticks: ["fission"] },
  { text: "Two small nuclei join to make a larger nucleus", ticks: ["fusion"] },
  { text: "It is the energy source of stars", ticks: ["fusion"] },
  { text: "It is used in nuclear power stations today", ticks: ["fission"] },
  { text: "Energy is released", ticks: ["fission", "fusion"] },
  { text: "A neutron must be absorbed to start it", ticks: ["fission"] },
  { text: "It needs a very high temperature and pressure", ticks: ["fusion"] },
  { text: "It produces long-lived radioactive waste", ticks: ["fission"] },
  { text: "Hydrogen isotopes can be the fuel", ticks: ["fusion"] },
  { text: "Neutrons may be released", ticks: ["fission", "fusion"] }
];

const DIFFERENCE_POINTS: Point[] = [
  { id: "fission", text: "Fission: a large (heavy) nucleus splits into smaller nuclei", accept: [["fission", "split*|break*|divid*"]] },
  { id: "fusion", text: "Fusion: small (light) nuclei join (fuse) to form a larger nucleus", accept: [["fusion", "join*|combin*|fuse*|merg*|stick* together|put together|together"]] }
];

type FF4 = { rows: number[]; where: number };

export const ff4: Pattern<FF4> = {
  pick(rng) {
    return { rows: rng.shuffle(STATEMENTS.map((_, i) => i)).slice(0, 4), where: rng.int(0, 1) };
  },
  accept(p) {
    // at least one row for each, and not every row ticked twice
    const ticks = p.rows.map((i) => STATEMENTS[i].ticks);
    return ticks.some((t) => t.length === 1 && t[0] === "fission") && ticks.some((t) => t.length === 1 && t[0] === "fusion");
  },
  build(p, difficulty): QuestionContent {
    const table: TickTableSpec = {
      type: "tick-table",
      mode: "any",
      columns: [
        { id: "fission", text: "fission" },
        { id: "fusion", text: "fusion" }
      ],
      rows: p.rows.map((i, k) => ({ id: `s${k + 1}`, text: STATEMENTS[i].text, ticks: STATEMENTS[i].ticks }))
    };
    const tablePart: QuestionPart = {
      id: "a",
      label: difficulty === "easy" ? "" : "(a)",
      stem: "Tick the boxes to show whether each statement is true for fission, for fusion, or for both.",
      boxes: [{ id: "t", label: "Table:", answer: table }],
      rule: { kind: "regions", box: "t", marks: 3, partial: [{ minCorrect: 3, marks: 2 }, { minCorrect: 2, marks: 1 }] },
      markScheme: ["3 marks for all four rows correct", "2 marks for three rows correct", "1 mark for two rows correct"],
      explanation: p.rows.map((i) => `${STATEMENTS[i].text}: ${STATEMENTS[i].ticks.join(" and ")}.`).join("\n")
    };
    if (difficulty === "easy") return { stem: "Nuclear fission and nuclear fusion both release energy from nuclei.", parts: [tablePart] };
    return {
      stem: "Nuclear fission and nuclear fusion both release energy from nuclei.",
      parts: [
        tablePart,
        {
          id: "b",
          label: "(b)",
          stem: "Describe the difference between nuclear fission and nuclear fusion.",
          boxes: [{ id: "x", label: "Answer:", answer: written(DIFFERENCE_POINTS, "In fission, a large nucleus splits into two smaller nuclei. In fusion, two small nuclei join together to form a larger nucleus.") }],
          rule: { kind: "points", box: "x", marks: 2 },
          markScheme: DIFFERENCE_POINTS.map((pt) => `B1 ${pt.text}`),
          explanation: "In fission, a large nucleus splits into two smaller nuclei. In fusion, two small nuclei join together to form a larger nucleus. Both release energy."
        },
        {
          id: "c",
          label: "(c)",
          stem: p.where === 0 ? "Where does nuclear fusion happen naturally?" : "Which of these is the main source of the energy released by the Sun?",
          boxes: [
            {
              id: "c",
              label: "Answer:",
              answer:
                p.where === 0
                  ? choice("stars", [
                      { id: "stars", text: "in the cores of stars" },
                      { id: "crust", text: "in the Earth's crust", feedback: "Rocks in the crust contain radioactive isotopes that decay, but fusion needs the huge temperature and pressure in the core of a star." },
                      { id: "atmosphere", text: "in the upper atmosphere", feedback: "The atmosphere is far too cold and thin; fusion happens in the cores of stars." },
                      { id: "reactors", text: "in nuclear power stations", feedback: "Power stations today use fission. Fusion happens naturally only in the cores of stars." }
                    ])
                  : choice("fusion", [
                      { id: "fusion", text: "fusion of hydrogen nuclei to form helium" },
                      { id: "fission", text: "fission of uranium nuclei", feedback: "The Sun is mostly hydrogen; its energy comes from fusing hydrogen into helium." },
                      { id: "burning", text: "burning (combustion) of gases", feedback: "Combustion is a chemical reaction and would release far too little energy. The Sun's energy comes from fusion." },
                      { id: "decay", text: "radioactive decay of helium", feedback: "Helium-4 is stable. The Sun's energy comes from fusing hydrogen into helium." }
                    ])
            }
          ],
          rule: { kind: "all", marks: 1 },
          markScheme: [p.where === 0 ? "B1 for in the cores of stars" : "B1 for fusion of hydrogen nuclei to form helium"],
          explanation: "The cores of stars, including the Sun, are hot and dense enough for hydrogen nuclei to fuse into helium, releasing energy."
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// FF5 · Conditions for fusion
// ---------------------------------------------------------------------------

const TEMP_POINTS: Point[] = [
  { id: "positive", text: "Nuclei are positively charged", accept: [["positiv*|charge*|proton*"]] },
  { id: "repel", text: "so they repel each other (electrostatic repulsion)", accept: [["repel*|repuls*|push* apart|push* away|push* each other"]], reject: [["attract*"]] },
  { id: "speed", text: "A very high temperature gives the nuclei very high speeds (kinetic energy)", accept: [["fast*|speed*|kinetic|energy|velocit*|quickly", "temperature|hot|high|move|moving|travel*|nuclei|particle*"]] },
  { id: "overcome", text: "so they can overcome the repulsion and get close enough to fuse", accept: [["overcome|beat|close enough|get close|come close|collide|close together|fuse|join"]] }
];

const TEMP_MODEL =
  "Nuclei are positively charged. So they repel each other. A very high temperature gives the nuclei very high speeds. So they can overcome the repulsion and get close enough to fuse.";

const PRESSURE_POINTS: Point[] = [
  { id: "density", text: "A high pressure (density) means the nuclei are close together", accept: [["pressure|density|dense|squeez*|compress*", "close|closer|more nuclei|many nuclei|packed|together|space|volume"]] },
  { id: "collisions", text: "so collisions between nuclei happen often enough for fusion to continue", accept: [["collision*|collid*|meet|frequent*|often|more likely|chance"]] }
];

type FF5 = { fuel: number };

export const ff5: Pattern<FF5> = {
  pick(rng) {
    return { fuel: rng.int(0, 5) };
  },
  build(p, difficulty): QuestionContent {
    const fuel = ["two hydrogen-2 nuclei", "a hydrogen-2 nucleus and a hydrogen-3 nucleus", "two helium-3 nuclei", "two hydrogen-1 nuclei (protons)", "a hydrogen-1 nucleus and a hydrogen-2 nucleus", "three helium-4 nuclei"][p.fuel];
    const where = p.fuel >= 3 ? `In the core of a star, ${fuel} fuse.` : `In a fusion reactor, ${fuel} are made to fuse.`;
    const tempPart: QuestionPart = {
      id: "a",
      label: difficulty === "medium" ? "" : "(a)",
      stem: `${where} Explain why fusion only happens at very high temperatures.`,
      boxes: [{ id: "x", label: "Answer:", answer: written(TEMP_POINTS, TEMP_MODEL) }],
      rule: { kind: "points", box: "x", marks: 4 },
      markScheme: [...TEMP_POINTS.map((pt) => `B1 ${pt.text}`), "Do not credit “nuclei attract”."],
      explanation: TEMP_MODEL
    };
    if (difficulty === "medium") return { stem: "Nuclear fusion releases energy.", parts: [tempPart] };
    return {
      stem: "Nuclear fusion releases energy. Scientists are trying to build reactors that use fusion to generate electricity.",
      parts: [
        tempPart,
        {
          id: "b",
          label: "(b)",
          stem: "Fusion also needs a very high pressure. Explain why.",
          boxes: [
            {
              id: "x",
              label: "Answer:",
              answer: written(PRESSURE_POINTS, "A high pressure means the nuclei are packed close together. So collisions between nuclei happen often enough for fusion to keep going.")
            }
          ],
          rule: { kind: "points", box: "x", marks: 2 },
          markScheme: PRESSURE_POINTS.map((pt) => `B1 ${pt.text}`),
          explanation: "At high pressure (high density) there are many nuclei in a small volume, so they collide often and enough fusions happen."
        },
        {
          id: "c",
          label: "(c)",
          stem: "Suggest why it is difficult to build a fusion power station.",
          boxes: [
            {
              id: "x",
              label: "Answer:",
              answer: written(
                [
                  {
                    id: "contain",
                    text: "It is hard to reach and contain such high temperatures and pressures (any material container would melt)",
                    accept: [["contain*|hold|keep|melt*|vaporis*|vaporiz*|magnetic|achiev*|reach|create|maintain*|produce", "temperature*|hot|pressure*|plasma|million*"]]
                  }
                ],
                "It is very hard to reach and contain such high temperatures and pressures, because any material container would melt."
              )
            }
          ],
          rule: { kind: "points", box: "x", marks: 1 },
          markScheme: ["B1 for: very high temperatures and pressures are hard to achieve or contain (a container would melt)"],
          explanation: "The fuel must be millions of degrees hot and at high pressure. Reaching and containing these conditions is very difficult (it takes strong magnetic fields), and so far more energy is put in than is got out."
        }
      ]
    };
  }
};

