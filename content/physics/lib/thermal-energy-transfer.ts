// Conduction, convection and radiation (pattern catalogue:
// content/physics/analysis/patterns/thermal-energy-transfer.md). TH4 (sketching
// temperature–time curves and tangents) needs C-6 and M-9; TH5's bar chart needs M-18.
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import type { TickTableSpec } from "@/features/marking/types";
import { choice, written, type Pattern, type Point } from "./common";

const PARTICLES = "particle*|atom*|ion*|molecule*";

// ---------------------------------------------------------------------------
// TH1 · Conduction and convection
// ---------------------------------------------------------------------------

const METHODS = [
  { id: "conduction", text: "conduction" },
  { id: "convection", text: "convection" },
  { id: "radiation", text: "radiation" }
];

const SITUATIONS: Array<{ text: string; method: string }> = [
  { text: "The handle of a metal spoon left in hot soup gets hot", method: "conduction" },
  { text: "The base of a saucepan on a hot plate passes energy to the water touching it", method: "conduction" },
  { text: "A cold metal railing feels cold to touch", method: "conduction" },
  { text: "Warm air above a radiator rises and circulates around a room", method: "convection" },
  { text: "Water at the bottom of a kettle is heated and moves upwards", method: "convection" },
  { text: "Smoke from a candle in a box is carried up a chimney by moving air", method: "convection" },
  { text: "Energy from the Sun reaches the Earth through space", method: "radiation" },
  { text: "Your face feels warm when you sit near a campfire", method: "radiation" },
  { text: "A thermal imaging camera detects a person in the dark", method: "radiation" }
];

const CONDUCTION_POINTS: Point[] = [
  {
    id: "vibrate",
    text: "Particles at the hot end gain energy and vibrate more (faster)",
    accept: [[PARTICLES, "vibrat*|kinetic energy|move faster|gain energy|more energy"]],
    reject: [["particles expand|atoms expand|molecules expand|particles get bigger"]]
  },
  {
    id: "pass",
    text: "They collide with neighbouring particles and pass on the vibrations (energy)",
    accept: [["collid*|collision*|bump*|knock*|pass*|transfer*|hit*", "neighbour*|next|adjacent|other particle*|nearby|cooler particle*|surrounding"]]
  },
  {
    id: "electrons",
    text: "Free (delocalised) electrons gain energy and move through the metal, carrying energy",
    accept: [["free electron*|delocalised electron*|delocalized electron*|electrons", "move*|travel*|carr*|transfer*|drift*|flow*|collid*"]]
  },
  {
    id: "direction",
    text: "Energy is transferred from the hot end to the cold end",
    accept: [["from the hot*|from hot*|from the heated|from the warm*", "to the cold*|to cold*|to the cool*|to the other end|to the far end"]]
  }
];

const CONDUCTION_MODEL =
  "The particles at the heated end gain energy and vibrate more. They collide with neighbouring particles and pass on the vibrations. Free electrons also gain energy and move through the metal, carrying energy. So energy is transferred from the hot end to the cold end.";

const CONVECTION_SCENES = [
  {
    stem: "An electric heater is placed near the floor on one side of a cold room. After a while, air circulates around the whole room.",
    fluid: "air",
    near: "the heater"
  },
  {
    stem: "A pan of cold water is heated from below on a stove. Food colouring dropped into the water shows that the water circulates.",
    fluid: "water",
    near: "the base of the pan"
  },
  {
    stem: "A lit candle stands under one chimney of a box that has two chimneys. Smoke from a smouldering paper held above the other chimney is drawn down into the box and out through the chimney above the candle.",
    fluid: "air",
    near: "the candle"
  },
  {
    stem: "A hot water tank is heated by an electric heater near the bottom of the tank. After a while, all the water in the tank is hot.",
    fluid: "water",
    near: "the heater"
  },
  {
    stem: "A radiator is fixed to the wall of a cold room. After a while, the whole room is warm.",
    fluid: "air",
    near: "the radiator"
  },
  {
    stem: "On a sunny day the ground near a beach becomes much warmer than the sea. Air flows from the sea towards the land, and higher up the air flows back out to sea.",
    fluid: "air",
    near: "the warm ground"
  }
];

function convectionPoints(fluid: string): Point[] {
  const f = fluid === "water" ? "water|liquid|fluid" : "air|gas|fluid";
  return [
    { id: "heated", text: `The ${fluid} near the heat source is heated (gains energy)`, accept: [[f, "heated|heats up|warm*|gains energy|gain energy|hot*|temperature increas*"]] },
    {
      id: "particles",
      text: "Its particles move faster and further apart",
      accept: [["particle*|molecule*", "faster|further apart|farther apart|spread out|more kinetic|move apart|space* between|more energy"]],
      reject: [["particles expand|molecules expand|particles get bigger|particles get larger"]]
    },
    { id: "expands", text: `The ${fluid} expands`, accept: [["expand*|volume increas*"]], reject: [["particles expand|molecules expand"]] },
    { id: "density", text: "so it becomes less dense", accept: [["less dense|lower density|density decreas*|decrease* in density|density goes down|density falls|lighter"]], reject: [["particles become less dense|particles are less dense|particles get less dense|molecules become less dense|particles get lighter|particles become lighter"]] },
    { id: "rises", text: `The warmer, less dense ${fluid} rises`, accept: [["rise*|rising|goes up|go up|moves up|move up|float*|upward*"]], reject: [["heat rises|heat goes up|heat rise"]] },
    {
      id: "sinks",
      text: `Cooler, denser ${fluid} sinks to take its place, setting up a convection current`,
      accept: [["cool*|cold*|dens*", "sink*|fall*|goes down|go down|moves down|move down|downward*|replace*|take* its place"]]
    }
  ];
}

type TH1 = { rows: number[]; scene: number };

export const th1: Pattern<TH1> = {
  pick(rng, difficulty) {
    const byMethod = (m: string) => SITUATIONS.map((s, i) => ({ s, i })).filter((x) => x.s.method === m).map((x) => x.i);
    const rows = rng.shuffle(["conduction", "convection", "radiation"].map((m) => rng.pick(byMethod(m))));
    if (difficulty === "easy") {
      const extra = rng.pick(SITUATIONS.map((_, i) => i).filter((i) => !rows.includes(i)));
      rows.splice(rng.int(0, 3), 0, extra);
    }
    return { rows, scene: rng.int(0, CONVECTION_SCENES.length - 1) };
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const table: TickTableSpec = {
        type: "tick-table",
        mode: "one",
        columns: METHODS,
        rows: p.rows.map((i, k) => ({ id: `s${k + 1}`, text: SITUATIONS[i].text, ticks: [SITUATIONS[i].method] }))
      };
      return {
        stem: "Energy can be transferred by conduction, convection and radiation.",
        parts: [
          {
            id: "a",
            label: "",
            stem: "Complete the table by ticking one box in each row to show the main way energy is transferred.",
            boxes: [{ id: "t", label: "Table:", answer: table }],
            rule: { kind: "regions", box: "t", marks: 3, partial: [{ minCorrect: 3, marks: 2 }, { minCorrect: 2, marks: 1 }] },
            markScheme: ["3 marks for all four rows correct", "2 marks for three rows correct", "1 mark for two rows correct", "A row with more than one tick scores 0"],
            explanation: p.rows
              .map((i) => `${SITUATIONS[i].text}: ${SITUATIONS[i].method}.`)
              .join("\n")
              .concat("\nConduction is through a material (mainly solids), convection is the movement of a heated fluid, and radiation (infrared) needs no medium.")
          }
        ]
      };
    }
    if (difficulty === "medium") {
      return {
        stem: "A student holds one end of a long copper rod in a Bunsen burner flame. After a short time, the other end of the rod becomes hot.",
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: "Explain how energy is transferred along the rod by conduction.",
            boxes: [{ id: "x", label: "Answer:", answer: written(CONDUCTION_POINTS, CONDUCTION_MODEL) }],
            rule: { kind: "points", box: "x", marks: 3 },
            markScheme: [
              "Any three from:",
              "B1 particles at the hot end gain energy and vibrate more",
              "B1 they collide with neighbouring particles, passing on the vibrations",
              "B1 free electrons gain energy and move through the metal",
              "B1 energy is transferred from the hot end to the cold end"
            ],
            explanation: `${CONDUCTION_MODEL} Metals conduct well because of their free electrons; particles do not get bigger or move along the rod.`
          },
          {
            id: "b",
            label: "(b)",
            stem: "The student repeats the experiment with a glass rod of the same size. Which statement explains why the far end of the glass rod takes much longer to get hot?",
            boxes: [
              {
                id: "c",
                label: "Answer:",
                answer: choice("electrons", [
                  { id: "electrons", text: "Glass has no free electrons to carry energy through it." },
                  { id: "convection", text: "Glass is a solid, so convection cannot happen in it.", feedback: "That's true, but convection doesn't happen in the copper rod either. The difference is the free electrons in the metal." },
                  { id: "reflects", text: "Glass reflects the energy back into the flame.", feedback: "Reflection of radiation isn't the reason. Copper conducts well because its free electrons carry energy." },
                  { id: "transparent", text: "Glass is transparent, so the energy passes straight through it.", feedback: "Conduction doesn't depend on transparency. Copper conducts well because its free electrons carry energy." }
                ])
              }
            ],
            rule: { kind: "all", marks: 1 },
            markScheme: ["B1 for: glass has no free electrons"],
            explanation: "Both rods conduct by vibrations passed between particles, but copper also has free electrons that move quickly through the metal and carry energy. Glass has none, so it is a poor conductor (an insulator)."
          }
        ]
      };
    }
    const s = CONVECTION_SCENES[p.scene];
    const model =
      `The ${s.fluid} near ${s.near} is heated. Its particles move faster and further apart, so the ${s.fluid} expands. The warm ${s.fluid} is less dense, so it rises. Cooler, denser ${s.fluid} sinks to replace it, forming a convection current.`;
    return {
      stem: s.stem,
      parts: [
        {
          id: "a",
          label: "",
          stem: `Explain how a convection current is set up in the ${s.fluid}.`,
          boxes: [{ id: "x", label: "Answer:", answer: written(convectionPoints(s.fluid), model) }],
          rule: { kind: "points", box: "x", marks: 5 },
          markScheme: [
            "Any five from:",
            `B1 ${s.fluid} near ${s.near} is heated`,
            "B1 particles move faster and further apart",
            `B1 the ${s.fluid} expands`,
            "B1 it becomes less dense",
            `B1 the warm ${s.fluid} rises`,
            `B1 cooler, denser ${s.fluid} sinks to replace it`,
            "Do not credit “heat rises” or “particles expand”."
          ],
          explanation: `${model} The particles themselves do not get bigger; they spread out. It is the warm ${s.fluid} that rises, not “heat”.`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// TH2 · Radiation and surfaces
// ---------------------------------------------------------------------------

const SURFACES = [
  { id: "matt-black", text: "matt black" },
  { id: "shiny-silver", text: "shiny silver" },
  { id: "gloss-white", text: "gloss white" },
  { id: "pale-grey", text: "pale grey" }
];

const SURFACE_QUESTIONS = [
  { ask: "Which surface is the best absorber of infrared radiation?", answer: "matt-black", why: "Matt black surfaces are the best absorbers (and emitters) of infrared radiation." },
  { ask: "Which surface is the best emitter of infrared radiation?", answer: "matt-black", why: "Matt black surfaces are the best emitters (and absorbers) of infrared radiation." },
  { ask: "Which surface is the worst emitter of infrared radiation?", answer: "shiny-silver", why: "Shiny silver surfaces are the worst emitters and absorbers: they reflect most infrared radiation." },
  { ask: "Which surface is the best reflector of infrared radiation?", answer: "shiny-silver", why: "Shiny silver surfaces reflect most infrared radiation, so they absorb and emit very little." }
];

const RADIATION_CONTEXTS: Array<{ stem: string; ask: string; points: Point[]; model: string; reasons: Array<{ id: string; text: string; feedback?: string }> }> = [
  {
    stem: "The pipes in a solar water heater on a roof are painted matt black.",
    ask: "Explain why the pipes are painted matt black.",
    points: [
      { id: "absorb", text: "Matt black is a good absorber of infrared radiation", accept: [["absorb*", "infrared|radiation|ir|rays"]], reject: [["attract*"]] },
      { id: "effect", text: "so the water gains energy (heats up) faster", accept: [["water|it", "heat* up|hotter|warm* up|faster|more energy|higher temperature|more quickly|quicker|gains energy"]] }
    ],
    model: "Matt black is a good absorber of infrared radiation. So the water in the pipes gains energy and heats up faster.",
    reasons: [
      { id: "reason", text: "Matt black surfaces are good absorbers of infrared radiation." },
      { id: "attracts", text: "Black surfaces attract heat.", feedback: "Colours don't attract heat. Matt black absorbs infrared radiation well." },
      { id: "reflects", text: "Matt black surfaces are good reflectors of infrared radiation.", feedback: "Matt black reflects very little; it absorbs infrared well." },
      { id: "conducts", text: "Black paint is a good conductor of heat.", feedback: "The colour affects radiation, not conduction: matt black absorbs infrared well." }
    ]
  },
  {
    stem: "After a marathon, runners are wrapped in thin, shiny silver blankets.",
    ask: "Explain how the shiny silver surface helps to keep the runners warm.",
    points: [
      { id: "emit", text: "Shiny surfaces are poor emitters of infrared radiation (or reflect infrared back to the body)", accept: [["poor|bad|worse|less|little|weak", "emit*|emission|radiat*"], ["reflect*", "infrared|radiation|ir|heat"]], reject: [["attract*"]] },
      { id: "effect", text: "so less energy is lost from the body", accept: [["less|reduc*|lower|slow*|keep*|kept|retain*", "energy|heat|thermal|warm*"]] }
    ],
    model: "A shiny silver surface is a poor emitter of infrared radiation and reflects infrared back towards the body. So less energy is lost from the runner's body.",
    reasons: [
      { id: "reason", text: "Shiny silver surfaces are poor emitters of infrared radiation." },
      { id: "absorbs", text: "Shiny silver surfaces are good absorbers of infrared radiation.", feedback: "Shiny surfaces absorb very little. They are poor emitters, so the body loses less energy." },
      { id: "convection", text: "Shiny silver surfaces stop convection.", feedback: "The shine affects radiation, not convection: shiny surfaces are poor emitters of infrared." },
      { id: "cold", text: "Shiny silver surfaces keep the cold out.", feedback: "Cold isn't transferred in; energy is transferred out. Shiny surfaces are poor emitters, so less leaves." }
    ]
  },
  {
    stem: "In hot countries, many houses are painted white.",
    ask: "Explain why painting a house white helps to keep it cool inside.",
    points: [
      { id: "absorb", text: "White surfaces are poor absorbers of infrared radiation (they reflect it)", accept: [["poor|bad|worse|less|little|weak|not", "absorb*"], ["reflect*", "infrared|radiation|ir|sunlight|light|rays|heat"]], reject: [["attract*"]] },
      { id: "effect", text: "so less energy is transferred into the house", accept: [["less|reduc*|lower|slow*", "energy|heat|thermal|warm*|temperature"]] }
    ],
    model: "White surfaces are poor absorbers of infrared radiation and reflect most of it. So less energy is transferred into the house.",
    reasons: [
      { id: "reason", text: "White surfaces are poor absorbers of infrared radiation." },
      { id: "emits", text: "White surfaces are good emitters of infrared radiation.", feedback: "White surfaces are poor emitters as well as poor absorbers. They keep the house cool by absorbing little." },
      { id: "insulator", text: "White paint is a good thermal insulator.", feedback: "The paint layer is too thin to insulate. White reflects most infrared, so it absorbs little." },
      { id: "cold", text: "White surfaces give out cold.", feedback: "Nothing gives out cold. White surfaces absorb little infrared, so less energy gets in." }
    ]
  },
  {
    stem: "The cooling fins on the back of a refrigerator are painted matt black.",
    ask: "Explain why the fins are painted matt black.",
    points: [
      { id: "emit", text: "Matt black is a good emitter of infrared radiation", accept: [["good|better|best|more|high|well", "emit*|emission|radiat*"]], reject: [["attract*"]] },
      { id: "effect", text: "so energy is transferred away from the fins (to the surroundings) faster", accept: [["faster|quick*|more energy|more heat|more rapidly|lose* more|cool* down"]] }
    ],
    model: "Matt black is a good emitter of infrared radiation. So the fins transfer energy to the surroundings faster.",
    reasons: [
      { id: "reason", text: "Matt black surfaces are good emitters of infrared radiation." },
      { id: "absorbs", text: "Matt black surfaces absorb cold from the air.", feedback: "Nothing absorbs cold. Matt black is a good emitter, so the fins lose energy quickly." },
      { id: "reflects", text: "Matt black surfaces reflect infrared away from the fridge.", feedback: "Matt black reflects very little; it emits infrared well." },
      { id: "conducts", text: "Black paint conducts heat better than other paint.", feedback: "The colour affects radiation, not conduction: matt black emits infrared well." }
    ]
  }
];

type TH2 = { q: number; ctx: number };

export const th2: Pattern<TH2> = {
  pick(rng) {
    return { q: rng.int(0, SURFACE_QUESTIONS.length - 1), ctx: rng.int(0, RADIATION_CONTEXTS.length - 1) };
  },
  build(p, difficulty): QuestionContent {
    const q = SURFACE_QUESTIONS[p.q];
    const surfacePart: QuestionPart = {
      id: "a",
      label: difficulty === "easy" ? "" : "(a)",
      stem: `Four metal cans are identical except for the colour and finish of their outside surfaces: matt black, shiny silver, gloss white and pale grey. ${q.ask}`,
      boxes: [
        {
          id: "c",
          label: "Answer:",
          answer: choice(
            q.answer,
            SURFACES.map((s) => ({
              ...s,
              ...(s.id === q.answer ? {} : { feedback: q.why })
            }))
          )
        }
      ],
      rule: { kind: "all", marks: 1 },
      markScheme: [`B1 for ${SURFACES.find((s) => s.id === q.answer)!.text}`],
      explanation: q.why
    };
    const c = RADIATION_CONTEXTS[p.ctx];
    if (difficulty === "easy") {
      return {
        stem: "",
        parts: [
          { ...surfacePart, label: "(a)" },
          {
            id: "b",
            label: "(b)",
            stem: `${c.stem} Which statement explains why?`,
            boxes: [{ id: "c", label: "Answer:", answer: choice("reason", c.reasons) }],
            rule: { kind: "all", marks: 1 },
            markScheme: [`B1 for: ${c.reasons[0].text}`],
            explanation: c.model
          }
        ]
      };
    }
    return {
      stem: "",
      parts: [
        surfacePart,
        {
          id: "b",
          label: "(b)",
          stem: `${c.stem} ${c.ask}`,
          boxes: [{ id: "x", label: "Answer:", answer: written(c.points, c.model) }],
          rule: { kind: "points", box: "x", marks: 2 },
          markScheme: [...c.points.map((pt) => `B1 ${pt.text}`), "Do not credit “black attracts heat”."],
          explanation: `${c.model} Infrared radiation is absorbed, emitted or reflected; colours don't “attract” heat.`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// TH3 · Reducing unwanted energy transfer
// ---------------------------------------------------------------------------

const FLASK_POINTS: Point[] = [
  { id: "vacuum", text: "The vacuum has no particles, so there is no conduction or convection across it", accept: [["vacuum", "conduct*|convect*|particle*|no medium|molecule*"]] },
  { id: "silver", text: "The silvered surfaces reflect infrared, reducing transfer by radiation", accept: [["silver*|shiny|mirror*|reflect*", "radiat*|infrared|ir"]] },
  { id: "stopper", text: "The stopper reduces convection (and evaporation) from the top", accept: [["stopper|lid|cap|cork|top", "convect*|evaporat*|air|escap*|steam"]] },
  { id: "plastic", text: "The plastic case and stopper are poor conductors (insulators)", accept: [["plastic|insulat*|poor conductor|bad conductor|cork", "conduct*|insulat*"]] }
];

const FLASK_MODEL =
  "The vacuum between the walls has no particles, so it stops conduction and convection across the gap. The silvered surfaces reflect infrared, so they reduce transfer by radiation. The stopper reduces convection and evaporation from the top. The plastic case is a poor conductor.";

const FLASK_SENTENCES: Record<string, string> = {
  vacuum: "The vacuum between the walls has no particles, so it stops conduction and convection across the gap.",
  silver: "The silvered surfaces reflect infrared, so they reduce transfer by radiation.",
  stopper: "The stopper reduces convection and evaporation from the top.",
  plastic: "The plastic case is a poor conductor."
};

const FLASK_NAMES: Record<string, string> = { vacuum: "the vacuum", silver: "the silvered surfaces", stopper: "the stopper", plastic: "the plastic case" };

const HOUSE_POINTS: Point[] = [
  { id: "loft", text: "Loft insulation traps air, a poor conductor, so it reduces conduction (and convection) through the roof", accept: [["loft|fibreglass|fiberglass|wool", "trap*|air|poor conductor|insulator|conduct*|convect*"]] },
  { id: "cavity", text: "Cavity wall foam traps air in small pockets, so it reduces convection (and conduction) across the cavity", accept: [["cavity|foam", "trap*|air|convect*|conduct*|insulator|poor conductor"]] },
  { id: "glazing", text: "Double glazing has a layer of air (or gas) between the panes, a poor conductor, which reduces conduction", accept: [["double glaz*|two panes|between the panes|air gap|gap between|layer of air|layer of gas", "air|gas|vacuum|poor conductor|conduct*|insulator|trap*"]] },
  { id: "carpet", text: "Carpets trap air, a poor conductor, reducing conduction through the floor", accept: [["carpet*|rug*|underlay", "trap*|air|poor conductor|insulator|conduct*"]] }
];

const HOUSE_SENTENCES: Record<string, string> = {
  loft: "Loft insulation traps air, which is a poor conductor, so it reduces conduction through the roof.",
  cavity: "Cavity wall foam traps air in small pockets, so it reduces convection across the cavity.",
  glazing: "Double glazing has a layer of air between the panes, which is a poor conductor, so it reduces conduction.",
  carpet: "Carpets trap air, which is a poor conductor, so they reduce conduction through the floor."
};

const HOUSE_NAMES: Record<string, string> = { loft: "loft insulation", cavity: "cavity wall insulation (foam)", glazing: "double glazing", carpet: "carpets" };

const LID_POINTS: Point[] = [
  { id: "evaporation", text: "The lid reduces evaporation from the water surface", accept: [["evaporat*|steam|vapour|vapor"]] },
  { id: "convection", text: "The lid stops warm air (convection currents) leaving from the surface", accept: [["convect*|warm air|hot air|air"], ["lid", "trap*|stop* heat|keep* heat|keeps the heat|keep* in"]] },
  { id: "less-loss", text: "Less energy is lost (wasted) to the surroundings", accept: [["less|reduc*|lower|fewer|not as much", "energy|heat|thermal", "lost|loss|wasted|escap*|surroundings|transferred"]] },
  { id: "faster", text: "So the water reaches the temperature in less time", accept: [["less time|shorter time|faster|quicker|quickly|sooner|takes less|heats up more quickly"]] }
];

const LID_MODEL =
  "The lid reduces evaporation from the water surface. It also stops warm air leaving the surface by convection. Less energy is lost to the surroundings, so the water reaches the temperature in less time.";

const FLASK_OPTIONS = [
  { id: "vacuum", text: "the vacuum between the walls" },
  { id: "silvered", text: "the silvered surfaces" },
  { id: "stopper", text: "the stopper" },
  { id: "case", text: "the plastic outer case" }
];

const FLASK_FEATURES = [
  { ask: "Which feature mainly reduces energy transfer by radiation?", answer: "silvered", why: "Silvered surfaces reflect infrared radiation back towards the drink and are poor emitters." },
  { ask: "Which feature stops energy crossing between the two walls by conduction and convection?", answer: "vacuum", why: "A vacuum has no particles, so conduction and convection cannot happen across it." },
  { ask: "Which feature mainly reduces energy transfer by convection and evaporation from the top of the drink?", answer: "stopper", why: "The stopper stops warm air and vapour leaving the top of the flask." }
];

type TH3 = { variant: number; temp: number; vol: number; feature: number; pair: number[] };

export const th3: Pattern<TH3> = {
  pick(rng) {
    return { variant: rng.int(0, 1), temp: rng.int(6, 9) * 10, vol: rng.int(2, 6) * 50, feature: rng.int(0, FLASK_FEATURES.length - 1), pair: rng.shuffle([0, 1, 2, 3]).slice(0, 2) };
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const f = FLASK_FEATURES[p.feature];
      return {
        stem: "A vacuum flask has a double glass wall with a vacuum between the walls, silvered surfaces on the glass, a plastic outer case and a plastic stopper.",
        parts: [
          {
            id: "a",
            label: "",
            stem: f.ask,
            boxes: [
              {
                id: "c",
                label: "Feature:",
                answer: choice(
                  f.answer,
                  FLASK_OPTIONS.map((o) => ({ ...o, ...(o.id === f.answer ? {} : { feedback: f.why }) }))
                )
              }
            ],
            rule: { kind: "all", marks: 1 },
            markScheme: [`B1 for ${FLASK_OPTIONS.find((o) => o.id === f.answer)!.text}`],
            explanation: f.why
          }
        ]
      };
    }
    if (difficulty === "medium") {
      const flask = p.variant === 0;
      const all = flask ? FLASK_POINTS : HOUSE_POINTS;
      const chosen = p.pair.map((i) => all[i]);
      const names = flask ? FLASK_NAMES : HOUSE_NAMES;
      const sentences = flask ? FLASK_SENTENCES : HOUSE_SENTENCES;
      const model = chosen.map((pt) => sentences[pt.id]).join(" ");
      return {
        stem: flask
          ? "A vacuum flask keeps hot drinks hot. It has a double glass wall with a vacuum between the walls, silvered surfaces on the glass, a plastic outer case and a plastic stopper."
          : "A family wants to reduce the energy transferred out of their house in winter. They fit loft insulation, cavity wall insulation (foam), double glazing and carpets.",
        parts: [
          {
            id: "a",
            label: "",
            stem: `Explain how ${names[chosen[0].id]} and ${names[chosen[1].id]} each reduce energy transfer.`,
            boxes: [{ id: "x", label: "Answer:", answer: written(chosen, model) }],
            rule: { kind: "points", box: "x", marks: 2 },
            markScheme: chosen.map((pt) => `B1 ${pt.text}`),
            explanation: model
          }
        ]
      };
    }
    if (p.variant === 0) {
      return {
        stem: "A vacuum flask keeps hot drinks hot. It has a double glass wall with a vacuum between the walls, silvered surfaces on the glass, a plastic outer case and a plastic stopper.",
        parts: [
          {
            id: "a",
            label: "",
            stem: "Explain how the design of the flask reduces energy transfer by conduction, convection and radiation.",
            boxes: [{ id: "x", label: "Answer:", answer: written(FLASK_POINTS, FLASK_MODEL) }],
            rule: { kind: "points", box: "x", marks: 4 },
            markScheme: [
              "Any four from:",
              ...FLASK_POINTS.map((pt) => `B1 ${pt.text}`)
            ],
            explanation: FLASK_MODEL
          }
        ]
      };
    }
    return {
      stem: `A student heats ${p.vol} cm³ of water in a beaker on an electric hot plate and times how long it takes to reach ${p.temp} °C. The student repeats the experiment with a lid on the beaker.`,
      parts: [
        {
          id: "a",
          label: "",
          stem: "Explain how using the lid affects the time it takes the water to reach the temperature.",
          boxes: [{ id: "x", label: "Answer:", answer: written(LID_POINTS, LID_MODEL) }],
          rule: { kind: "points", box: "x", marks: 4 },
          markScheme: ["B1 less evaporation from the surface", "B1 less convection (warm air leaving the surface)", "B1 less energy lost (wasted) to the surroundings", "B1 so it takes less time to reach the temperature"],
          explanation: LID_MODEL
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// TH5 · Thermal transfer investigations (the bar chart itself needs M-18)
// ---------------------------------------------------------------------------

const VARIABLES = [{ id: "independent", text: "independent" }, { id: "dependent", text: "dependent" }, { id: "control", text: "control" }];

const INVESTIGATIONS = [
  {
    aim: "A student investigates how the colour of a can affects how quickly the hot water inside it cools.",
    rows: [
      { text: "the colour of the can", v: "independent" },
      { text: "the temperature of the water after 10 minutes", v: "dependent" },
      { text: "the volume of water in each can", v: "control" },
      { text: "the starting temperature of the water", v: "control" }
    ]
  },
  {
    aim: "A student investigates which metal is the best thermal conductor. A drawing pin is stuck with wax to the end of rods of different metals, and the other end of each rod is heated.",
    rows: [
      { text: "the type of metal", v: "independent" },
      { text: "the time taken for the pin to fall off", v: "dependent" },
      { text: "the length of each rod", v: "control" },
      { text: "the thickness of each rod", v: "control" }
    ]
  },
  {
    aim: "A student investigates how the thickness of a layer of insulation around a beaker affects how quickly hot water in the beaker cools.",
    rows: [
      { text: "the thickness of the insulation", v: "independent" },
      { text: "the temperature drop in 15 minutes", v: "dependent" },
      { text: "the type of insulating material", v: "control" },
      { text: "the volume of water in the beaker", v: "control" }
    ]
  },
  {
    aim: "A student investigates how the distance from an infrared heater affects the temperature rise of water in a black bottle.",
    rows: [
      { text: "the distance from the heater", v: "independent" },
      { text: "the temperature rise after 5 minutes", v: "dependent" },
      { text: "the colour of the bottle", v: "control" },
      { text: "the power of the heater", v: "control" }
    ]
  },
  {
    aim: "A student investigates how the type of material wrapped around a boiling tube affects how quickly the hot water inside it cools.",
    rows: [
      { text: "the type of material", v: "independent" },
      { text: "the time for the water to cool by 20 °C", v: "dependent" },
      { text: "the number of layers of material", v: "control" },
      { text: "the starting temperature of the water", v: "control" }
    ]
  },
  {
    aim: "A student investigates how the surface area of the water in a container affects how quickly it cools.",
    rows: [
      { text: "the surface area of the water", v: "independent" },
      { text: "the temperature of the water after 20 minutes", v: "dependent" },
      { text: "the volume of water", v: "control" },
      { text: "the room temperature", v: "control" }
    ]
  }
];

const METALS = ["copper", "aluminium", "brass", "iron", "steel"];
const METAL_ORDER: Record<string, number> = { copper: 1, aluminium: 2, brass: 3, iron: 4, steel: 5 };

const METHOD_POINTS: Point[] = [
  { id: "same-size", text: "Use rods of different metals with the same length and thickness", accept: [["same|equal|identical", "length|long|thickness|thick|size|diameter|dimension*"]] },
  { id: "wax", text: "Fix a drawing pin with wax (or a thermometer) at the same distance along each rod", accept: [["wax|pin|thermometer|temperature sensor|thermocouple"]] },
  { id: "heat", text: "Heat one end of each rod in the same way (same flame, same position)", accept: [["heat*|flame|bunsen|burner|hot water", "same|equal|one end|end of each|each rod|the end"]] },
  { id: "time", text: "Time how long until the pin falls (the wax melts) or measure the temperature after a set time", accept: [["time|stopwatch|stop clock|how long|timer|measure the temperature|record the temperature"]] },
  { id: "repeat", text: "Repeat and calculate a mean", accept: [["repeat*|mean|average|again"]] },
  { id: "conclude", text: "The metal with the shortest time is the best conductor", accept: [["shortest|quickest|fastest|least time|first|less time", "best|better|good"]] }
];

const METHOD_MODEL =
  "Use rods of different metals that have the same length and thickness. Stick a drawing pin to the far end of each rod with wax. Heat one end of each rod with the same Bunsen flame. Use a stopwatch to time how long it takes for each pin to fall off. Repeat for each metal and calculate a mean time. The metal with the shortest time is the best conductor.";

type TH5 = { inv: number; metals: string[]; times: number[] };

export const th5: Pattern<TH5> = {
  pick(rng) {
    const metals = rng.shuffle(METALS).slice(0, 4);
    const ranked = [...metals].sort((a, b) => METAL_ORDER[a] - METAL_ORDER[b]);
    let t = rng.int(10, 25);
    const byMetal: Record<string, number> = {};
    for (const m of ranked) {
      byMetal[m] = t;
      t += rng.int(6, 30);
    }
    return { inv: rng.int(0, INVESTIGATIONS.length - 1), metals, times: metals.map((m) => byMetal[m]) };
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const inv = INVESTIGATIONS[p.inv];
      const table: TickTableSpec = {
        type: "tick-table",
        mode: "one",
        columns: VARIABLES,
        rows: inv.rows.map((r, k) => ({ id: `v${k + 1}`, text: r.text, ticks: [r.v] }))
      };
      return {
        stem: inv.aim,
        parts: [
          {
            id: "a",
            label: "",
            stem: "Complete the table by ticking one box in each row to show the type of each variable.",
            boxes: [{ id: "t", label: "Table:", answer: table }],
            rule: { kind: "regions", box: "t", marks: 3, partial: [{ minCorrect: 3, marks: 2 }, { minCorrect: 2, marks: 1 }] },
            markScheme: ["3 marks for all four rows correct", "2 marks for three rows correct", "1 mark for two rows correct"],
            explanation: `The independent variable is the one the student changes (${inv.rows[0].text}); the dependent variable is the one measured (${inv.rows[1].text}); control variables are kept the same for a fair test (${inv.rows[2].text}, ${inv.rows[3].text}).`
          }
        ]
      };
    }
    const results = p.metals.map((m, i) => `${m}: ${p.times[i]} s`).join("\n");
    const best = p.metals[p.times.indexOf(Math.min(...p.times))];
    const conclusion: QuestionPart = {
      id: "b",
      label: "(b)",
      stem: `The student's mean times for the pin to fall off were:\n${results}\nWhich metal is the best thermal conductor?`,
      boxes: [
        {
          id: "c",
          label: "Metal:",
          answer: choice(
            best,
            p.metals.map((m) => ({ id: m, text: m, ...(m === best ? {} : { feedback: "The best conductor transfers energy to the pin fastest, so its pin falls off in the shortest time." }) }))
          )
        }
      ],
      rule: { kind: "all", marks: 1 },
      markScheme: [`B1 for ${best} (shortest time)`],
      explanation: `The best conductor transfers energy along the rod fastest, so the wax melts first: ${best}, with the shortest time (${Math.min(...p.times)} s).`
    };
    const barChart: QuestionPart = {
      id: "c",
      label: "(c)",
      stem: "The student displays the results as a bar chart rather than a line graph. Which statement gives the reason?",
      boxes: [
        {
          id: "c",
          label: "Answer:",
          answer: choice("categoric", [
            { id: "categoric", text: "The type of metal is a categoric variable." },
            { id: "continuous", text: "The time taken is a continuous variable.", feedback: "Time is continuous, but it's the independent variable (type of metal) that decides: it is categoric, so bars are used." },
            { id: "few", text: "There are only four results.", feedback: "The number of results doesn't decide the type of chart; the categoric independent variable does." },
            { id: "anomalous", text: "A bar chart hides anomalous results.", feedback: "A chart shouldn't hide anything. Bars are used because the type of metal is categoric." }
          ])
        }
      ],
      rule: { kind: "all", marks: 1 },
      markScheme: ["B1 for: the independent variable (type of metal) is categoric"],
      explanation: "The independent variable, the type of metal, has categories rather than numerical values, so the results are shown as separate bars. A line graph is for a continuous independent variable."
    };
    if (difficulty === "medium") {
      return {
        stem: "A student investigates which metal is the best thermal conductor. A drawing pin is stuck with wax to one end of rods of different metals. The other end of each rod is heated in turn and the time for the pin to fall off is measured.",
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: "The student repeats the experiment three times for each metal and calculates a mean time. Give one reason for doing this.",
            boxes: [
              {
                id: "x",
                label: "Answer:",
                answer: written(
                  [{ id: "reason", text: "To make the results more reliable (to reduce the effect of random errors, or to spot anomalous results)", accept: [["reliab*|repeatab*|reproducib*"], ["random error*|random variation*|anomal*|outlier*|odd result*|unusual result*"]] }],
                  "To make the results more reliable, because a mean reduces the effect of random errors."
                )
              }
            ],
            rule: { kind: "points", box: "x", marks: 1 },
            markScheme: ["B1 to make the results more reliable / reduce the effect of random errors / identify anomalous results", "Do not credit “to make it more accurate” on its own."],
            explanation: "Repeating and taking a mean reduces the effect of random errors and lets you spot anomalous results, so the results are more reliable. It doesn't make each measurement more accurate."
          },
          conclusion,
          barChart
        ]
      };
    }
    return {
      stem: `A student is given rods of ${p.metals.slice(0, 3).join(", ")} and ${p.metals[3]}, wax, drawing pins, a Bunsen burner and a stopwatch.`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: "Describe how the student could use this apparatus to find out which metal is the best thermal conductor.",
          boxes: [{ id: "x", label: "Answer:", answer: written(METHOD_POINTS, METHOD_MODEL) }],
          rule: { kind: "points", box: "x", marks: 5 },
          markScheme: ["Any five from:", ...METHOD_POINTS.map((pt) => `B1 ${pt.text}`)],
          explanation: METHOD_MODEL
        },
        { ...conclusion, stem: `The student's mean times were:\n${results}\nWhich metal is the best thermal conductor?` }
      ]
    };
  }
};
