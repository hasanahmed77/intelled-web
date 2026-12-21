// Energy resources and electricity generation (pattern catalogue:
// content/physics/analysis/patterns/energy-resources.md). Paper 2 only (spec 4E).
// Not asked: drawing a results table (ER4, needs a table input) and reading bar
// charts of fuel data (ER5, C-6); the data are given as numbers instead.
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import type { OrderSpec, SelectSpec } from "@/features/marking/types";
import { choice, fmt, G_ALTS, plain, qty, sig, written, type Pattern, type Point } from "./common";

// ---------------------------------------------------------------------------
// ER1 · Energy transfers in generating electricity
// ---------------------------------------------------------------------------

const STATIONS = [
  {
    id: "hydro",
    name: "a hydroelectric power station",
    store: "gravitational",
    stages: ["Water is held high up behind a dam", "Water falls down through pipes and speeds up", "The moving water turns a turbine", "The turbine turns a generator", "The generator transfers energy electrically to the grid"],
    first: { id: "gpe", text: "Water stored behind the dam loses gravitational potential energy as it falls", accept: [["gravitational|gpe|potential", "water|dam|fall*|height|high"]] }
  },
  {
    id: "wind",
    name: "a wind turbine",
    store: "kinetic",
    stages: ["The wind blows against the blades", "The blades and rotor spin", "The rotor turns a gearbox and shaft", "The shaft turns a generator", "The generator transfers energy electrically to the grid"],
    first: { id: "ke", text: "The kinetic energy of the moving air (wind) decreases as it turns the blades", accept: [["kinetic", "air|wind"]] }
  },
  {
    id: "coal",
    name: "a coal-fired power station",
    store: "chemical",
    stages: ["Coal is burned in a furnace", "The thermal energy boils water to make steam", "The steam turns a turbine", "The turbine turns a generator", "The generator transfers energy electrically to the grid"],
    first: { id: "chem", text: "The chemical store of the fuel decreases as it is burned", accept: [["chemical", "coal|fuel|burn*|decreas*|store"]] }
  },
  {
    id: "nuclear",
    name: "a nuclear power station",
    store: "nuclear",
    stages: ["Uranium nuclei split in the reactor (fission)", "The thermal energy boils water to make steam", "The steam turns a turbine", "The turbine turns a generator", "The generator transfers energy electrically to the grid"],
    first: { id: "nuc", text: "The nuclear store of the uranium decreases as nuclei split (fission)", accept: [["nuclear|nucleus|nuclei|fission", "store|uranium|split*|energy|decreas*"]] }
  },
  {
    id: "tidal",
    name: "a tidal barrage",
    store: "gravitational",
    stages: ["High tide traps water behind the barrage", "The trapped water flows out through tunnels as the tide falls", "The moving water turns a turbine", "The turbine turns a generator", "The generator transfers energy electrically to the grid"],
    first: { id: "gpe", text: "Water trapped at high tide loses gravitational potential energy as it flows out", accept: [["gravitational|gpe|potential", "water|tide|fall*|height|high|flows"]] }
  },
  {
    id: "gas",
    name: "a gas-fired power station",
    store: "chemical",
    stages: ["Natural gas is burned in a combustion chamber", "The hot gases expand and rush through the plant", "The fast-moving gases turn a turbine", "The turbine turns a generator", "The generator transfers energy electrically to the grid"],
    first: { id: "chem", text: "The chemical store of the gas decreases as it is burned", accept: [["chemical", "gas|fuel|burn*|decreas*|store"]] }
  },
  {
    id: "biomass",
    name: "a power station that burns wood chips",
    store: "chemical",
    stages: ["Wood chips are burned in a boiler", "The thermal energy boils water to make steam", "The steam turns a turbine", "The turbine turns a generator", "The generator transfers energy electrically to the grid"],
    first: { id: "chem", text: "The chemical store of the wood decreases as it is burned", accept: [["chemical", "wood|fuel|biomass|burn*|decreas*|store"]] }
  },
  {
    id: "geothermal",
    name: "a geothermal power station",
    store: "thermal",
    stages: ["Cold water is pumped down to hot rocks deep underground", "The hot rocks heat the water and it turns to steam", "The steam rises and turns a turbine", "The turbine turns a generator", "The generator transfers energy electrically to the grid"],
    first: { id: "thermal", text: "The thermal store of the hot rocks underground decreases as they heat the water", accept: [["thermal|heat*|hot", "rock*|underground|ground|earth|crust"]] }
  },
  {
    id: "wave",
    name: "a wave power station",
    store: "kinetic",
    stages: ["Waves rise and fall inside a chamber on the shore", "The moving water pushes air in and out of the chamber", "The moving air turns a turbine", "The turbine turns a generator", "The generator transfers energy electrically to the grid"],
    first: { id: "ke", text: "The kinetic energy of the moving waves (water) decreases", accept: [["kinetic", "wave*|water|sea"]] }
  }
];

// rough efficiency (%) range for the efficiency part
const EFF: Record<string, [number, number]> = { hydro: [80, 92], wind: [30, 48], coal: [32, 42], nuclear: [30, 38], tidal: [70, 85], gas: [38, 58], biomass: [25, 38], geothermal: [12, 22], wave: [20, 40] };

const STORES = [
  { id: "gravitational", text: "gravitational potential store" },
  { id: "kinetic", text: "kinetic store" },
  { id: "chemical", text: "chemical store" },
  { id: "nuclear", text: "nuclear store" },
  { id: "thermal", text: "thermal store" },
  { id: "elastic", text: "elastic potential store" }
];

const CHAIN: Point[] = [
  { id: "turbine", text: "The moving water, air or steam (kinetic store) turns a turbine", accept: [["turbine", "turn*|spin*|rotat*|kinetic|move*|driv*|push*"]] },
  { id: "generator", text: "The turbine turns a generator", accept: [["generator|dynamo|coil* and magnet*|magnet* and coil*"]] },
  { id: "electrical", text: "Energy is transferred electrically (by an electric current) to the grid", accept: [["electric*|current|grid|national grid"]] },
  { id: "waste", text: "Some energy is wasted, heating the surroundings (thermal store) by friction and sound", accept: [["wasted|waste|lost|loses|surround*|dissipat*|friction|sound|useless"]] }
];

type ER1 = { s: number; input: number; eff: number };

export const er1: Pattern<ER1> = {
  pick(rng) {
    const s = rng.int(0, STATIONS.length - 1);
    const [lo, hi] = EFF[STATIONS[s].id];
    return { s, input: rng.int(4, 60) * 50, eff: rng.int(lo, hi) };
  },
  build(p, difficulty): QuestionContent {
    const st = STATIONS[p.s];
    const storeQ: QuestionPart = {
      id: "a",
      label: "(a)",
      stem: `Which energy store of the source decreases as ${st.name} generates electricity?`,
      boxes: [
        {
          id: "c",
          label: "Store:",
          answer: choice(st.store, STORES.filter((o) => o.id !== (st.store === "thermal" ? "elastic" : "thermal")).slice(0, 5).map((o) => ({ ...o, ...(o.id === st.store ? {} : { feedback: `In ${st.name}, the energy comes from the ${STORES.find((x) => x.id === st.store)!.text} of the source.` }) })))
        }
      ],
      rule: { kind: "all", marks: 1 },
      markScheme: [`B1 for the ${STORES.find((x) => x.id === st.store)!.text}`],
      explanation: st.first.text + "."
    };
    if (difficulty === "easy") {
      return {
        stem: `Electricity can be generated in ${st.name}.`,
        parts: [
          storeQ,
          {
            id: "b",
            label: "(b)",
            stem: "Some energy is wasted. Into which store is most of the wasted energy transferred?",
            boxes: [{ id: "w", label: "Store:", answer: choice("thermal", [{ id: "thermal", text: "the thermal store of the surroundings" }, { id: "kinetic", text: "the kinetic store of the turbine", feedback: "Wasted energy ends up heating the surroundings: friction and sound both warm the air." }, { id: "chemical", text: "the chemical store of the fuel", feedback: "Wasted energy ends up heating the surroundings." }, { id: "electric", text: "the electric current in the grid", feedback: "Energy carried to the grid is useful, not wasted." }]) }],
            rule: { kind: "all", marks: 1 },
            markScheme: ["B1 for the thermal store of the surroundings"],
            explanation: "Friction in the turbine and generator, and sound, transfer energy to the thermal store of the surroundings."
          }
        ]
      };
    }
    if (difficulty === "medium") {
      const ids = st.stages.map((_, i) => `s${i + 1}`);
      const order: OrderSpec = { type: "order", items: st.stages.map((text, i) => ({ id: ids[i], text })), answer: ids };
      return {
        stem: `The statements describe how ${st.name} generates electricity. They are in the wrong order.`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "Put the statements in the right order. Number them 1 to 5.",
            boxes: [{ id: "o", label: "Order:", answer: order }],
            rule: { kind: "regions", box: "o", marks: 3, partial: [{ minCorrect: 3, marks: 2 }, { minCorrect: 2, marks: 1 }] },
            markScheme: ["3 marks for all five in the right order", "2 marks for three or four in the right place", "1 mark for two in the right place"],
            explanation: st.stages.join(" → ") + "."
          }
        ]
      };
    }
    const pts = [st.first as Point, ...CHAIN];
    const out = Math.round((p.input * p.eff) / 100);
    const effPct = (100 * out) / p.input;
    return {
      stem: `Electricity is generated in ${st.name}.`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: `Describe the energy transfers in ${st.name}, from the energy source to the electricity supplied to the grid.`,
          boxes: [{ id: "x", label: "Answer:", answer: written(pts, `${st.first.text}. The moving water, air or steam turns a turbine. The turbine turns a generator. Energy is transferred electrically to the grid. Some energy is wasted, heating the surroundings by friction and sound.`) }],
          rule: { kind: "points", box: "x", marks: 4 },
          markScheme: ["Any four from:", ...pts.map((pt) => `B1 ${pt.text}`)],
          explanation: st.stages.join(" → ") + ". Some energy is wasted at each step, mostly heating the surroundings."
        },
        {
          id: "b",
          label: "(b)",
          stem: `Each second, ${fmt(p.input)} MJ of energy is transferred from the energy source and ${fmt(out)} MJ is supplied electrically to the grid. Calculate the efficiency of the power station.`,
          boxes: [
            {
              id: "e",
              label: "Efficiency (%):",
              answer: { ...plain(effPct, 2), alternatives: [effPct / 100] },
              commonErrors: [{ match: plain((100 * p.input) / out, 2), feedback: "Efficiency = useful energy output ÷ total energy input: the smaller number goes on top." }]
            }
          ],
          rule: { kind: "final", final: "e", marks: 2 },
          markScheme: [`M1 for \\(\\frac{${fmt(out)}}{${fmt(p.input)}}\\) (× 100)`, `A1 for ${fmt(sig(effPct, 2))}% (or ${fmt(sig(effPct / 100, 2))})`],
          explanation: `Efficiency \\(= \\frac{\\text{useful energy output}}{\\text{total energy input}} \\times 100 = \\frac{${fmt(out)}}{${fmt(p.input)}} \\times 100 = ${fmt(sig(effPct, 3))}\\)%.`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// ER2 · Advantages and disadvantages of resources
// ---------------------------------------------------------------------------

type Resource = { name: string; plus: Point[]; minus: Point[] };

const CHEAP_REJECT = [["cheap|expensive|cost*|money|free to run|costs less"]];

const RENEWABLE: Point = { id: "renewable", text: "It is renewable (it will not run out)", accept: [["renewable|will not run out|wont run out|won't run out|never run out|replaced|replenish*|sustainable"]] };
const NO_CO2: Point = { id: "no-co2", text: "No carbon dioxide (a greenhouse gas) is released while generating electricity", accept: [["no|doesnt|does not|not", "carbon dioxide|co2|greenhouse|polluti*|emission*|global warming"], ["clean|zero carbon|low carbon|carbon free"]] };

const RESOURCES: Record<string, Resource> = {
  wind: {
    name: "wind turbines",
    plus: [RENEWABLE, NO_CO2],
    minus: [
      { id: "unreliable", text: "Unreliable: it only generates when the wind blows at the right speed", accept: [["wind", "not blowing|doesnt blow|does not blow|too strong|calm|isnt windy|not windy|stops|varies|depend*"], ["unreliable|not reliable|intermittent|not constant|not always"]] },
      { id: "visual", text: "They spoil the view (visual pollution) or are noisy", accept: [["view|ugly|eyesore|visual|landscape|noisy|noise|spoil*"]] },
      { id: "land", text: "Many turbines (a large area) are needed for a lot of power", accept: [["large area|lots of land|a lot of land|many turbines|lots of turbines|space"]] }
    ]
  },
  solar: {
    name: "solar panels",
    plus: [RENEWABLE, NO_CO2],
    minus: [
      { id: "unreliable", text: "Unreliable: it only generates in daylight, and less when it is cloudy", accept: [["night|dark|cloud*|sun* not|no sun|not sunny|unreliable|not reliable|intermittent|depend*"]] },
      { id: "land", text: "A large area is needed for a lot of power", accept: [["large area|lots of land|a lot of land|space|many panels|lots of panels"]] }
    ]
  },
  hydro: {
    name: "hydroelectric power",
    plus: [RENEWABLE, NO_CO2, { id: "reliable", text: "Reliable, and can be started quickly when demand rises", accept: [["reliable|on demand|start* quickly|quick to start|switched on quickly|controll*|always available|constant"]], reject: [["unreliable|not reliable"]] }],
    minus: [
      { id: "flood", text: "Building the dam floods valleys, destroying habitats and homes", accept: [["flood*|habitat*|homes|villages|valley|wildlife|ecosystem*|destroy*|land"]] },
      { id: "location", text: "Only possible in a few places (mountains, high rainfall)", accept: [["few places|location|mountain*|hill*|specific places|certain places|suitable"]] }
    ]
  },
  gas: {
    name: "a gas-fired power station",
    plus: [{ id: "reliable", text: "Reliable: generates whenever needed, and can be started quickly", accept: [["reliable|on demand|start* quickly|quick to start|switched on quickly|any time|whenever|always|constant"]], reject: [["unreliable|not reliable"]] }, { id: "power", text: "Generates a lot of power from one station (small area)", accept: [["lot of power|lots of power|lots of electricity|lot of electricity|large amount|small area|little land|high output"]] }],
    minus: [
      { id: "co2", text: "Burning gas releases carbon dioxide, a greenhouse gas that causes global warming", accept: [["carbon dioxide|co2|greenhouse|global warming|climate change|polluti*|emission*"]] },
      { id: "non-renewable", text: "Non-renewable: gas will run out", accept: [["non-renewable|nonrenewable|not renewable|will run out|run out|finite|limited"]] }
    ]
  },
  nuclear: {
    name: "a nuclear power station",
    plus: [NO_CO2, { id: "reliable", text: "Reliable: generates steadily all the time, a lot of power from little fuel", accept: [["reliable|all the time|constant|steady|any time|whenever|lot of power|lots of energy|little fuel|small amount of fuel"]], reject: [["unreliable|not reliable"]] }],
    minus: [
      { id: "waste", text: "Produces radioactive waste that stays dangerous for a very long time", accept: [["radioactive|waste|nuclear waste|radiation"]] },
      { id: "accident", text: "Risk of an accident releasing radioactive material", accept: [["accident*|disaster*|meltdown|leak*|explo*|chernobyl|fukushima"]] }
    ]
  },
  coal: {
    name: "a coal-fired power station",
    plus: [{ id: "reliable", text: "Reliable: generates whenever needed, whatever the weather", accept: [["reliable|on demand|any time|whenever|always|constant|weather"]], reject: [["unreliable|not reliable"]] }, { id: "power", text: "Generates a lot of power from one station (small area)", accept: [["lot of power|lots of power|lots of electricity|lot of electricity|large amount|small area|little land|high output"]] }],
    minus: [
      { id: "co2", text: "Burning coal releases carbon dioxide, a greenhouse gas that causes global warming", accept: [["carbon dioxide|co2|greenhouse|global warming|climate change|emission*"]] },
      { id: "acid", text: "Burning coal releases sulfur dioxide, causing acid rain (and smoke or soot)", accept: [["sulfur|sulphur|acid rain|smoke|soot|particulate*|smog"]] },
      { id: "non-renewable", text: "Non-renewable: coal will run out", accept: [["non-renewable|nonrenewable|not renewable|will run out|run out|finite|limited"]] }
    ]
  },
  waves: {
    name: "wave power",
    plus: [RENEWABLE, NO_CO2],
    minus: [
      { id: "unreliable", text: "Unreliable: it only generates well when the sea is rough enough", accept: [["unreliable|not reliable|calm|rough|depend*|vary|varies|intermittent|not always"]] },
      { id: "location", text: "Only possible on suitable coasts, and can harm sea life or shipping", accept: [["coast*|location|few places|suitable|sea life|marine|habitat*|boats|ships|shipping|wildlife"]] }
    ]
  },
  geothermal: {
    name: "geothermal power",
    plus: [RENEWABLE, { id: "reliable", text: "Reliable: generates all the time, whatever the weather", accept: [["reliable|all the time|constant|steady|any time|whenever|always|weather"]], reject: [["unreliable|not reliable"]] }],
    minus: [
      { id: "location", text: "Only possible where hot rocks are near the surface (volcanic areas)", accept: [["few places|location|volcan*|hot rocks|near the surface|certain places|specific places|suitable|iceland"]] },
      { id: "gases", text: "Can release harmful gases from underground", accept: [["gas*|hydrogen sulfide|smell*|emission*"]] }
    ]
  },
  biofuel: {
    name: "a power station burning wood (biofuel)",
    plus: [{ id: "renewable", text: "It is renewable: new trees can be grown to replace the wood", accept: [["renewable|regrow*|replant*|grow* more|grown again|replaced|sustainable"]] }, { id: "neutral", text: "Carbon neutral: the trees took in carbon dioxide as they grew", accept: [["carbon neutral|absorb*|took in|take in|taken in|photosynth*"]] }],
    minus: [
      { id: "co2", text: "Burning wood releases carbon dioxide and smoke", accept: [["carbon dioxide|co2|greenhouse|smoke|emission*|polluti*"]] },
      { id: "land", text: "A large area of land is needed to grow the trees (or forests are cut down)", accept: [["land|area|space|forest*|deforest*|habitat*"]] }
    ]
  },
  tidal: {
    name: "a tidal barrage",
    plus: [RENEWABLE, NO_CO2, { id: "predictable", text: "Tides are predictable (reliable, twice a day)", accept: [["predictable|reliable|twice a day|every day|regular|known times"]], reject: [["unreliable|not reliable"]] }],
    minus: [
      { id: "habitat", text: "Changes estuary habitats (wildlife, birds, fish)", accept: [["habitat*|wildlife|birds|fish|ecosystem*|mud|estuary|environment"]] },
      { id: "shipping", text: "Blocks boats (shipping) and only possible in a few places", accept: [["boats|ships|shipping|few places|location|suitable|estuar*"]] }
    ]
  }
};

// the word that names each resource in a comparison, so each point is tied to its resource
const KEYWORD: Record<string, string> = {
  wind: "wind*",
  solar: "solar|sun*",
  hydro: "hydro*|dam",
  // not a bare "gas": "greenhouse gas" in a point about the other resource would count
  gas: "gas-fired|gas fired|natural gas|gas power|gas station|gas plant|burning gas|burns gas|burning the gas|the gas|gas is|gas will|gas can|gas releases|gas produces|gas gives",
  nuclear: "nuclear",
  coal: "coal",
  waves: "wave*",
  geothermal: "geothermal|hot rocks",
  biofuel: "wood|biofuel|bio*",
  tidal: "tid*|barrage"
};

// keywords that overlap (gas appears in geothermal's points) aren't paired
const CLASH = new Set(["gas|geothermal", "waves|tidal"]);
const PAIRS_ER = Object.keys(RESOURCES).flatMap((a, i) =>
  Object.keys(RESOURCES)
    .slice(i + 1)
    .filter((b) => !CLASH.has(`${a}|${b}`) && !CLASH.has(`${b}|${a}`))
    .map((b) => [a, b])
);

type ER2 = { r: number; r2: number; pair: number; plus: boolean };

export const er2: Pattern<ER2> = {
  pick(rng) {
    const n = Object.keys(RESOURCES).length;
    return { r: rng.int(0, n - 1), r2: rng.int(0, n - 1), pair: rng.int(0, PAIRS_ER.length - 1), plus: rng.bool() };
  },
  build(p, difficulty): QuestionContent {
    const ignore = "Ignore cost.";
    if (difficulty === "easy") {
      const r = RESOURCES[Object.keys(RESOURCES)[p.r]];
      const r2 = RESOURCES[Object.keys(RESOURCES)[p.r2]];
      const one = (r: Resource, pts: Point[], what: string, id: string, label: string): QuestionPart => ({
        id,
        label,
        stem: `Give one ${what} of generating electricity using ${r.name}. ${ignore}`,
        boxes: [{ id: "x", label: "Answer:", answer: written(pts.map((pt) => ({ ...pt, reject: [...(pt.reject ?? []), ...CHEAP_REJECT] })), pts.map((pt) => pt.text).join(". ") + ".") }],
        rule: { kind: "points", box: "x", marks: 1 },
        markScheme: ["Any one from:", ...pts.map((pt) => `B1 ${pt.text}`), "Do not credit answers about cost."],
        explanation: pts.map((pt) => pt.text).join(". ") + "."
      });
      return {
        stem: "Electricity can be generated from many different energy resources.",
        parts: [one(r, r.plus, "advantage", "a", "(a)"), one(r2, r2.minus, "disadvantage", "b", "(b)")]
      };
    }
    const [ka, kb] = PAIRS_ER[p.pair];
    const a = RESOURCES[ka];
    const b = RESOURCES[kb];
    const tag = (k: string, pts: Point[], name: string): Point[] =>
      pts.map((pt) => ({
        ...pt,
        id: `${k}-${pt.id}`,
        text: `${name[0].toUpperCase()}${name.slice(1)}: ${pt.text}`,
        // "both are renewable" names both resources, for a point they share
        accept: pt.accept.map((c) => [shared.has(pt.id) ? `${KEYWORD[k]}|both` : KEYWORD[k], ...c]),
        reject: [...(pt.reject ?? []).map((c) => [KEYWORD[k], ...c]), ...CHEAP_REJECT]
      }));
    const ids = (r: Resource) => new Set([...r.plus, ...r.minus].map((pt) => pt.id));
    const shared = new Set([...ids(a)].filter((id) => ids(b).has(id)));
    const pts = [...tag(ka, a.plus, a.name), ...tag(ka, a.minus, a.name), ...tag(kb, b.plus, b.name), ...tag(kb, b.minus, b.name)];
    const model = pts.map((pt) => pt.text).join(". ") + ".";
    return {
      stem: `A town needs a new supply of electricity. Two options are ${a.name} and ${b.name}.`,
      parts: [
        {
          id: "a",
          label: "",
          stem: `Discuss the advantages and disadvantages of ${a.name} and ${b.name}. ${ignore}`,
          boxes: [{ id: "x", label: "Answer:", answer: written(pts, model) }],
          rule: { kind: "points", box: "x", marks: difficulty === "hard" ? 4 : 3 },
          markScheme: [`Any ${difficulty === "hard" ? "four" : "three"} from:`, ...pts.map((pt) => `B1 ${pt.text}`), "Do not credit answers about cost."],
          explanation: `${a.name}: ${[...a.plus, ...a.minus].map((pt) => pt.text).join("; ")}. ${b.name}: ${[...b.plus, ...b.minus].map((pt) => pt.text).join("; ")}.`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// ER3 · Renewable and non-renewable
// ---------------------------------------------------------------------------

const ALL_RESOURCES = [
  { id: "coal", text: "coal", renewable: false },
  { id: "oil", text: "oil", renewable: false },
  { id: "natural-gas", text: "natural gas", renewable: false },
  { id: "uranium", text: "uranium (nuclear fuel)", renewable: false },
  { id: "wind", text: "wind", renewable: true },
  { id: "solar", text: "sunlight", renewable: true },
  { id: "tides", text: "tides", renewable: true },
  { id: "waves", text: "waves", renewable: true },
  { id: "geothermal", text: "geothermal", renewable: true },
  { id: "hydro", text: "water stored behind a dam", renewable: true },
  { id: "biofuel", text: "wood (biofuel)", renewable: true }
];

type ER3 = { picks: number[]; askRenewable: boolean };

export const er3: Pattern<ER3> = {
  pick(rng) {
    const non = rng.shuffle([0, 1, 2, 3]).slice(0, rng.int(2, 3));
    const ren = rng.shuffle([4, 5, 6, 7, 8, 9, 10]).slice(0, 6 - non.length);
    return { picks: [...non, ...ren].sort((a, b) => a - b), askRenewable: rng.bool() };
  },
  build(p): QuestionContent {
    const opts = p.picks.map((i) => ALL_RESOURCES[i]);
    const want = opts.filter((o) => o.renewable === p.askRenewable);
    const select: SelectSpec = { type: "select", options: opts.map((o) => ({ id: o.id, text: o.text })), answers: want.map((o) => o.id) };
    return {
      stem: "Energy resources can be renewable or non-renewable.",
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: "State what is meant by a renewable energy resource.",
          boxes: [{ id: "x", label: "Answer:", answer: written([{ id: "replaced", text: "It is replaced (replenished) as fast as it is used, so it will not run out", accept: [["replaced|replenish*|regenerat*|naturally|will not run out|wont run out|won't run out|never run out|can be used again|unlimited|infinite"]], reject: [["natural so|because it is natural|it is natural"]] }], "It is replaced as fast as it is used, so it will not run out.") }],
          rule: { kind: "points", box: "x", marks: 1 },
          markScheme: ["B1 replaced as fast as it is used / will not run out", "Do not credit “it is natural” on its own."],
          explanation: "A renewable resource is replenished naturally as fast as we use it, so it won't run out. Fossil fuels and uranium took millions of years to form, so they will."
        },
        {
          id: "b",
          label: "(b)",
          stem: `Tick every resource that is ${p.askRenewable ? "renewable" : "non-renewable"}.`,
          boxes: [{ id: "s", label: "Resources:", answer: select }],
          rule: { kind: "regions", box: "s", marks: 2, partial: [{ minCorrect: Math.max(1, want.length - 1), marks: 1 }] },
          markScheme: [`2 marks for exactly: ${want.map((o) => o.text).join(", ")}`, `1 mark for ${Math.max(1, want.length - 1)} right (each wrong tick cancels a right one)`],
          explanation: `Non-renewable: coal, oil, natural gas and uranium will run out. Renewable: wind, sunlight, tides, waves, geothermal, hydroelectric water and biofuels are replaced naturally.`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// ER4 · Solar cell investigation (without drawing the results table)
// ---------------------------------------------------------------------------

const slug = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

type ER4 = { v: number; light: number; out: number };

const SOLAR_INVESTIGATIONS = [
  { iv: "the distance between a lamp and a solar cell", dv: "the output power (or current) of the solar cell", control: "the power (brightness) of the lamp", controlAccept: [["lamp|bulb|light", "same|power|brightness|wattage|intensity|constant|type"]] },
  { iv: "the angle between a solar cell and the light from a lamp", dv: "the output voltage of the solar cell", control: "the distance from the lamp to the cell", controlAccept: [["distance|how far"]] },
  { iv: "the colour of filter placed over a solar cell", dv: "the current from the solar cell", control: "the distance from the lamp to the cell, or the lamp's power", controlAccept: [["distance|how far|lamp|bulb|brightness|power"]] },
  { iv: "the area of a solar cell that is uncovered", dv: "the output power of the solar cell", control: "the distance from the lamp to the cell, or the lamp's power", controlAccept: [["distance|how far|lamp|bulb|brightness|power"]] },
  { iv: "the power of the lamp shining on a solar cell", dv: "the current from the solar cell", control: "the distance from the lamp to the cell", controlAccept: [["distance|how far"]] },
  { iv: "the temperature of a solar cell", dv: "the output power of the solar cell", control: "the distance from the lamp to the cell, or the lamp's power", controlAccept: [["distance|how far|lamp|bulb|brightness|power"]] }
];

export const er4: Pattern<ER4> = {
  pick(rng) {
    // light power on the cell 2.0–9.5 W in 0.5 W steps; electrical output 8–22% of it, to 0.01 W
    const light = rng.int(4, 19) / 2;
    return { v: rng.int(0, SOLAR_INVESTIGATIONS.length - 1), light, out: Math.round(light * rng.int(8, 22)) / 100 };
  },
  build(p, difficulty): QuestionContent {
    const inv = SOLAR_INVESTIGATIONS[p.v];
    const control: QuestionPart = {
      id: "a",
      label: "(a)",
      stem: "State one variable the student should keep the same.",
      boxes: [{ id: "x", label: "Answer:", answer: written([{ id: "control", text: `A control variable, such as ${inv.control}`, accept: [...inv.controlAccept, ["room|background|surroundings|ambient", "light*|dark"], ["temperature"], ["same solar cell|same cell|same meter|same circuit"]] }], `Keep ${inv.control} the same.`) }],
      rule: { kind: "points", box: "x", marks: 1 },
      markScheme: [`B1 for a control variable, e.g. ${inv.control}, the background light or the temperature of the cell`],
      explanation: `Only ${inv.iv} should change. ${inv.control[0].toUpperCase()}${inv.control.slice(1)}, the background light and the cell's temperature should stay the same.`
    };
    const stem = `A student investigates how ${inv.iv} affects ${inv.dv}.`;
    const effPct = (100 * p.out) / p.light;
    if (difficulty === "medium") {
      return {
        stem,
        parts: [
          control,
          {
            id: "b",
            label: "(b)",
            stem: "Which is the dependent variable?",
            boxes: [{ id: "c", label: "Answer:", answer: choice(slug(inv.dv), [{ id: slug(inv.dv), text: inv.dv }, { id: slug(inv.iv), text: inv.iv, feedback: "That is the variable the student changes: the independent variable." }, { id: slug(inv.control), text: inv.control, feedback: "That should be kept the same: a control variable." }]) }],
            rule: { kind: "all", marks: 1 },
            markScheme: [`B1 for ${inv.dv}`],
            explanation: `The dependent variable is the one measured: ${inv.dv}.`
          }
        ]
      };
    }
    return {
      stem: `${stem} The student says: "If I connect the solar cell to the lamp, the lamp could power itself for ever."`,
      parts: [
        control,
        {
          id: "b",
          label: "(b)",
          stem: "Use the idea of conservation of energy to explain why the student is wrong.",
          boxes: [
            {
              id: "y",
              label: "Answer:",
              answer: written(
                [
                  { id: "conserve", text: "Energy cannot be created (the output can't be more than the input)", accept: [["created|made|more energy|more than", "energy|output|input|cannot|can't|cant|not"], ["conserv*", "energy"]] },
                  { id: "wasted", text: "Some energy is wasted at each step (heating the surroundings), so less returns to the lamp", accept: [["wasted|lost|heat*|thermal|dissipat*|surround*", "energy|lamp|cell|each|some"], ["less than 100|not 100|efficien*"]] }
                ],
                "Energy is conserved, so energy cannot be created. Some energy is wasted heating the surroundings at each step, so less energy returns to the lamp than it gave out."
              )
            }
          ],
          rule: { kind: "points", box: "y", marks: 2 },
          markScheme: ["B1 energy can't be created (output ≤ input)", "B1 some energy is wasted (heating the surroundings), so the lamp gets back less than it gave"],
          explanation: "The cell transfers less energy electrically than it receives as light, and the lamp gives out less light than it receives electrically. Each step wastes some energy, so the loop runs down."
        },
        {
          id: "c",
          label: "(c)",
          stem: `In one test, light delivers ${fmt(p.light)} W to the solar cell and the cell's electrical output is ${fmt(p.out)} W. Calculate the efficiency of the solar cell.`,
          boxes: [
            {
              id: "e",
              label: "Efficiency (%):",
              answer: { ...plain(effPct, 2), alternatives: [effPct / 100] },
              commonErrors: [{ match: plain((100 * p.light) / p.out, 2), feedback: "Efficiency = useful power output ÷ total power input: the smaller number goes on top." }]
            }
          ],
          rule: { kind: "final", final: "e", marks: 2 },
          markScheme: [`M1 for \\(\\frac{${fmt(p.out)}}{${fmt(p.light)}}\\) (× 100)`, `A1 for ${fmt(sig(effPct, 2))}% (or ${fmt(sig(effPct / 100, 2))})`],
          explanation: `Efficiency \\(= \\frac{\\text{useful power output}}{\\text{total power input}} \\times 100 = \\frac{${fmt(p.out)}}{${fmt(p.light)}} \\times 100 = ${fmt(sig(effPct, 3))}\\)%.`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// ER5 · Calculations on power stations and fuels
// ---------------------------------------------------------------------------

const FUELS = [
  { name: "coal", e: 24 },
  { name: "wood", e: 16 },
  { name: "natural gas", e: 54 },
  { name: "petrol", e: 46 },
  { name: "biodiesel", e: 37 },
  { name: "hydrogen", e: 142 }
];

type ER5 = { h: number; P: number; a: number; b: number; kind: number };

export const er5: Pattern<ER5> = {
  pick(rng) {
    return { h: rng.int(4, 120), P: rng.int(2, 60), a: rng.int(0, FUELS.length - 1), b: rng.int(0, FUELS.length - 1), kind: rng.int(0, 1) };
  },
  accept(p, difficulty) {
    if (difficulty === "medium") return p.a !== p.b && FUELS[p.a].e > FUELS[p.b].e;
    return true;
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "medium") {
      const fa = FUELS[p.a];
      const fb = FUELS[p.b];
      const r = fa.e / fb.e;
      return {
        stem: `The energy released by burning 1 kg of ${fa.name} is ${fa.e} MJ. Burning 1 kg of ${fb.name} releases ${fb.e} MJ.`,
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: `Calculate the ratio of the energy from 1 kg of ${fa.name} to the energy from 1 kg of ${fb.name}. Give your answer in the form \\(n : 1\\), to 2 significant figures.`,
            boxes: [{ id: "n", label: "\\(n\\):", answer: plain(r, 2), commonErrors: [{ match: plain(fb.e / fa.e, 2), feedback: `Put ${fa.name} first: divide ${fa.e} by ${fb.e}.` }] }],
            rule: { kind: "final", final: "n", marks: 2 },
            markScheme: [`M1 for \\(\\frac{${fa.e}}{${fb.e}}\\)`, `A1 for ${fmt(sig(r, 2))} : 1`],
            explanation: `\\(\\frac{${fa.e}}{${fb.e}} = ${fmt(sig(r, 3))}\\), so the ratio is ${fmt(sig(r, 2))} : 1.`
          },
          {
            id: "b",
            label: "(b)",
            stem: `How many kilograms of ${fb.name} release the same energy as 10 kg of ${fa.name}?`,
            boxes: [{ id: "m", label: "Mass (kg):", answer: qty(10 * r, ["kg"], { sf: 2 }) }],
            rule: { kind: "final", final: "m", marks: 2 },
            markScheme: [`M1 for \\(\\frac{10 \\times ${fa.e}}{${fb.e}}\\)`, `A1 for ${fmt(sig(10 * r, 2))} kg`],
            explanation: `10 kg of ${fa.name} releases ${10 * fa.e} MJ; \\(\\frac{${10 * fa.e}}{${fb.e}} = ${fmt(sig(10 * r, 3))}\\) kg of ${fb.name}.`
          }
        ]
      };
    }
    // hard: water falling through a hydro (or tidal) height: GPE per kg, then mass per second for a power
    const g = 10;
    const tidal = p.kind === 1;
    const h = tidal ? Math.max(4, Math.round(p.h / 12)) : p.h;
    const perKg = g * h;
    const Pw = p.P * 1e6;
    const m = Pw / perKg;
    return {
      stem: tidal
        ? `At a tidal barrage, water trapped at high tide falls through a height of ${h} m as it flows out through the turbines. The gravitational field strength \\(g\\) is 10 N/kg.`
        : `At a hydroelectric power station, water falls through a height of ${h} m from a reservoir to the turbines. The gravitational field strength \\(g\\) is 10 N/kg.`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: "Calculate the gravitational potential energy lost by 1 kg of water.",
          boxes: [{ id: "e", label: "Energy (J):", answer: qty(perKg, ["J"], { alternatives: G_ALTS((gg) => gg * h) }) }],
          rule: { kind: "final", final: "e", marks: 2 },
          markScheme: [`M1 for \\(1 \\times 10 \\times ${h}\\)`, `A1 for ${fmt(perKg)} J (allow g = 9.8 or 9.81)`],
          explanation: `\\(\\text{GPE} = mgh = 1 \\times 10 \\times ${h} = ${fmt(perKg)}\\) J.`
        },
        {
          id: "b",
          label: "(b)",
          stem: `The station's output is ${p.P} MW. Assume all the energy lost by the water is transferred electrically. Calculate the mass of water that must flow through the turbines each second.`,
          boxes: [
            { id: "w", label: "Energy needed each second (J):", answer: qty(Pw, ["J"]) },
            {
              id: "m",
              label: "Mass per second (kg):",
              answer: qty(m, ["kg"], { sf: 3, alternatives: G_ALTS((gg) => Pw / (gg * h)) }),
              commonErrors: [{ match: qty(p.P / perKg, ["kg"], { sf: 3, pot: false }), feedback: "Convert MW to W: 1 MW = 1 000 000 W." }]
            }
          ],
          rule: { kind: "final", final: "m", marks: 3, method: [{ box: "w", marks: 1 }] },
          markScheme: [`M1 for ${p.P} MW = ${fmt(Pw)} W, so ${fmt(Pw)} J each second (the energy box)`, `M1 for \\(\\frac{${fmt(Pw)}}{${fmt(perKg)}}\\)`, `A1 for ${fmt(sig(m, 3))} kg (−1 for a power-of-ten error)`],
          explanation: `Each second the station needs ${fmt(Pw)} J. Each kilogram gives ${fmt(perKg)} J, so \\(\\frac{${fmt(Pw)}}{${fmt(perKg)}} = ${fmt(sig(m, 3))}\\) kg each second.`
        }
      ]
    };
  }
};
