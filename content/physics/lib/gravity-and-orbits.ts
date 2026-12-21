// Gravity and orbits (pattern catalogue: content/physics/analysis/patterns/gravity-and-orbits.md).
// Both papers (spec 8A, 8B). The orbital speed formula is given, as on the paper.
// Not asked: drawing orbits (GO2, M-9); the force's direction and where a comet moves
// fastest are asked as choices instead.
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import type { MatchSpec } from "@/features/marking/types";
import { choice, fmt, formulaPart, plain, qty, sig, unitBox, written, G_ALTS, type Pattern, type Point } from "./common";

/** a × 10^n in standard form, as LaTeX content */
function std(x: number, sf = 3): string {
  const n = Math.floor(Math.log10(Math.abs(x)) + 1e-9);
  return `${fmt(sig(x / 10 ** n, sf))} \\times 10^{${n}}`;
}

const slug = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// ---------------------------------------------------------------------------
// GO1 · The Solar System and gravity
// ---------------------------------------------------------------------------

const ORBITS = [
  { thing: "the Moon", orbits: "the Earth (a planet)" },
  { thing: "a planet such as Mars", orbits: "the Sun (a star)" },
  { thing: "a comet", orbits: "the Sun (a star)" },
  { thing: "an artificial satellite", orbits: "the Earth (a planet)" },
  { thing: "the Sun", orbits: "the centre of the Milky Way galaxy" }
];

const BODIES = [
  { name: "the Moon", g: 1.6 },
  { name: "Mars", g: 3.7 },
  { name: "Io", g: 1.8 },
  { name: "Venus", g: 8.9 },
  { name: "Mercury", g: 3.7 },
  { name: "Titan", g: 1.4 }
];

const WHY_G: Point[] = [
  { id: "mass", text: "The bodies have different masses (more mass gives a stronger gravitational field)", accept: [["mass*|massive|heavier"]] },
  { id: "radius", text: "and different radii (sizes): g is weaker further from the centre", accept: [["radius|radii|size|sizes|diameter|is smaller|is bigger|is larger|distance from the centre"]] }
];

type GO1 = { b: number; m: number; drop: number };

export const go1: Pattern<GO1> = {
  pick(rng) {
    return { b: rng.int(0, BODIES.length - 1), m: rng.int(50, 95) * 2, drop: rng.int(0, ORBITS.length - 1) };
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const set = ORBITS.filter((_, i) => i !== p.drop);
      const rights = [...new Set(set.map((o) => o.orbits))];
      const match: MatchSpec = {
        type: "match",
        left: set.map((o) => ({ id: slug(o.thing), text: o.thing })),
        right: rights.map((r) => ({ id: slug(r), text: r })),
        answer: Object.fromEntries(set.map((o) => [slug(o.thing), slug(o.orbits)]))
      };
      return {
        stem: "Objects in space orbit other objects.",
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: "Draw one line from each object to what it orbits. A box may be used more than once.",
            boxes: [{ id: "m", label: "Match:", answer: match }],
            rule: { kind: "regions", box: "m", marks: 3, partial: [{ minCorrect: 2, marks: 2 }, { minCorrect: 1, marks: 1 }] },
            markScheme: ["3 marks for all four", "2 marks for two or three", "1 mark for one", ...set.map((o) => `${o.thing}: ${o.orbits}`)],
            explanation: "Moons and artificial satellites orbit planets; planets and comets orbit the Sun; the Sun orbits the centre of the Milky Way."
          },
          {
            id: "b",
            label: "(b)",
            stem: "Which force keeps these objects in orbit?",
            boxes: [
              {
                id: "c",
                label: "Force:",
                answer: choice("gravity", [
                  { id: "gravity", text: "gravitational force" },
                  { id: "magnetism", text: "magnetic force", feedback: "Orbits are held by gravity, not magnetism." },
                  { id: "friction", text: "friction", feedback: "There is no friction in space to hold an orbit." },
                  { id: "electrostatic", text: "electrostatic force", feedback: "Planets and moons are uncharged overall: gravity holds them." }
                ])
              }
            ],
            rule: { kind: "all", marks: 1 },
            markScheme: ["B1 gravitational force (gravity)"],
            explanation: "Gravity pulls each object towards the one it orbits, so its path keeps curving."
          },
          {
            id: "c",
            label: "(c)",
            stem: "Give the unit of gravitational field strength.",
            boxes: [{ id: "u", label: "Unit:", answer: unitBox(["N/kg", "m/s²"], false) }],
            rule: { kind: "all", marks: 1 },
            markScheme: ["B1 N/kg (or m/s²)"],
            explanation: "g is the force on each kilogram: newtons per kilogram, N/kg."
          }
        ]
      };
    }
    const body = BODIES[p.b];
    const W = p.m * body.g;
    return {
      stem: `An astronaut in a spacesuit has a total mass of ${p.m} kg. At the surface of ${body.name}, g is ${fmt(body.g)} N/kg, compared with 10 N/kg at the Earth's surface.`,
      parts: [
        formulaPart("a", "(a)", "weight"),
        {
          id: "b",
          label: "(b)",
          stem: `Calculate their weight on ${body.name}.`,
          boxes: [{ id: "w", label: "Weight:", answer: qty(W, ["N"], { sf: 3 }), commonErrors: [{ match: qty(p.m * 10, ["N"], { sf: 3, pot: false }), feedback: `Use g on ${body.name}, not on Earth.` }] }],
          rule: { kind: "final", final: "w", marks: 2 },
          markScheme: [`M1 for ${p.m} × ${fmt(body.g)}`, `A1 for ${fmt(sig(W, 3))} N`],
          explanation: `\\(W = mg = ${p.m} \\times ${fmt(body.g)} = ${fmt(W)}\\) N. The mass is the same everywhere; the weight changes with g.`
        },
        {
          id: "c",
          label: "(c)",
          stem: `Suggest two reasons why g at the surface of ${body.name} differs from g at the Earth's surface.`,
          boxes: [{ id: "x", label: "Answer:", answer: written(WHY_G, "The bodies have different masses. They have different radii, so the surface is a different distance from the centre.") }],
          rule: { kind: "points", box: "x", marks: 2 },
          markScheme: WHY_G.map((pt) => `B1 ${pt.text}`),
          explanation: "Surface g depends on the body's mass and on its radius: more mass gives a stronger field; a larger radius puts the surface further from the centre."
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// GO2 · Orbits and forces (directions as choices; drawing needs M-9)
// ---------------------------------------------------------------------------

type GO2 = { v: number };

export const go2: Pattern<GO2> = {
  pick(rng) {
    return { v: rng.int(0, 11) };
  },
  build(p): QuestionContent {
    const sat = ["the Moon", "a weather satellite", "the International Space Station", "a GPS satellite"][p.v % 4];
    const centre = "the Earth";
    const comet = ["Halley's Comet", "a long-period comet", "a comet"][p.v % 3];
    const fast: Point[] = [
      { id: "gravity", text: "Near the Sun the gravitational force on the comet is stronger", accept: [["gravit*|pull|force", "strong*|bigger|greater|larger|more"]] },
      { id: "energy", text: "It loses gravitational potential energy as it falls towards the Sun, gaining kinetic energy", accept: [["potential|gpe", "kinetic|ke|speed*|faster"], ["kinetic|ke", "gain*|increas*|more"]] }
    ];
    return {
      stem: `${sat[0].toUpperCase()}${sat.slice(1)} moves in a circular orbit around ${centre}. ${comet[0].toUpperCase()}${comet.slice(1)} moves in a very elliptical orbit around the Sun.`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: `In which direction is the resultant force on ${sat}?`,
          boxes: [
            {
              id: "c",
              label: "Direction:",
              answer: choice("towards-the-centre", [
                { id: "towards-the-centre", text: `towards the centre of ${centre}` },
                { id: "along-the-orbit", text: "along the orbit, in the direction it moves", feedback: "The force is at right angles to the motion: it pulls towards the centre." },
                { id: "outwards", text: `away from ${centre}`, feedback: "Gravity pulls towards the body being orbited." },
                { id: "no-force", text: "there is no resultant force", feedback: "The direction of motion keeps changing, so there must be a resultant force." }
              ])
            }
          ],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 towards the centre of ${centre}`],
          explanation: "Gravity pulls the satellite towards the centre of the planet, so its velocity keeps changing direction while its speed stays the same."
        },
        {
          id: "b",
          label: "(b)",
          stem: `Where in its orbit does ${comet} move fastest?`,
          boxes: [
            {
              id: "f",
              label: "Where:",
              answer: choice("closest", [
                { id: "closest", text: "when it is closest to the Sun" },
                { id: "furthest", text: "when it is furthest from the Sun", feedback: "Far from the Sun it has slowed down most." },
                { id: "same", text: "its speed is the same all the way round", feedback: "Only circular orbits have a constant speed." }
              ])
            }
          ],
          rule: { kind: "all", marks: 1 },
          markScheme: ["B1 closest to the Sun"],
          explanation: "A comet speeds up as it falls towards the Sun and slows as it moves away."
        },
        {
          id: "c",
          label: "(c)",
          stem: "Explain why.",
          boxes: [{ id: "x", label: "Answer:", answer: written(fast, "Near the Sun the gravitational force on the comet is stronger. It loses gravitational potential energy as it falls towards the Sun, gaining kinetic energy.") }],
          rule: { kind: "points", box: "x", marks: 2 },
          markScheme: fast.map((pt) => `B1 ${pt.text}`),
          explanation: "Gravity is stronger near the Sun, and the comet's gravitational potential store is converted to kinetic as it falls inwards."
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// GO3 · Orbital speed v = 2πr/T (formula given)
// ---------------------------------------------------------------------------

const GM_EARTH = 3.986e14;
const NAMED = [
  { name: "The Moon", around: "the Earth", rKm: 384000, T: 27.3, Tunit: "days", Ts: 27.3 * 86400 },
  { name: "The Earth", around: "the Sun", rKm: 1.5e8, T: 365, Tunit: "days", Ts: 365 * 86400 },
  { name: "Mars", around: "the Sun", rKm: 2.28e8, T: 687, Tunit: "days", Ts: 687 * 86400 },
  { name: "Io, a moon of Jupiter,", around: "Jupiter", rKm: 422000, T: 42.5, Tunit: "hours", Ts: 42.5 * 3600 },
  { name: "Jupiter", around: "the Sun", rKm: 7.78e8, T: 11.9, Tunit: "years", Ts: 11.9 * 365 * 86400 },
  { name: "Venus", around: "the Sun", rKm: 1.08e8, T: 225, Tunit: "days", Ts: 225 * 86400 },
  { name: "Mercury", around: "the Sun", rKm: 5.8e7, T: 88, Tunit: "days", Ts: 88 * 86400 },
  { name: "Saturn", around: "the Sun", rKm: 1.43e9, T: 29.5, Tunit: "years", Ts: 29.5 * 365 * 86400 },
  { name: "Titan, a moon of Saturn,", around: "Saturn", rKm: 1.22e6, T: 16, Tunit: "days", Ts: 16 * 86400 },
  { name: "Europa, a moon of Jupiter,", around: "Jupiter", rKm: 671000, T: 85, Tunit: "hours", Ts: 85 * 3600 },
  { name: "Phobos, a moon of Mars,", around: "Mars", rKm: 9380, T: 7.7, Tunit: "hours", Ts: 7.7 * 3600 },
  { name: "A geostationary satellite", around: "the Earth", rKm: 42200, T: 24, Tunit: "hours", Ts: 24 * 3600 }
];

const ORBITAL = "\\(\\text{orbital speed} = \\frac{2 \\times \\pi \\times \\text{orbital radius}}{\\text{time period}}\\)";

type GO3 = { n: number; rKm: number; ms: boolean; lap: boolean };

export const go3: Pattern<GO3> = {
  pick(rng) {
    return { n: rng.int(0, NAMED.length - 1), rKm: rng.int(68, 450) * 100, ms: rng.bool(), lap: rng.bool() };
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const o = NAMED[p.n];
      const v = (2 * Math.PI * o.rKm) / o.Ts;
      const rStr = o.rKm >= 1e6 ? `\\(${fmt(o.rKm / 10 ** Math.floor(Math.log10(o.rKm)))} \\times 10^{${Math.floor(Math.log10(o.rKm))}}\\) km` : `${fmt(o.rKm)} km`;
      const conv = o.Tunit === "days" ? `${o.T} × 24 × 3600` : o.Tunit === "hours" ? `${o.T} × 3600` : `${o.T} × 365 × 24 × 3600`;
      return {
        stem: `${o.name} orbits ${o.around} at an average radius of ${rStr}. One orbit takes ${o.T} ${o.Tunit}. ${ORBITAL}`,
        parts: [
          {
            id: "a",
            label: p.lap ? "(a)" : "",
            stem: `Calculate the orbital speed in ${p.ms ? "m/s" : "km/s"}.`,
            boxes: [
              { id: "t", label: "Time period (s):", answer: qty(o.Ts, ["s"], { sf: 3 }) },
              { id: "v", label: "Orbital speed:", answer: { ...qty(p.ms ? v * 1000 : v, [p.ms ? "m/s" : "km/s"], { sf: 3 }), unit: { accept: p.ms ? ["m/s", "km/s"] : ["km/s", "m/s"] } }, commonErrors: [{ match: qty(((p.ms ? 1000 : 1) * Math.PI * o.rKm) / o.Ts, [p.ms ? "m/s" : "km/s"], { sf: 3, pot: false }), feedback: "Use 2πr: r is the radius, not the diameter." }] }
            ],
            rule: { kind: "final", final: "v", marks: 3, method: [{ box: "t", marks: 1 }] },
            markScheme: [`B1 for T = ${conv} = ${fmt(sig(o.Ts, 3))} s (the time box)`, `M1 for \\(\\frac{2 \\pi \\times ${fmt(o.rKm)}}{${fmt(sig(o.Ts, 4))}}\\)`, `A1 for ${p.ms ? `${fmt(sig(v * 1000, 3))} m/s` : `${fmt(sig(v, 3))} km/s`}`],
            explanation: `T = ${conv} = ${fmt(sig(o.Ts, 4))} s. \\(v = \\frac{2\\pi r}{T} = \\frac{2\\pi \\times ${fmt(o.rKm)}}{${fmt(sig(o.Ts, 4))}} = ${fmt(sig(v, 3))}\\) km/s.`
          },
          ...(p.lap
            ? [
                {
                  id: "b",
                  label: "(b)",
                  stem: "How far does it travel in one complete orbit? Give your answer in km.",
                  boxes: [{ id: "d", label: "Distance:", answer: qty(2 * Math.PI * o.rKm, ["km"], { sf: 3 }), commonErrors: [{ match: qty(Math.PI * o.rKm, ["km"], { sf: 3, pot: false }), feedback: "The circumference is 2πr." }] }],
                  rule: { kind: "final" as const, final: "d", marks: 1 },
                  markScheme: [`B1 \\(2\\pi \\times ${fmt(o.rKm)} = ${fmt(sig(2 * Math.PI * o.rKm, 3))}\\) km`],
                  explanation: `One orbit is a circle of circumference \\(2\\pi r = ${fmt(sig(2 * Math.PI * o.rKm, 3))}\\) km.`
                }
              ]
            : [])
        ]
      };
    }
    // a satellite around the Earth (radius from the centre), period from Kepler, rounded to minutes
    const r = p.rKm * 1000;
    const Tmin = Math.round((2 * Math.PI * Math.sqrt(r ** 3 / GM_EARTH)) / 60);
    const Ts = Tmin * 60;
    const v = (2 * Math.PI * p.rKm) / Ts;
    if (difficulty === "medium") {
      return {
        stem: `A satellite orbits the Earth at a radius of ${fmt(p.rKm)} km from the Earth's centre. It takes ${Tmin} minutes to complete one orbit. ${ORBITAL}`,
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: "Calculate the orbital speed of the satellite in m/s.",
            boxes: [{ id: "t", label: "Time period (s):", answer: qty(Ts, ["s"], { sf: 3 }) }, { id: "v", label: "Orbital speed:", answer: { ...qty(v * 1000, ["m/s"], { sf: 3 }), unit: { accept: ["m/s", "km/s"] } }, commonErrors: [{ match: qty((2 * Math.PI * r) / Tmin, ["m/s"], { sf: 3, pot: false }), feedback: "Convert the time period to seconds: × 60." }] }],
            rule: { kind: "final", final: "v", marks: 3, method: [{ box: "t", marks: 1 }] },
            markScheme: [`M1 for ${Tmin} × 60 = ${Ts} s (the time box)`, `M1 for \\(\\frac{2\\pi \\times ${fmt(r)}}{${Ts}}\\)`, `A1 for ${fmt(sig(v * 1000, 3))} m/s`],
            explanation: `\\(v = \\frac{2\\pi r}{T} = \\frac{2\\pi \\times ${fmt(r)}}{${Ts}} = ${fmt(sig(v * 1000, 3))}\\) m/s.`
          },
          {
            id: "b",
            label: "(b)",
            stem: "How many complete orbits does it make in one day?",
            boxes: [{ id: "n", label: "Orbits:", answer: plain(Math.floor(1440 / Tmin)) }],
            rule: { kind: "all", marks: 1 },
            markScheme: [`B1 1440 ÷ ${Tmin} = ${fmt(sig(1440 / Tmin, 3))}, so ${Math.floor(1440 / Tmin)} complete`],
            explanation: `One day is 1440 minutes; 1440 ÷ ${Tmin} = ${fmt(sig(1440 / Tmin, 3))}.`
          }
        ]
      };
    }
    // hard: period from speed and radius
    const vKm = sig(v, 3);
    const Tcalc = (2 * Math.PI * p.rKm) / vKm;
    return {
      stem: `A satellite orbits the Earth at a radius of ${fmt(p.rKm)} km from the Earth's centre, with an orbital speed of ${fmt(vKm)} km/s. ${ORBITAL}`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: "Calculate the time period of the orbit. Give your answer in minutes.",
          boxes: [{ id: "s", label: "Time period in seconds:", answer: qty(Tcalc, ["s"], { sf: 3 }) }, { id: "t", label: "Time period in minutes:", answer: { ...qty(Tcalc / 60, ["min"], { sf: 3 }), unit: { accept: ["min", "s", "h"] } }, commonErrors: [{ match: qty(Tcalc, ["min"], { sf: 3, pot: false }), feedback: "That is in seconds: divide by 60 for minutes." }] }],
          rule: { kind: "final", final: "t", marks: 3, method: [{ box: "s", marks: 2 }] },
          markScheme: [`M1 for \\(T = \\frac{2\\pi r}{v}\\)`, `M1 for \\(\\frac{2\\pi \\times ${fmt(p.rKm)}}{${fmt(vKm)}} = ${fmt(sig(Tcalc, 4))}\\) s (the seconds box)`, `A1 for ${fmt(sig(Tcalc / 60, 3))} minutes`],
          explanation: `\\(T = \\frac{2\\pi r}{v} = \\frac{2\\pi \\times ${fmt(p.rKm)}}{${fmt(vKm)}} = ${fmt(sig(Tcalc, 4))}\\) s = ${fmt(sig(Tcalc / 60, 3))} minutes.`
        },
        {
          id: "b",
          label: "(b)",
          stem: "A second satellite orbits at a larger radius. State how its orbital speed and time period compare with the first satellite's.",
          boxes: [
            {
              id: "x",
              label: "Answer:",
              answer: written(
                [
                  { id: "slower", text: "Its orbital speed is lower (weaker gravity further out)", accept: [["speed|velocity|moves|travels|orbits", "slower|lower|smaller|decreas*"], ["slower"]], reject: [["faster|quicker|higher speed|greater speed"]] },
                  { id: "longer", text: "Its time period is longer", accept: [["period|time|takes|orbit", "longer|more|greater|bigger|larger|increas*"]], reject: [["shorter|less time"]] }
                ],
                "Its orbital speed is lower. Its time period is longer."
              )
            }
          ],
          rule: { kind: "points", box: "x", marks: 2 },
          markScheme: ["B1 lower orbital speed", "B1 longer time period"],
          explanation: "Further out, gravity is weaker, so the satellite moves more slowly, and it has further to go: its period is longer."
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// GO4 · Evaluating gravity relationships (data given as numbers)
// ---------------------------------------------------------------------------

type GO4 = { k: number[]; extra: number };

export const go4: Pattern<GO4> = {
  pick(rng) {
    return { k: rng.shuffle([1, 1.5, 2, 2.5, 3, 4]).slice(0, 3).sort((a, b) => a - b), extra: rng.pick([5, 6, 8, 10]) };
  },
  build(p): QuestionContent {
    const R = 6400;
    const rows = p.k.map((k) => ({ r: k * R, g: sig(9.8 / (k * k), 2) }));
    const prod = (row: { r: number; g: number }) => row.g * row.r * row.r;
    const gNew = (9.8 * R * R) / (p.extra * R) ** 2;
    const table = rows.map((r) => `${fmt(r.r)} km: ${fmt(r.g)} N/kg`).join("; ");
    const claim: Point[] = [
      { id: "constant", text: "g × r² is (about) the same for every row", accept: [["same|constant|equal|similar|roughly|about|approximately"]] },
      { id: "supports", text: "so the data support the idea that g is inversely proportional to r²", accept: [["support*|agree*|correct|true|right|confirm*|inversely"]], reject: [["not support*|doesnt support|does not support|incorrect|wrong|disagree*"]] }
    ];
    return {
      stem: `A student looks up the gravitational field strength g at different distances r from the centre of the Earth: ${table}. The student thinks g × r² is constant.`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: `Calculate g × r² for the first and the last distances, in N km²/kg.`,
          boxes: [
            { id: "p1", label: `At ${fmt(rows[0].r)} km:`, answer: plain(prod(rows[0]), 2) },
            { id: "p2", label: `At ${fmt(rows[2].r)} km:`, answer: plain(prod(rows[2]), 2) }
          ],
          rule: { kind: "each", marks: { p1: 1, p2: 1 } },
          markScheme: [`B1 \\(${fmt(rows[0].g)} \\times ${fmt(rows[0].r)}^2 = ${fmt(sig(prod(rows[0]), 3))}\\)`, `B1 \\(${fmt(rows[2].g)} \\times ${fmt(rows[2].r)}^2 = ${fmt(sig(prod(rows[2]), 3))}\\)`],
          explanation: "Both products come out at about \\(4 \\times 10^{8}\\) N km²/kg."
        },
        {
          id: "b",
          label: "(b)",
          stem: "Does this support the student's idea? Explain your answer.",
          boxes: [{ id: "x", label: "Answer:", answer: written(claim, "g × r² is about the same for every row. So the data support the idea that g is inversely proportional to r².") }],
          rule: { kind: "points", box: "x", marks: 2 },
          markScheme: claim.map((pt) => `B1 ${pt.text}`),
          explanation: "The products agree to 2 significant figures, so g falls as 1/r²: doubling the distance quarters g."
        },
        {
          id: "c",
          label: "(c)",
          stem: `Use the idea to predict g at ${fmt(p.extra * R)} km from the centre of the Earth.`,
          boxes: [{ id: "g", label: "g:", answer: qty(gNew, ["N/kg"], { sf: 2, alternatives: G_ALTS((gg) => (gg * R * R) / (p.extra * R) ** 2) }), commonErrors: [{ match: qty(9.8 / p.extra, ["N/kg"], { sf: 2, pot: false }), feedback: "g falls with the square of the distance: divide by the distance ratio squared." }] }],
          rule: { kind: "final", final: "g", marks: 2 },
          markScheme: [`M1 for \\(\\frac{${fmt(sig(prod(rows[0]), 3))}}{${fmt(p.extra * R)}^2}\\) or \\(\\frac{9.8}{${p.extra}^2}\\)`, `A1 for ${fmt(sig(gNew, 2))} N/kg`],
          explanation: `${p.extra} times the Earth's radius, so g is \\(\\frac{1}{${p.extra * p.extra}}\\) of 9.8 N/kg: ${fmt(sig(gNew, 2))} N/kg.`
        }
      ]
    };
  }
};
