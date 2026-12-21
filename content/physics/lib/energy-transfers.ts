// Energy stores, transfers and efficiency (pattern catalogue:
// content/physics/analysis/patterns/energy-transfers.md). Both papers (spec 4A, 4B).
// WP5 (work and power) already asks the efficiency of machines; these ask stores and
// pathways, efficiency from powers and kinetic energy, Sankey numbers and planning.
// Not asked: drawing a Sankey diagram to scale (M-9); its numbers and arrow widths are asked.
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import type { TickTableSpec } from "@/features/marking/types";
import { choice, fmt, formulaPart, plain, qty, sig, written, type Pattern, type Point } from "./common";

const pct = (useful: number, total: number) => (100 * useful) / total;

/** An efficiency box: a percentage, or the same as a decimal. */
function effBox(id: string, useful: number, total: number) {
  const e = pct(useful, total);
  return {
    id,
    label: "Efficiency (%):",
    answer: { ...plain(e, 2), alternatives: [e / 100] },
    commonErrors: [{ match: plain(pct(total, useful), 2), feedback: "Efficiency = useful output ÷ total input, so it can't be more than 100%." }]
  };
}

// ---------------------------------------------------------------------------
// ET1 · Energy stores and transfers
// ---------------------------------------------------------------------------

const STORE_OPTIONS = [
  { id: "kinetic", text: "kinetic" },
  { id: "gravitational", text: "gravitational potential" },
  { id: "elastic", text: "elastic potential" },
  { id: "chemical", text: "chemical" },
  { id: "thermal", text: "thermal" },
  { id: "nuclear", text: "nuclear" }
];

const PATHWAYS = [
  { id: "mechanically", text: "mechanically (by a force moving)" },
  { id: "electrically", text: "electrically (by a current)" },
  { id: "heating", text: "by heating" },
  { id: "radiation", text: "by radiation (light or infrared)" }
];

const SOURCES = [
  { what: "A battery lights a torch bulb.", store: "chemical", pathway: "electrically" },
  { what: "A gas flame heats a pan of water.", store: "chemical", pathway: "heating" },
  { what: "Sunlight warms the inside of a parked car.", store: "nuclear", pathway: "radiation", note: "The Sun's nuclear store decreases as nuclei fuse." },
  { what: "A footballer kicks a ball.", store: "chemical", pathway: "mechanically", note: "The footballer's muscles use their chemical store." },
  { what: "A stretched spring launches a toy frog into the air.", store: "elastic", pathway: "mechanically" },
  { what: "A hot drink warms the cold hands holding the cup.", store: "thermal", pathway: "heating" },
  { what: "A wound-up clockwork toy drives its wheels.", store: "elastic", pathway: "mechanically" },
  { what: "A phone battery powers its loudspeaker.", store: "chemical", pathway: "electrically" },
  { what: "A glowing electric heater element warms a person across the room.", store: "thermal", pathway: "radiation" },
  { what: "Falling water in a dam turns a water wheel.", store: "gravitational", pathway: "mechanically" }
];

type Change = "inc" | "dec" | "same";
const SCENES: Array<{ what: string; rows: Array<[string, Change]>; why: string }> = [
  { what: "A ball falls freely from a window (ignore air resistance).", rows: [["kinetic", "inc"], ["gravitational", "dec"], ["thermal", "same"], ["chemical", "same"]], why: "With no air resistance, the gravitational store goes down and the kinetic store goes up by the same amount." },
  { what: "A car brakes on a level road until it stops.", rows: [["kinetic", "dec"], ["gravitational", "same"], ["thermal", "inc"], ["chemical", "same"]], why: "Friction in the brakes transfers the kinetic store to the thermal store of the brakes and surroundings; the height doesn't change." },
  { what: "A cyclist pedals up a hill at a steady speed.", rows: [["kinetic", "same"], ["gravitational", "inc"], ["thermal", "inc"], ["chemical", "dec"]], why: "Steady speed: the kinetic store is unchanged. The cyclist's chemical store decreases, raising the gravitational store; some energy heats the cyclist and the air." },
  { what: "A skydiver falls at a steady (terminal) speed.", rows: [["kinetic", "same"], ["gravitational", "dec"], ["thermal", "inc"], ["elastic", "same"]], why: "At terminal speed the kinetic store is unchanged; the gravitational store goes to the thermal store of the air by air resistance." },
  { what: "A battery-powered toy car speeds up along a level floor.", rows: [["kinetic", "inc"], ["gravitational", "same"], ["thermal", "inc"], ["chemical", "dec"]], why: "The battery's chemical store decreases; the car speeds up (kinetic up) and some energy heats the motor (thermal up)." },
  { what: "A trampolinist sinks into the trampoline, from first touching it until stopping at the lowest point.", rows: [["kinetic", "dec"], ["gravitational", "dec"], ["elastic", "inc"], ["chemical", "same"]], why: "The trampolinist slows and goes lower, so the kinetic and gravitational stores fall as the trampoline's elastic store rises." },
  { what: "A sledge slides down a snowy slope at a steady speed.", rows: [["kinetic", "same"], ["gravitational", "dec"], ["thermal", "inc"], ["elastic", "same"]], why: "Steady speed: kinetic unchanged. Friction transfers the gravitational store to the thermal store of the sledge and snow." },
  { what: "An archer releases a stretched bow and the arrow flies off horizontally.", rows: [["elastic", "dec"], ["kinetic", "inc"], ["gravitational", "same"], ["chemical", "same"]], why: "The bow's elastic store goes to the arrow's kinetic store; the height doesn't change." },
  { what: "A ball thrown straight up rises to its highest point (ignore air resistance).", rows: [["kinetic", "dec"], ["gravitational", "inc"], ["thermal", "same"], ["elastic", "same"]], why: "The ball slows as it rises: kinetic down, gravitational up by the same amount." },
  { what: "A pendulum bob swings from its highest point down to its lowest point (ignore air resistance).", rows: [["kinetic", "inc"], ["gravitational", "dec"], ["thermal", "same"], ["chemical", "same"]], why: "With no air resistance, the gravitational store goes to the kinetic store; nothing is heated." },
  { what: "A diver climbs the ladder at a steady speed to the top diving board.", rows: [["chemical", "dec"], ["gravitational", "inc"], ["thermal", "inc"], ["kinetic", "same"]], why: "The diver's chemical store decreases as they climb; the gravitational store rises and their muscles warm up. Steady speed: kinetic unchanged." },
  { what: "A firework rocket rises faster and faster after lift-off.", rows: [["chemical", "dec"], ["kinetic", "inc"], ["gravitational", "inc"], ["thermal", "inc"]], why: "Burning fuel (chemical store down) speeds the rocket up and raises it, and heats the gases and air." },
  { what: "A car with its engine off rolls up a hill and slows down.", rows: [["kinetic", "dec"], ["gravitational", "inc"], ["thermal", "inc"], ["chemical", "same"]], why: "The car slows (kinetic down) as it rises (gravitational up); friction and air resistance heat the surroundings. No fuel is burned." },
  { what: "A toy jumping spider is pressed down on its spring and released; it rises from the table to its highest point.", rows: [["elastic", "dec"], ["gravitational", "inc"], ["kinetic", "same"], ["chemical", "same"]], why: "It starts and ends at rest, so the kinetic store is the same; the spring's elastic store becomes the gravitational store." },
  { what: "A lift motor raises a lift at a steady speed.", rows: [["kinetic", "same"], ["gravitational", "inc"], ["thermal", "inc"], ["elastic", "same"]], why: "Steady speed: kinetic unchanged. The lift rises (gravitational up) and the motor gets warm (thermal up)." }
];

const STORE_NAME: Record<string, string> = { kinetic: "kinetic", gravitational: "gravitational potential", elastic: "elastic potential", chemical: "chemical", thermal: "thermal", nuclear: "nuclear" };
const STORE_WORD: Record<string, string> = { kinetic: "kinetic|ke", gravitational: "gravitational|gpe|potential", elastic: "elastic|strain", chemical: "chemical", thermal: "thermal|internal" };
const UP = "increas*|gain*|more|rise*|rises|raise*|goes up|go up|higher|bigger|larger|stored|into|to the|transferred to|converted to";
const DOWN = "decreas*|less|lose*|loses|lost|fall*|reduc*|goes down|go down|transferred from|converted from|converted into|transferred into|transferred to|converted to|changed to|changed into|used|smaller";

const SEQUENCES: Array<{ id: string; what: string; ask: string; points: Point[]; model: string }> = [
  {
    id: "brakes",
    what: "A car travelling along a level road brakes and stops.",
    ask: "Describe the energy transfers as the car stops. Explain why the brakes get hot.",
    points: [
      { id: "ke", text: "The kinetic store of the car decreases", accept: [[STORE_WORD.kinetic, DOWN]] },
      { id: "friction", text: "Friction between the brake pads and discs does work (energy transferred mechanically)", accept: [["friction|work done|work is done|rub*", "brake*|pad*|disc*|wheel*|tyre*|force"]] },
      { id: "thermal", text: "The thermal store of the brakes increases, so they get hot", accept: [[STORE_WORD.thermal, UP]] },
      { id: "surroundings", text: "Energy is dissipated to the thermal store of the surroundings (and some as sound)", accept: [["surround*|air|dissipat*|sound|noise"]] }
    ],
    model: "The kinetic store of the car decreases. Friction between the brake pads and discs does work. The thermal store of the brakes increases, so they get hot. Energy is dissipated to the surroundings and some as sound."
  },
  {
    id: "swing",
    what: "A child sits on a swing. The swing is pulled back and released, and it swings back and forth.",
    ask: "Describe the energy transfers as the swing moves from its highest point to its lowest point and up again. Explain why it eventually stops.",
    points: [
      { id: "gpe-down", text: "Going down, the gravitational store decreases and the kinetic store increases", accept: [[STORE_WORD.gravitational, DOWN], [STORE_WORD.kinetic, "increas*|gain*|rise*|more|maximum|greatest|fastest"]] },
      { id: "ke-up", text: "Going up, the kinetic store decreases and the gravitational store increases", accept: [[STORE_WORD.kinetic, DOWN + "|zero|minimum"], [STORE_WORD.gravitational, "increas*|gain*|rise*|more|maximum|greatest"]] },
      { id: "air", text: "Air resistance (and friction at the pivot) does work against the swing", accept: [["air resistance|drag|friction"]] },
      { id: "thermal", text: "Energy is dissipated to the thermal store of the surroundings, so each swing is lower until it stops", accept: [["thermal|surround*|dissipat*|lower|smaller|less high|amplitude"]] }
    ],
    model: "Going down, the gravitational store decreases and the kinetic store increases. Going up, the kinetic store decreases and the gravitational store increases. Air resistance and friction at the pivot do work against the swing. Energy is dissipated to the thermal store of the surroundings, so each swing is lower until it stops."
  },
  {
    id: "bungee",
    what: "A bungee jumper steps off a bridge. The cord becomes tight and stretches until the jumper stops at the lowest point.",
    ask: "Describe the energy transfers from when the jumper steps off until the lowest point.",
    points: [
      { id: "gpe", text: "The gravitational store of the jumper decreases all the way down", accept: [[STORE_WORD.gravitational, DOWN]] },
      { id: "ke", text: "Before the cord is tight, the kinetic store increases (the jumper speeds up)", accept: [[STORE_WORD.kinetic, "increas*|gain*|rise*|more|speed* up|faster"]] },
      { id: "elastic", text: "As the cord stretches, the elastic store of the cord increases (and the kinetic store falls to zero)", accept: [[STORE_WORD.elastic, UP]] },
      { id: "thermal", text: "Some energy is dissipated to the thermal store of the air and cord by air resistance", accept: [["thermal|surround*|dissipat*|air resistance|drag"]] }
    ],
    model: "The gravitational store of the jumper decreases all the way down. Before the cord is tight, the kinetic store increases as the jumper speeds up. As the cord stretches, the elastic store of the cord increases. Some energy is dissipated to the thermal store of the air by air resistance."
  },
  {
    id: "vault",
    what: "A pole vaulter runs up, bends the pole, rises over the bar and falls onto a soft mat.",
    ask: "Describe the energy transfers from the run-up until the vaulter is at the top, over the bar.",
    points: [
      { id: "chem", text: "The chemical store of the vaulter's muscles decreases as they run, increasing their kinetic store", accept: [[STORE_WORD.chemical, "muscle*|run*|food|body|decreas*|kinetic"]] },
      { id: "elastic", text: "As the pole bends, kinetic energy is transferred to the elastic store of the pole", accept: [[STORE_WORD.elastic, "pole|bend*|bent|increas*|stored|into|to"]] },
      { id: "gpe", text: "The pole straightens and the gravitational store of the vaulter increases as they rise", accept: [[STORE_WORD.gravitational, "increas*|gain*|rise*|more|height|higher|up|into|to"]] },
      { id: "thermal", text: "Some energy is dissipated to the thermal store of the surroundings", accept: [["thermal|surround*|dissipat*|air resistance|sound"]] }
    ],
    model: "The chemical store of the vaulter's muscles decreases as they run, increasing their kinetic store. As the pole bends, kinetic energy is transferred to the elastic store of the pole. The pole straightens and the gravitational store of the vaulter increases as they rise. Some energy is dissipated to the thermal store of the surroundings."
  }
];

type ET1 = { i: number; m: number; v: number; h: number };

export const et1: Pattern<ET1> = {
  pick(rng, difficulty) {
    const n = difficulty === "easy" ? SOURCES.length : difficulty === "medium" ? SCENES.length : SEQUENCES.length;
    return { i: rng.int(0, n - 1), m: rng.int(10, 30) * 5, v: rng.int(6, 30), h: rng.int(8, 40) / 10 };
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const s = SOURCES[p.i];
      const explain = `${"note" in s && s.note ? s.note + " " : ""}The ${STORE_NAME[s.store]} store decreases, and energy is transferred ${PATHWAYS.find((x) => x.id === s.pathway)!.text}.`;
      return {
        stem: s.what,
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: "Which energy store decreases?",
            boxes: [{ id: "s", label: "Store:", answer: choice(s.store, STORE_OPTIONS.map((o) => ({ ...o, text: `the ${o.text} store` }))) }],
            rule: { kind: "all", marks: 1 },
            markScheme: [`B1 for the ${STORE_NAME[s.store]} store`],
            explanation: explain
          },
          {
            id: "b",
            label: "(b)",
            stem: "How is the energy transferred?",
            boxes: [{ id: "w", label: "Pathway:", answer: choice(s.pathway, PATHWAYS) }],
            rule: { kind: "all", marks: 1 },
            markScheme: [`B1 for ${PATHWAYS.find((x) => x.id === s.pathway)!.text}`],
            explanation: explain
          }
        ]
      };
    }
    if (difficulty === "medium") {
      const s = SCENES[p.i];
      const table: TickTableSpec = {
        type: "tick-table",
        mode: "one",
        columns: [
          { id: "inc", text: "increases" },
          { id: "dec", text: "decreases" },
          { id: "same", text: "stays the same" }
        ],
        rows: s.rows.map(([store, c]) => ({ id: store, text: `${STORE_NAME[store][0].toUpperCase()}${STORE_NAME[store].slice(1)} store`, ticks: [c] }))
      };
      const word = { inc: "increases", dec: "decreases", same: "stays the same" };
      return {
        stem: s.what,
        parts: [
          {
            id: "a",
            label: "",
            stem: "Tick one box in each row to show how each energy store changes.",
            boxes: [{ id: "t", label: "Stores:", answer: table }],
            rule: { kind: "regions", box: "t", marks: 4, partial: [{ minCorrect: 3, marks: 3 }, { minCorrect: 2, marks: 2 }, { minCorrect: 1, marks: 1 }] },
            markScheme: s.rows.map(([store, c]) => `B1 ${STORE_NAME[store]} store ${word[c]}`),
            explanation: s.why
          }
        ]
      };
    }
    const q = SEQUENCES[p.i];
    return {
      stem: q.what,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: `${q.ask} Name the energy stores in your answer.`,
          boxes: [{ id: "x", label: "Answer:", answer: written(q.points.map((pt) => (pt.id === "thermal" ? { ...pt, reject: [["heat energy"]] } : pt)), q.model) }],
          rule: { kind: "points", box: "x", marks: 4 },
          markScheme: [...q.points.map((pt) => `B1 ${pt.text}`), "Name stores: “heat energy” is not a store (use the thermal store)."],
          explanation: q.model
        },
        calc(q.id, p)
      ]
    };
  }
};

/** A calculation to go with each energy sequence. g = 10 N/kg. */
function calc(id: string, p: ET1): QuestionPart {
  const g = 10;
  if (id === "brakes") {
    const m = p.m * 10;
    const ke = 0.5 * m * p.v * p.v;
    return {
      id: "b",
      label: "(b)",
      stem: `The car has a mass of ${fmt(m)} kg and was travelling at ${p.v} m/s. Calculate the energy transferred to the thermal store of the brakes and surroundings as it stops.`,
      boxes: [{ id: "e", label: "Energy:", answer: qty(ke, ["J"], { sf: 3 }), commonErrors: [{ match: qty(m * p.v * p.v, ["J"], { sf: 3, pot: false }), feedback: "Kinetic energy is ½mv²: don't forget the half." }] }],
      rule: { kind: "final", final: "e", marks: 2 },
      markScheme: [`M1 for \\(\\frac{1}{2} \\times ${fmt(m)} \\times ${p.v}^2\\)`, `A1 for ${fmt(sig(ke, 3))} J`],
      explanation: `All the kinetic energy is transferred: \\(\\frac{1}{2}mv^2 = \\frac{1}{2} \\times ${fmt(m)} \\times ${p.v}^2 = ${fmt(ke)}\\) J.`
    };
  }
  if (id === "swing") {
    const v = Math.sqrt(2 * g * p.h);
    return {
      id: "b",
      label: "(b)",
      stem: `The highest point of the swing is ${fmt(p.h)} m above its lowest point. The gravitational field strength is 10 N/kg. Assume no energy is dissipated. Calculate the speed of the swing at its lowest point.`,
      boxes: [{ id: "v", label: "Speed:", answer: qty(v, ["m/s"], { sf: 2, alternatives: [Math.sqrt(2 * 9.8 * p.h), Math.sqrt(2 * 9.81 * p.h)] }), commonErrors: [{ match: qty(2 * g * p.h, ["m/s"], { sf: 2, pot: false }), feedback: "That is v². Take the square root." }] }],
      rule: { kind: "final", final: "v", marks: 3 },
      markScheme: [`M1 for \\(mgh = \\frac{1}{2}mv^2\\)`, `M1 for \\(v^2 = 2 \\times 10 \\times ${fmt(p.h)}\\)`, `A1 for ${fmt(sig(v, 2))} m/s`],
      explanation: `GPE lost = KE gained, so \\(mgh = \\frac{1}{2}mv^2\\) and the mass cancels: \\(v = \\sqrt{2gh} = \\sqrt{2 \\times 10 \\times ${fmt(p.h)}} = ${fmt(sig(v, 3))}\\) m/s.`
    };
  }
  if (id === "bungee") {
    const m = p.m;
    const h = p.v * 2;
    const gpe = m * g * h;
    return {
      id: "b",
      label: "(b)",
      stem: `The jumper has a mass of ${m} kg and falls ${h} m to the lowest point. The gravitational field strength is 10 N/kg. Calculate the gravitational potential energy lost.`,
      boxes: [{ id: "e", label: "Energy:", answer: qty(gpe, ["J"], { alternatives: [m * 9.8 * h, m * 9.81 * h] }) }],
      rule: { kind: "final", final: "e", marks: 2 },
      markScheme: [`M1 for \\(${m} \\times 10 \\times ${h}\\)`, `A1 for ${fmt(gpe)} J (allow g = 9.8 or 9.81)`],
      explanation: `\\(\\text{GPE} = mgh = ${m} \\times 10 \\times ${h} = ${fmt(gpe)}\\) J. At the lowest point most of this is in the elastic store of the cord.`
    };
  }
  const v = 5 + (p.v % 6);
  const h = (v * v) / (2 * g);
  return {
    id: "b",
    label: "(b)",
    stem: `The vaulter's run-up speed is ${v} m/s. The gravitational field strength is 10 N/kg. Assume all the kinetic energy becomes gravitational potential energy. Calculate the greatest height the vaulter's centre of mass could rise.`,
    boxes: [{ id: "h", label: "Height:", answer: qty(h, ["m"], { sf: 2, alternatives: [(v * v) / 19.6, (v * v) / 19.62] }) }],
    rule: { kind: "final", final: "h", marks: 3 },
    markScheme: [`M1 for \\(\\frac{1}{2}mv^2 = mgh\\)`, `M1 for \\(h = \\frac{${v}^2}{2 \\times 10}\\)`, `A1 for ${fmt(sig(h, 2))} m`],
    explanation: `\\(\\frac{1}{2}mv^2 = mgh\\), so the mass cancels: \\(h = \\frac{v^2}{2g} = \\frac{${v * v}}{20} = ${fmt(sig(h, 3))}\\) m.`
  };
}

// ---------------------------------------------------------------------------
// ET2 · Efficiency
// ---------------------------------------------------------------------------

const POWER_DEVICES = [
  { what: "A solar panel", input: "The light falling on it delivers", useful: "electrical power", inRange: [200, 1200], eff: [15, 22] },
  { what: "An electric kettle", input: "It takes an electrical power of", useful: "power heating the water", inRange: [1800, 3000], eff: [80, 92] },
  { what: "A car engine", input: "Burning fuel supplies it with a power of", useful: "power to the car's kinetic store", inRange: [60000, 150000], eff: [20, 35] },
  { what: "A loudspeaker", input: "It takes an electrical power of", useful: "power as sound", inRange: [20, 120], eff: [1, 4] },
  { what: "A washing machine motor", input: "It takes an electrical power of", useful: "power turning the drum", inRange: [300, 900], eff: [55, 75] },
  { what: "A gas boiler", input: "Burning gas supplies it with a power of", useful: "power heating the water", inRange: [15000, 30000], eff: [82, 94] },
  { what: "A phone charger", input: "It takes an electrical power of", useful: "power charging the phone's battery", inRange: [10, 40], eff: [70, 88] },
  { what: "An electric fan", input: "It takes an electrical power of", useful: "power moving the air", inRange: [30, 90], eff: [25, 45] }
];

const HARD_SETTINGS = [
  { kind: "wind", m: [800, 6000], v: [6, 14] },
  { kind: "car", m: [0.2, 1.5], v: [2, 9] },
  { kind: "crossbow", m: [0.02, 0.09], v: [40, 90] }
];

type ET2 = { d: number; P: number; eff: number; h: number; m: number; v: number; E: number };

export const et2: Pattern<ET2> = {
  pick(rng, difficulty) {
    if (difficulty === "hard") {
      const h = rng.int(0, HARD_SETTINGS.length - 1);
      const s = HARD_SETTINGS[h];
      const m = s.kind === "wind" ? rng.int(s.m[0] / 100, s.m[1] / 100) * 100 : s.kind === "car" ? rng.int(s.m[0] * 10, s.m[1] * 10) / 10 : rng.int(s.m[0] * 1000, s.m[1] * 1000) / 1000;
      const v = rng.int(s.v[0], s.v[1]);
      const ke = 0.5 * m * v * v;
      const eff = rng.int(s.kind === "wind" ? 30 : 15, s.kind === "wind" ? 48 : 70);
      return { d: 0, P: 0, eff, h, m, v, E: sig(ke / (eff / 100), 2) };
    }
    const d = rng.int(0, POWER_DEVICES.length - 1);
    const dev = POWER_DEVICES[d];
    const step = dev.inRange[1] >= 10000 ? 1000 : dev.inRange[1] >= 1000 ? 100 : dev.inRange[1] >= 200 ? 10 : 1;
    return { d, P: rng.int(dev.inRange[0] / step, dev.inRange[1] / step) * step, eff: rng.int(dev.eff[0], dev.eff[1]), h: 0, m: 0, v: 0, E: 0 };
  },
  accept(p, difficulty) {
    if (difficulty === "hard") {
      const ke = 0.5 * p.m * p.v * p.v;
      return p.E > ke && ke / p.E < 0.9;
    }
    return Number.isInteger((p.P * p.eff) / 100) || difficulty === "medium";
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "hard") {
      const s = HARD_SETTINGS[p.h];
      const ke = 0.5 * p.m * p.v * p.v;
      const stem =
        s.kind === "wind"
          ? `Each second, ${fmt(p.m)} kg of air moving at ${p.v} m/s passes through the blades of a wind turbine. The turbine's electrical output is ${fmt(sig(ke * (p.eff / 100), 2))} W.`
          : s.kind === "car"
            ? `A motor uses ${fmt(p.E)} J of energy to launch a toy car of mass ${fmt(p.m)} kg along a level track. The car reaches a speed of ${p.v} m/s.`
            : `A crossbow string stores ${fmt(p.E)} J of elastic energy. When released, it fires a bolt of mass ${fmt(p.m)} kg at ${p.v} m/s.`;
      const useful = s.kind === "wind" ? sig(ke * (p.eff / 100), 2) : ke;
      const total = s.kind === "wind" ? ke : p.E;
      const keLabel = s.kind === "wind" ? "Kinetic energy of the air each second (J):" : "Kinetic energy (J):";
      return {
        stem,
        parts: [
          formulaPart("a", "(a)", "ke"),
          {
            id: "b",
            label: "(b)",
            stem: s.kind === "wind" ? "Calculate the efficiency of the wind turbine." : s.kind === "car" ? "Calculate the efficiency of the motor and launcher." : "Calculate the efficiency of the crossbow.",
            boxes: [{ id: "k", label: keLabel, answer: qty(ke, ["J"], { sf: 3 }) }, effBox("e", useful, total)],
            rule: { kind: "final", final: "e", marks: 3, method: [{ box: "k", marks: 1 }] },
            markScheme: [
              `M1 for \\(\\text{KE} = \\frac{1}{2} \\times ${fmt(p.m)} \\times ${p.v}^2 = ${fmt(sig(ke, 4))}\\) J (the kinetic energy box)`,
              `M1 for \\(\\frac{${fmt(sig(useful, 4))}}{${fmt(sig(total, 4))}}\\) (× 100)`,
              `A1 for ${fmt(sig(pct(useful, total), 2))}% (or ${fmt(sig(useful / total, 2))})`
            ],
            explanation: `\\(\\text{KE} = \\frac{1}{2}mv^2 = ${fmt(sig(ke, 4))}\\) J. ${s.kind === "wind" ? "This is the total input each second; the electrical output is the useful part." : "This is the useful output."} Efficiency \\(= \\frac{${fmt(sig(useful, 4))}}{${fmt(sig(total, 4))}} \\times 100 = ${fmt(sig(pct(useful, total), 3))}\\)%.`
          }
        ]
      };
    }
    const dev = POWER_DEVICES[p.d];
    const useful = (p.P * p.eff) / 100;
    if (difficulty === "easy") {
      return {
        stem: `${dev.what} is tested. ${dev.input} ${fmt(p.P)} W. Its useful output is ${fmt(useful)} W of ${dev.useful}.`,
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: "Calculate the efficiency.",
            boxes: [effBox("e", useful, p.P)],
            rule: { kind: "final", final: "e", marks: 2 },
            markScheme: [`M1 for \\(\\frac{${fmt(useful)}}{${fmt(p.P)}}\\) (× 100)`, `A1 for ${p.eff}% (or ${fmt(p.eff / 100)})`],
            explanation: `Efficiency \\(= \\frac{\\text{useful power output}}{\\text{total power input}} \\times 100 = \\frac{${fmt(useful)}}{${fmt(p.P)}} \\times 100 = ${p.eff}\\)%.`
          },
          {
            id: "b",
            label: "(b)",
            stem: "Calculate the power wasted.",
            boxes: [{ id: "w", label: "Wasted power (W):", answer: qty(p.P - useful, ["W"], { sf: 3 }) }],
            rule: { kind: "all", marks: 1 },
            markScheme: [`B1 for ${fmt(p.P)} − ${fmt(useful)} = ${fmt(sig(p.P - useful, 3))} W`],
            explanation: `Wasted = total − useful = ${fmt(p.P)} − ${fmt(useful)} = ${fmt(sig(p.P - useful, 4))} W.`
          }
        ]
      };
    }
    // medium: formula recall, then the useful output from the efficiency
    return {
      stem: `${dev.what} has an efficiency of ${p.eff}%. ${dev.input} ${fmt(p.P)} W.`,
      parts: [
        formulaPart("a", "(a)", "efficiency"),
        {
          id: "b",
          label: "(b)",
          stem: `Calculate its useful output: the ${dev.useful}.`,
          boxes: [
            {
              id: "u",
              label: "Useful power (W):",
              answer: qty(useful, ["W"], { sf: 3 }),
              commonErrors: [{ match: qty(p.P - useful, ["W"], { sf: 3, pot: false }), feedback: "That is the wasted power. The useful power is efficiency × input." }]
            }
          ],
          rule: { kind: "final", final: "u", marks: 2 },
          markScheme: [`M1 for \\(${fmt(p.eff / 100)} \\times ${fmt(p.P)}\\)`, `A1 for ${fmt(sig(useful, 3))} W`],
          explanation: `Useful output = efficiency × total input = ${fmt(p.eff / 100)} × ${fmt(p.P)} = ${fmt(sig(useful, 4))} W.`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// ET3 · Sankey diagrams (numbers and arrow widths; drawing needs M-9)
// ---------------------------------------------------------------------------

const SANKEY_DEVICES = [
  { what: "an electric drill", input: "electrical", useful: "kinetic (turning the drill bit)", wastes: ["thermal", "sound"] },
  { what: "a television", input: "electrical", useful: "light and sound", wastes: ["thermal", "infrared radiation"] },
  { what: "a petrol lawnmower", input: "chemical (petrol)", useful: "kinetic (turning the blade)", wastes: ["thermal", "sound"] },
  { what: "a food blender", input: "electrical", useful: "kinetic (turning the blades)", wastes: ["thermal", "sound"] },
  { what: "a desk lamp", input: "electrical", useful: "light", wastes: ["thermal", "infrared radiation"] },
  { what: "a hand-cranked torch", input: "kinetic (turning the handle)", useful: "light", wastes: ["thermal", "sound"] }
];

type ET3 = { d: number; total: number; useful: number; w2: number; scale: number };

export const et3: Pattern<ET3> = {
  pick(rng) {
    const scale = rng.pick([5, 10, 20, 25, 50]);
    const squares = rng.int(12, 40);
    const total = squares * scale;
    const useful = rng.int(2, squares - 4) * scale;
    const w2 = rng.int(1, Math.max(1, (total - useful) / scale - 2)) * scale;
    return { d: rng.int(0, SANKEY_DEVICES.length - 1), total, useful, w2, scale };
  },
  accept(p) {
    const w1 = p.total - p.useful - p.w2;
    return w1 > p.w2 && p.w2 > 0 && p.useful / p.total < 0.9;
  },
  build(p, difficulty): QuestionContent {
    const dev = SANKEY_DEVICES[p.d];
    const w1 = p.total - p.useful - p.w2;
    const [waste1, waste2] = dev.wastes;
    const widths = `On the grid, one small square represents ${p.scale} J.`;
    if (difficulty === "medium") {
      return {
        stem: `A student draws a Sankey diagram for ${dev.what}. Each second it is supplied with ${fmt(p.total)} J of ${dev.input} energy. It transfers ${fmt(p.useful)} J usefully as ${dev.useful} and ${fmt(p.w2)} J as ${waste2}. The rest is wasted as ${waste1} energy. ${widths}`,
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: `Calculate the energy wasted as ${waste1} energy each second.`,
            boxes: [{ id: "w", label: "Energy (J):", answer: qty(w1, ["J"]) }],
            rule: { kind: "all", marks: 1 },
            markScheme: [`B1 for ${fmt(p.total)} − ${fmt(p.useful)} − ${fmt(p.w2)} = ${fmt(w1)} J`],
            explanation: `Energy is conserved: the outputs add up to the input. ${fmt(p.total)} − ${fmt(p.useful)} − ${fmt(p.w2)} = ${fmt(w1)} J.`
          },
          {
            id: "b",
            label: "(b)",
            stem: "How many small squares wide should the input arrow and the useful arrow be?",
            boxes: [
              { id: "i", label: "Input arrow (squares):", answer: plain(p.total / p.scale) },
              { id: "u", label: "Useful arrow (squares):", answer: plain(p.useful / p.scale) }
            ],
            rule: { kind: "each", marks: { i: 1, u: 1 } },
            markScheme: [`B1 input ${fmt(p.total)} ÷ ${p.scale} = ${fmt(p.total / p.scale)} squares`, `B1 useful ${fmt(p.useful)} ÷ ${p.scale} = ${fmt(p.useful / p.scale)} squares`],
            explanation: `Each arrow's width is in proportion to its energy: divide by ${p.scale} J per square.`
          },
          {
            id: "c",
            label: "(c)",
            stem: "Calculate the efficiency of the device.",
            boxes: [effBox("e", p.useful, p.total)],
            rule: { kind: "final", final: "e", marks: 2 },
            markScheme: [`M1 for \\(\\frac{${fmt(p.useful)}}{${fmt(p.total)}}\\) (× 100)`, `A1 for ${fmt(sig(pct(p.useful, p.total), 2))}% (or ${fmt(sig(p.useful / p.total, 2))})`],
            explanation: `Efficiency \\(= \\frac{${fmt(p.useful)}}{${fmt(p.total)}} \\times 100 = ${fmt(sig(pct(p.useful, p.total), 3))}\\)%.`
          }
        ]
      };
    }
    // hard: from widths back to energies, with the efficiency given
    const eff = pct(p.useful, p.total);
    return {
      stem: `A Sankey diagram for ${dev.what} is drawn on a grid. ${widths} The arrow for the ${waste1} energy wasted each second is ${fmt(w1 / p.scale)} squares wide and the arrow for ${waste2} is ${fmt(p.w2 / p.scale)} squares wide. The efficiency of the device is ${fmt(sig(eff, 3))}%.`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: "Calculate the total energy wasted each second.",
          boxes: [{ id: "w", label: "Wasted energy (J):", answer: qty(w1 + p.w2, ["J"]) }],
          rule: { kind: "final", final: "w", marks: 2 },
          markScheme: [`M1 for (${fmt(w1 / p.scale)} + ${fmt(p.w2 / p.scale)}) × ${p.scale}`, `A1 for ${fmt(w1 + p.w2)} J`],
          explanation: `${fmt(w1 / p.scale)} + ${fmt(p.w2 / p.scale)} = ${fmt((w1 + p.w2) / p.scale)} squares; × ${p.scale} J = ${fmt(w1 + p.w2)} J.`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Calculate the total energy supplied to the device each second.",
          boxes: [
            {
              id: "t",
              label: "Total energy (J):",
              answer: qty(p.total, ["J"], { sf: 3 }),
              commonErrors: [{ match: qty(w1 + p.w2 + (w1 + p.w2) * (eff / 100), ["J"], { sf: 3, pot: false }), feedback: `The wasted part is ${fmt(sig(100 - eff, 3))}% of the total, not the useful part.` }]
            }
          ],
          rule: { kind: "final", final: "t", marks: 2 },
          markScheme: [`M1 for wasted = ${fmt(sig(100 - eff, 3))}% of the total, so total = \\(\\frac{${fmt(w1 + p.w2)}}{${fmt(sig(1 - eff / 100, 3))}}\\)`, `A1 for ${fmt(p.total)} J`],
          explanation: `Wasted is ${fmt(sig(100 - eff, 3))}% of the input, so input \\(= \\frac{${fmt(w1 + p.w2)}}{${fmt(sig(1 - eff / 100, 3))}} = ${fmt(p.total)}\\) J. (Useful = ${fmt(p.useful)} J.)`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// ET4 · Planning an energy investigation
// ---------------------------------------------------------------------------

const PLANS: Array<{ aim: string; iv: string; dv: string; points: Point[]; model: string }> = [
  {
    aim: "how the temperature of a rubber ball affects the height it bounces to",
    iv: "the temperature of the ball",
    dv: "the height of the bounce",
    points: [
      { id: "bath", text: "Heat (or cool) the ball in a water bath and measure its temperature with a thermometer", accept: [["water bath|water|beaker|fridge|freezer|heat*|warm*|cool*", "thermometer|temperature"]] },
      { id: "wait", text: "Leave the ball in the water long enough to reach the water's temperature", accept: [["leave|wait|minutes|long enough|same temperature as"]] },
      { id: "drop", text: "Drop it from the same height each time (measured with a metre rule)", accept: [["same height|fixed height|same drop|constant height"]] },
      { id: "measure", text: "Measure the bounce height with a metre rule, with the eye level with the top of the bounce (or film it)", accept: [["metre rule|meter rule|ruler|tape|measure", "bounce|height"]] },
      { id: "eye", text: "Read the height at eye level or from a video, to avoid parallax", accept: [["eye level|eye-level|parallax|video|film*|camera|slow motion"]] },
      { id: "repeat", text: "Repeat for each temperature and find a mean", accept: [["repeat*|mean|average|several times|three times"]] },
      { id: "control", text: "Keep the same ball and the same surface", accept: [["same ball|same surface|same floor|same type of ball"]] },
      { id: "range", text: "Use at least five different temperatures over a wide range", accept: [["five|5|range|different temperatures|several temperatures|at least"]] }
    ],
    model: "Heat the ball in a water bath and measure its temperature with a thermometer. Leave it for five minutes to reach the water's temperature. Drop it from the same height each time. Measure the bounce height with a metre rule. Read the height at eye level or from a video. Repeat for each temperature and find a mean. Keep the same ball and the same surface. Use at least five different temperatures over a wide range."
  },
  {
    aim: "how the height of a ramp affects the speed of a trolley at the bottom",
    iv: "the height of the ramp",
    dv: "the speed of the trolley at the bottom",
    points: [
      { id: "height", text: "Measure the height of the top of the ramp with a metre rule", accept: [["metre rule|meter rule|ruler|tape|measure", "height|ramp"]] },
      { id: "gate", text: "Use a light gate (or two) and a data logger to find the speed at the bottom", accept: [["light gate|lightgate|data logger|datalogger"]] },
      { id: "distance", text: "Or measure the time to travel a measured distance with a stopwatch: speed = distance ÷ time", accept: [["stopwatch|stop watch|timer", "distance|time"], ["distance|length", "divid*|÷|over|/", "time"]] },
      { id: "release", text: "Release the trolley from rest, without pushing it", accept: [["release|let go|from rest|no push|not push|without push*"]] },
      { id: "repeat", text: "Repeat for each height and find a mean", accept: [["repeat*|mean|average|several times|three times"]] },
      { id: "control", text: "Keep the same trolley (mass), ramp surface and starting point along the ramp", accept: [["same trolley|same mass|same ramp|same surface|same start*|same length"]] },
      { id: "range", text: "Use at least five different heights", accept: [["five|5|range|different heights|several heights|at least"]] }
    ],
    model: "Measure the height of the top of the ramp with a metre rule. Use a light gate and a data logger to find the speed at the bottom. Or measure the time to travel a measured distance with a stopwatch, and speed = distance divided by time. Release the trolley from rest. Repeat for each height and find a mean. Keep the same trolley, ramp surface and starting point. Use at least five different heights."
  },
  {
    aim: "how the stretch of a rubber band affects how far it fires a small paper pellet",
    iv: "the extension of the rubber band",
    dv: "the distance the pellet travels",
    points: [
      { id: "extension", text: "Measure the extension (pull-back distance) of the band with a ruler", accept: [["ruler|metre rule|meter rule|measure", "extension|stretch*|pull*|back"]] },
      { id: "distance", text: "Measure the distance travelled with a tape measure from the launch point", accept: [["tape|metre rule|meter rule|measure", "distance|travel*|land*|far"]] },
      { id: "angle", text: "Fire horizontally (same angle) from the same height", accept: [["same angle|horizontal*|same height|clamp*|level"]] },
      { id: "repeat", text: "Repeat for each extension and find a mean", accept: [["repeat*|mean|average|several times|three times"]] },
      { id: "control", text: "Keep the same band and the same pellet (mass)", accept: [["same band|same rubber band|same pellet|same mass|same paper"]] },
      { id: "range", text: "Use at least five different extensions", accept: [["five|5|range|different extensions|several extensions|at least"]] },
      { id: "safety", text: "Wear eye protection (safety goggles)", accept: [["goggles|glasses|eye protection|safety specs"]] }
    ],
    model: "Measure the extension of the band with a ruler. Measure the distance travelled with a tape measure from the launch point. Fire horizontally from the same height. Repeat for each extension and find a mean. Keep the same band and the same pellet. Use at least five different extensions. Wear safety goggles."
  }
];

const slug = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

type ET4 = { i: number };

export const et4: Pattern<ET4> = {
  pick(rng) {
    return { i: rng.int(0, PLANS.length - 1) };
  },
  build(p, difficulty): QuestionContent {
    const pl = PLANS[p.i];
    const others = PLANS.filter((_, k) => k !== p.i);
    const vars: QuestionPart = {
      id: "a",
      label: "(a)",
      stem: "Which is the independent variable?",
      boxes: [
        {
          id: "c",
          label: "Answer:",
          answer: choice(slug(pl.iv), [
            { id: slug(pl.iv), text: pl.iv },
            { id: slug(pl.dv), text: pl.dv, feedback: "That is measured: the dependent variable. The independent variable is the one the student changes." },
            { id: slug(others[0].iv), text: others[0].iv, feedback: "That isn't part of this investigation." },
            { id: slug(others[1].dv), text: others[1].dv, feedback: "That isn't part of this investigation." }
          ])
        }
      ],
      rule: { kind: "all", marks: 1 },
      markScheme: [`B1 for ${pl.iv}`],
      explanation: `The independent variable is the one the student changes: ${pl.iv}. The dependent variable is the one measured: ${pl.dv}.`
    };
    const marks = difficulty === "hard" ? 6 : 3;
    return {
      stem: `A student plans to investigate ${pl.aim}.`,
      parts: [
        vars,
        {
          id: "b",
          label: "(b)",
          stem:
            difficulty === "hard"
              ? "Describe a method the student could use. Include the apparatus, the measurements, and how to make the results reliable."
              : "Describe how the student should take the measurements and make the results reliable.",
          boxes: [{ id: "x", label: "Answer:", answer: written(pl.points, pl.model) }],
          rule: { kind: "points", box: "x", marks },
          markScheme: [`Any ${marks === 6 ? "six" : "three"} from:`, ...pl.points.map((pt) => `B1 ${pt.text}`)],
          explanation: pl.model
        }
      ]
    };
  }
};
