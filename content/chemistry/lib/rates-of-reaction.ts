// Rates of reaction (pattern catalogue: content/chemistry/analysis/patterns/rates-of-reaction.md). Spec 3C
// (both papers) and 3D (reaction profiles, C: Paper 2 only, asked in rr3's hard version on Paper 2).
// Not asked: plotting results and drawing tangents or curves (M-18, M-9); readings are given as numbers.
import type {
  QuestionContent,
  QuestionPart,
} from "@/features/content/template";
import {
  calc,
  explain,
  fmt,
  pickOne,
  plain,
  s3,
  tickOne,
  type Pattern,
  type Point,
} from "./common";

const EXPERIMENTS = [
  {
    words:
      "A student adds marble chips (calcium carbonate) to dilute hydrochloric acid in a conical flask and collects the carbon dioxide in a gas syringe.",
    gas: "carbon dioxide",
    measure: "volume",
    unit: "cm³",
    rateUnit: "cm³/s",
  },
  {
    words:
      "A student adds magnesium ribbon to dilute hydrochloric acid and collects the hydrogen in a gas syringe.",
    gas: "hydrogen",
    measure: "volume",
    unit: "cm³",
    rateUnit: "cm³/s",
  },
  {
    words:
      "A student puts a flask of dilute hydrochloric acid and marble chips on a balance, with a cotton wool plug in its neck, and records the loss in mass as carbon dioxide escapes.",
    gas: "carbon dioxide",
    measure: "mass lost",
    unit: "g",
    rateUnit: "g/s",
  },
  {
    words:
      "A student adds manganese(IV) oxide to hydrogen peroxide solution and collects the oxygen in an upside-down measuring cylinder full of water.",
    gas: "oxygen",
    measure: "volume",
    unit: "cm³",
    rateUnit: "cm³/s",
  },
];

const FACTORS = [
  {
    change: "uses smaller marble chips with the same total mass",
    effect: "faster",
    why: "surface",
    wrong:
      "The smaller chips have a larger surface area, so the reaction is faster.",
  },
  {
    change: "uses more concentrated acid",
    effect: "faster",
    why: "concentration",
    wrong:
      "More concentrated acid has more acid particles in the same volume, so the reaction is faster.",
  },
  {
    change: "heats the acid before adding it",
    effect: "faster",
    why: "temperature",
    wrong: "A higher temperature makes the reaction faster.",
  },
  {
    change: "uses more dilute acid",
    effect: "slower",
    why: "concentration",
    wrong:
      "More dilute acid has fewer acid particles in the same volume, so the reaction is slower.",
  },
  {
    change: "cools the acid in ice before adding it",
    effect: "slower",
    why: "temperature",
    wrong: "A lower temperature makes the reaction slower.",
  },
  {
    change: "uses larger lumps with the same total mass",
    effect: "slower",
    why: "surface",
    wrong:
      "Larger lumps have a smaller surface area, so the reaction is slower.",
  },
] as const;

export const COLLISION: Record<string, Point[]> = {
  surface: [
    {
      id: "area",
      text: "Smaller pieces have a larger surface area (more particles exposed)",
      accept: [
        [
          "larger|bigger|greater|more|increase*|smaller",
          "surface area|surface|exposed",
        ],
      ],
      reject: [
        [
          "smaller surface area|less surface area|lower surface area|decreased surface area",
        ],
      ],
    },
    {
      id: "frequent",
      text: "so there are more frequent collisions (more collisions per second)",
      accept: [
        [
          "more frequent|frequency|more often|per second|per unit time|every second|in a given time|rate of collision*|more successful collisions per|collide more often",
        ],
      ],
      reject: [["lower frequency|less frequent|fewer collisions|less often|collide less|frequency of collisions decreas*"]],
    },
  ],
  concentration: [
    {
      id: "particles",
      text: "There are more acid particles in the same volume",
      accept: [
        [
          "more|greater number of|increase*",
          "particle*|ion*|molecule*",
          "volume|space|same amount of|per cm|crowded|closer",
        ],
      ],
      reject: [["fewer particles|less particles"]],
    },
    {
      id: "frequent",
      text: "so there are more frequent collisions (more collisions per second)",
      accept: [
        [
          "more frequent|frequency|more often|per second|per unit time|every second|in a given time|rate of collision*|collide more often",
        ],
      ],
      reject: [["lower frequency|less frequent|fewer collisions|less often|collide less|frequency of collisions decreas*"]],
    },
  ],
  temperature: [
    {
      id: "energy",
      text: "The particles have more kinetic energy (move faster)",
      accept: [
        ["more|greater|higher|increase*", "kinetic energy|energy|faster|speed"],
      ],
      reject: [["less energy|lower energy|slower|lower activation energy|lowers the activation energy|reduces the activation energy|reduced activation energy|decreases the activation energy|less activation energy|activation energy is lower*|activation energy decreas*|higher activation energy|more activation energy|activation energy increas*|increases the activation energy|activation energy is higher"]],
    },
    {
      id: "frequent",
      text: "so they collide more often (more frequent collisions)",
      accept: [
        [
          "more frequent|frequency|more often|per second|per unit time|every second|in a given time|rate of collision*|collide more often",
        ],
      ],
      reject: [["lower frequency|less frequent|fewer collisions|less often|collide less|frequency of collisions decreas*"]],
    },
    {
      id: "activation",
      text: "and more of the collisions have energy equal to or greater than the activation energy (more successful collisions)",
      accept: [
        ["activation energy|minimum energy|enough energy|sufficient energy", "more|greater|higher|larger|most|proportion|fraction|percentage|enough|exceed*|above|over|equal"],
        ["more successful|more effective|successful collisions|effective collisions"],
      ],
      reject: [["lower activation energy|lowers the activation energy|reduces the activation energy|reduced activation energy|decreases the activation energy|less activation energy|activation energy is lower*|activation energy decreas*|higher activation energy|more activation energy|activation energy increas*|increases the activation energy|activation energy is higher|fewer successful|less successful"]],
    },
  ],
};

// ---------------------------------------------------------------------------
// RR1 · Measuring rate, and RR2 · effects of conditions and collision theory
// ---------------------------------------------------------------------------

type RR = { e: number; f: number; t: number; v: number; k: number };

export const rr1: Pattern<RR> = {
  pick(rng) {
    return {
      e: rng.int(0, EXPERIMENTS.length - 1),
      f: rng.int(0, FACTORS.length - 1),
      t: rng.pick([20, 30, 40, 50, 60, 80, 90, 120]),
      v: rng.int(24, 96),
      k: rng.int(0, 2),
    };
  },
  accept(p) {
    // Chip sizes only make sense for the marble-chip experiments.
    // Every change is to the acid or the chips, so the experiment must use acid.
    const words = EXPERIMENTS[p.e].words;
    return words.includes("acid") && (FACTORS[p.f].why !== "surface" || words.includes("marble"));
  },
  build(p, difficulty): QuestionContent {
    const E = EXPERIMENTS[p.e];
    const isMass = E.measure === "mass lost";
    const amount = isMass ? p.v / 100 : p.v;
    const rate = amount / p.t;
    const rateLabel = `Mean rate (${E.rateUnit}):`;
    const meanRate = calc(
      "b",
      "(b)",
      `In the first ${p.t} s, ${isMass ? `the mass of the flask falls by ${fmt(amount)} g` : `${amount} cm³ of ${E.gas} is collected`}. Calculate the mean rate of reaction in ${E.rateUnit}.`,
      {
        label: rateLabel,
        answer: plain(rate, 3),
        errors: [{ match: plain(p.t / amount, 3), feedback: `Mean rate = ${isMass ? "mass lost" : "volume of gas"} ÷ time.` }].filter((e) => Math.abs(e.match.value - rate) > 0.02 * rate),
      },
      2,
      [`M1 ${fmt(amount)} ÷ ${p.t}`, `A1 ${s3(rate)} ${E.rateUnit}`],
      `Mean rate = ${fmt(amount)} ÷ ${p.t} = ${s3(rate)} ${E.rateUnit}.`,
    );
    const variables = tickOne(
      "a",
      "(a)",
      "The student investigates how the concentration of the acid affects the rate. Tick one box in each row to show the type of each variable.",
      ["independent", "dependent", "control"],
      [
        ["concentration of the acid", "independent"],
        [
          isMass
            ? "mass lost in each 30 s"
            : `volume of ${E.gas} collected in each 30 s`,
          "dependent",
        ],
        ["temperature of the acid", "control"],
        ["volume of acid used", "control"],
      ],
      2,
      "The independent variable is the one changed (concentration). The dependent variable is the one measured (the gas or mass lost). Everything else, such as temperature and the volume of acid, is kept the same.",
    );
    const F = FACTORS[p.f];
    const effect = pickOne(
      "c",
      "(c)",
      `The student repeats the experiment but ${F.change}. Everything else stays the same. What happens to the rate of reaction?`,
      F.effect === "faster" ? "it increases" : "it decreases",
      [
        [F.effect === "faster" ? "it decreases" : "it increases", F.wrong],
        ["it stays the same", F.wrong],
      ],
      F.wrong,
    );
    const why = explain(
      "c",
      "(c)",
      `The student repeats the experiment but ${F.change
        .replace(/^uses (more|smaller|larger)/, "uses $1")
        .replace("heats", "heats")
        .replace(
          "cools",
          "cools",
        )}. Explain, in terms of particles, the effect on the rate of reaction.`,
      COLLISION[F.why].map((pt) => (F.effect === "slower" ? slower(pt) : pt)),
      F.why === "temperature" ? 3 : 2,
      F.effect === "faster"
        ? COLLISION[F.why].map((x) => x.text).join(", ") +
            "; the rate increases."
        : `The opposite of a faster reaction: ${COLLISION[F.why].map((x) => slower(x).text).join(", ")}; the rate decreases.`,
    );
    if (difficulty === "easy")
      return { stem: E.words, parts: [variables, meanRate, effect] };
    if (difficulty === "medium") return { stem: E.words, parts: [variables, meanRate, why] };
      return {
        stem: E.words,
        parts: [
          { ...meanRate, id: "a", label: "(a)" },
          { ...effect, id: "b", label: "(b)" },
          why,
        ],
      };
    // Hard: rates over two intervals and why the rate falls.
    const later = Math.round(amount * 0.35 * 100) / 100;
    const falls: Point[] = [
      {
        id: "used",
        text: "The reactants are used up (the acid becomes less concentrated)",
        accept: [
          [
            "used up|run out|runs out|less acid|fewer acid|concentration decreas*|less concentrated|lower concentration|fewer particles|less reactant*|reactant* decreas*",
          ],
        ],
      },
      {
        id: "fewer",
        text: "so there are fewer collisions per second",
        accept: [
          [
            "fewer collisions|less collisions|less frequent|fewer frequent|collide less|frequency of collisions decreas*|fewer successful",
          ],
        ],
      },
    ];
    return {
      stem: E.words,
      parts: [
        { ...meanRate, id: "a", label: "(a)" },
        calc(
          "b",
          "(b)",
          `In the next ${p.t} s only a further ${fmt(isMass ? later : Math.round(later))} ${E.unit} ${isMass ? "is lost" : "is collected"}. Calculate the mean rate in this second interval.`,
          {
            label: rateLabel,
            answer: plain((isMass ? later : Math.round(later)) / p.t, 3),
          },
          1,
          [
            `B1 ${s3((isMass ? later : Math.round(later)) / p.t)} ${E.rateUnit}`,
          ],
          `${fmt(isMass ? later : Math.round(later))} ÷ ${p.t} = ${s3((isMass ? later : Math.round(later)) / p.t)} ${E.rateUnit}.`,
        ),
        explain(
          "c",
          "(c)",
          "Explain, in terms of particles, why the rate decreases as the reaction goes on.",
          falls,
          2,
          "As the reaction goes on the reactant particles are used up, so the acid is less concentrated and there are fewer collisions per second.",
        ),
        { ...why, id: "d", label: "(d)" },
      ],
    };
  },
};

/** The same point for the slower direction: larger → smaller, more → fewer. */
function slower(pt: Point): Point {
  const map: Record<string, Point> = {
    area: {
      id: "area",
      text: "Larger pieces have a smaller surface area (fewer particles exposed)",
      accept: [["smaller|less|lower|decreas*", "surface area|surface|exposed"]],
      reject: [
        [
          "larger surface area|bigger surface area|greater surface area|more surface area",
        ],
      ],
    },
    particles: {
      id: "particles",
      text: "There are fewer acid particles in the same volume",
      accept: [
        ["fewer|less|lower number|decreas*", "particle*|ion*|molecule*"],
      ],
      reject: [["more particles"]],
    },
    energy: {
      id: "energy",
      text: "The particles have less kinetic energy (move more slowly)",
      accept: [
        [
          "less|lower|decreas*|slower|more slowly",
          "kinetic energy|energy|move|speed",
        ],
      ],
      reject: [["more energy|higher energy|faster|lower activation energy|lowers the activation energy|reduces the activation energy|reduced activation energy|decreases the activation energy|less activation energy|activation energy is lower*|activation energy decreas*|higher activation energy|more activation energy|activation energy increas*|increases the activation energy|activation energy is higher"]],
    },
    frequent: {
      id: "frequent",
      text: "so there are less frequent collisions (fewer collisions per second)",
      accept: [
        [
          "less frequent|fewer collisions|less often|collide less|lower frequency|frequency .* decreas*|fewer successful",
        ],
      ],
    },
    activation: {
      id: "activation",
      text: "and fewer of the collisions have energy equal to or greater than the activation energy (fewer successful collisions)",
      accept: [
        ["activation energy|minimum energy|enough energy|sufficient energy", "fewer|less|smaller|lower proportion|lower fraction|lower percentage|not enough|below"],
        ["fewer successful|less successful|fewer effective|less effective"],
      ],
      reject: [["lower activation energy|lowers the activation energy|reduces the activation energy|reduced activation energy|decreases the activation energy|less activation energy|activation energy is lower*|activation energy decreas*|higher activation energy|more activation energy|activation energy increas*|increases the activation energy|activation energy is higher|more successful"]],
    },
  };
  return map[pt.id];
}

// ---------------------------------------------------------------------------
// RR3 · Catalysts (and reaction profiles, 3D, Paper 2 hard)
// ---------------------------------------------------------------------------

const CATALYSTS = [
  {
    reaction: "the decomposition of hydrogen peroxide",
    products: "water and oxygen",
    options: ["manganese(IV) oxide", "copper(II) oxide", "zinc oxide", "sand"],
    times: [20, 95, 160, 0],
  },
  {
    reaction: "the decomposition of hydrogen peroxide",
    products: "water and oxygen",
    options: [
      "lead(IV) oxide",
      "manganese(IV) oxide",
      "iron(III) oxide",
      "glass beads",
    ],
    times: [45, 18, 130, 0],
  },
];

export const HOW_CATALYST: Point[] = [
  {
    id: "pathway",
    text: "A catalyst provides an alternative reaction pathway",
    accept: [["alternative|different|another|other|new", "pathway|route|path|mechanism"]],
  },
  {
    id: "lower",
    text: "with a lower activation energy",
    accept: [
      [
        "lower*|reduc*|less|decreas*",
        "activation energy|energy needed|minimum energy|energy barrier",
      ],
    ],
    reject: [
      [
        "higher activation energy|increases the activation energy|more activation energy",
      ],
    ],
  },
];

type RR3 = { c: number; vol: number; v: number };

function catalysts(withProfile: boolean): Pattern<RR3> {
  return {
    pick(rng) {
      return {
        c: rng.int(0, 1),
        vol: rng.pick([40, 50, 60, 80, 100]),
        v: rng.int(0, 2),
      };
    },
    build(p, difficulty): QuestionContent {
      const C = CATALYSTS[p.c];
      const rows = C.options.map((o, k) => ({ o, t: C.times[k] }));
      const fastest = rows.filter((r) => r.t > 0).sort((a, b) => a.t - b.t)[0];
      const table = rows
        .map(
          (r) =>
            `${r.o}: ${r.t > 0 ? `${r.t} s` : "no oxygen collected after 300 s"}`,
        )
        .join("; ");
      const stem = `A student investigates catalysts for ${C.reaction}. For each solid, the student times how long it takes to collect ${p.vol} cm³ of oxygen. Results: ${table}.`;
      const best = pickOne(
        "a",
        "(a)",
        "Which solid is the best catalyst for this reaction?",
        fastest.o,
        rows
          .filter((r) => r.o !== fastest.o)
          .map(
            (r) =>
              [
                r.o,
                r.t > 0
                  ? `This took ${r.t} s; another solid gave ${p.vol} cm³ more quickly.`
                  : "With this solid the reaction was no faster: it is not a catalyst here.",
              ] as [string, string],
          ),
        `${fastest.o} gave ${p.vol} cm³ of oxygen in the shortest time (${fastest.t} s), so it speeds up the reaction most.`,
      );
      const define = pickOne(
        "b",
        "(b)",
        "What is a catalyst?",
        "a substance that speeds up a reaction without being used up",
        [
          [
            "a substance that slows down a reaction",
            "A catalyst increases the rate of reaction.",
          ],
          [
            "a substance that is used up as it speeds up a reaction",
            "A catalyst is not used up: it is still there, unchanged in mass, at the end.",
          ],
          [
            "a reactant that is added in excess",
            "A catalyst is not a reactant; it isn't used up.",
          ],
        ],
        "A catalyst increases the rate of a reaction without being chemically changed or used up at the end.",
      );
      const rate = calc(
        "b",
        "(b)",
        `Calculate the mean rate of oxygen production with ${fastest.o}.`,
        {
          label: "Mean rate (cm³/s):",
          answer: plain(p.vol / fastest.t, 3),
          errors: [
            {
              match: plain(fastest.t / p.vol, 3),
              feedback: "Mean rate = volume ÷ time.",
            },
          ],
        },
        2,
        [`M1 ${p.vol} ÷ ${fastest.t}`, `A1 ${s3(p.vol / fastest.t)} cm³/s`],
        `${p.vol} ÷ ${fastest.t} = ${s3(p.vol / fastest.t)} cm³/s.`,
      );
      const unchanged = pickOne(
        "c",
        "(c)",
        "How could the student show that the catalyst was not used up?",
        "filter it out, dry it and weigh it: the mass is the same as at the start",
        [
          [
            "add more hydrogen peroxide and see if it stops fizzing",
            "That shows the hydrogen peroxide was used up, not whether the solid was.",
          ],
          [
            "measure the temperature of the mixture",
            "The temperature doesn't show whether the solid is used up.",
          ],
          [
            "weigh the oxygen collected",
            "That measures a product, not the catalyst.",
          ],
        ],
        "A catalyst is not used up: its mass at the end is the same as at the start.",
      );
      if (difficulty === "easy")
        return {
          stem: stem.replace(/ For each.*$/, "") + ` Results: ${table}.`,
          parts: [best, define, unchanged],
        };
      const how = explain(
        "d",
        "(d)",
        "Explain how a catalyst increases the rate of a reaction.",
        HOW_CATALYST,
        2,
        "A catalyst provides an alternative pathway with a lower activation energy, so more collisions have enough energy to react.",
      );
      if (difficulty === "medium")
        return { stem, parts: [best, rate, { ...how, id: "c", label: "(c)" }] };
      const profile: QuestionPart = pickOne(
        "d",
        "(d)",
        "On a reaction profile, what does the catalyst change?",
        "it lowers the activation energy (the peak is lower)",
        [
          [
            "it lowers ΔH (the products are lower)",
            "ΔH, the difference between reactants and products, is the same with or without a catalyst.",
          ],
          [
            "it raises the activation energy",
            "A catalyst gives a route with a lower activation energy.",
          ],
          [
            "it raises the energy of the reactants",
            "The reactants and products stay at the same energy levels.",
          ],
        ],
        "With a catalyst the peak of the reaction profile is lower (lower activation energy); the reactant and product levels, and so ΔH, do not change.",
      );
      return {
        stem,
        parts: withProfile
          ? [best, rate, { ...how, id: "c", label: "(c)" }, profile]
          : [
              best,
              rate,
              { ...how, id: "c", label: "(c)" },
              { ...unchanged, id: "d", label: "(d)" },
            ],
      };
    },
  };
}

/** Catalysts (3C), both papers. */
export const rr3 = catalysts(false);
/** Catalysts with the reaction profile (3C, 3D): Paper 2, where 3D's C statement is set. */
export const rr3Profile = catalysts(true);
