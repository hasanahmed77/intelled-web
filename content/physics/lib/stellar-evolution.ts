// Stars and the HR diagram (pattern catalogue:
// content/physics/analysis/patterns/stellar-evolution.md). SE1–SE2 both papers (spec 8C);
// SE3–SE4 are Physics-only content (spec 8D), so Paper 2 only.
// Not asked: marking a point or circling a region on an HR diagram (M-9, C-6); the
// diagram's regions are named in words and matched instead.
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import type { GapsSpec, MatchSpec, OrderSpec, TickTableSpec } from "@/features/marking/types";
import { choice, written, type Pattern, type Point } from "./common";

const slug = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// ---------------------------------------------------------------------------
// SE1 · Colour and temperature
// ---------------------------------------------------------------------------

const COLOURS = [
  { colour: "red", t: 3000 },
  { colour: "orange", t: 4500 },
  { colour: "yellow", t: 5800 },
  { colour: "white", t: 9000 },
  { colour: "blue", t: 20000 }
];
const STAR_NAMES = ["Betelgeuse", "Rigel", "Sirius", "Arcturus", "Antares", "Vega", "Aldebaran", "Spica", "Procyon", "Capella"];

type SE1 = { picks: number[]; names: number[]; hot: boolean };

export const se1: Pattern<SE1> = {
  pick(rng) {
    return { picks: rng.shuffle([0, 1, 2, 3, 4]).slice(0, 3), names: rng.shuffle(STAR_NAMES.map((_, i) => i)).slice(0, 3), hot: rng.bool() };
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "hard") {
      const four = COLOURS.filter((_, i) => i !== p.picks[0]);
      const temps = four.map((c, i) => Math.round((c.t * (1 + ((p.names[0] + i) % 3) * 0.05)) / 100) * 100);
      const match: MatchSpec = {
        type: "match",
        left: four.map((c) => ({ id: c.colour, text: `a ${c.colour} star` })),
        right: four.map((c, i) => ({ id: `t-${temps[i]}`, text: `${temps[i].toLocaleString("en-GB").replace(/,/g, " ")} K` })),
        answer: Object.fromEntries(four.map((c, i) => [c.colour, `t-${temps[i]}`]))
      };
      const brighter: Point[] = [
        { id: "hotter", text: "The blue star is hotter", accept: [["blue", "hot*|higher temperature"], ["hotter|higher temperature"]] },
        { id: "more", text: "so each square metre of its surface gives out more energy (light) each second", accept: [["more|greater|higher", "energy|light|radiation|power|emits|gives out"]] }
      ];
      const [n1, n2] = p.names.slice(0, 2).map((i) => STAR_NAMES[i]);
      return {
        stem: "The colour of a star depends on its surface temperature.",
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: "Draw one line from each star to its likely surface temperature.",
            boxes: [{ id: "m", label: "Match:", answer: match }],
            rule: { kind: "regions", box: "m", marks: 3, partial: [{ minCorrect: 2, marks: 2 }, { minCorrect: 1, marks: 1 }] },
            markScheme: ["3 marks for all four", "2 marks for two or three", "1 mark for one", ...four.map((c, i) => `${c.colour}: ${temps[i]} K`)],
            explanation: "The hotter the star, the bluer it is: red is coolest, then orange, yellow, white, blue."
          },
          {
            id: "b",
            label: "(b)",
            stem: `${n1} is blue and ${n2} is red. They are the same size. Explain why ${n1} gives out more light.`,
            boxes: [{ id: "x", label: "Answer:", answer: written(brighter, "The blue star is hotter, so each square metre of its surface gives out more energy each second.") }],
            rule: { kind: "points", box: "x", marks: 2 },
            markScheme: brighter.map((pt) => `B1 ${pt.text}`),
            explanation: "A hotter surface emits more energy per square metre, and its peak shifts towards blue. Same size, so the blue star is more luminous."
          }
        ]
      };
    }
    const stars = p.picks.map((c, k) => ({ name: `Star ${"ABC"[k]}`, ...COLOURS[c] }));
    const target = stars.reduce((best, s) => ((p.hot ? s.t > best.t : s.t < best.t) ? s : best));
    const parts: QuestionPart[] = [
      {
        id: "a",
        label: "(a)",
        stem: `Which star has the ${p.hot ? "highest" : "lowest"} surface temperature?`,
        boxes: [{ id: "c", label: "Star:", answer: choice(slug(target.name), stars.map((s) => ({ id: slug(s.name), text: s.name })), true) }],
        rule: { kind: "all", marks: 1 },
        markScheme: [`B1 ${target.name} (${target.colour})`],
        explanation: "Star colour shows surface temperature: red stars are coolest, then orange, yellow, white, and blue stars are hottest."
      },
      {
        id: "b",
        label: "(b)",
        stem: "Give a reason for your answer.",
        boxes: [
          {
            id: "x",
            label: "Answer:",
            answer: written(
              [{ id: "colour", text: p.hot ? `${target.colour[0].toUpperCase()}${target.colour.slice(1)} stars are the hottest of these colours (blue hottest, red coolest)` : `${target.colour[0].toUpperCase()}${target.colour.slice(1)} stars are the coolest of these colours (red coolest, blue hottest)`, accept: [[target.colour, p.hot ? "hot*|high*|temperature" : "cool*|cold*|low*|temperature"], [p.hot ? "blue*|white" : "red*|orange", p.hot ? "hot*" : "cool*|cold*"]] }],
              p.hot ? `${target.colour[0].toUpperCase()}${target.colour.slice(1)} stars are the hottest of these colours.` : `${target.colour[0].toUpperCase()}${target.colour.slice(1)} stars are the coolest of these colours.`
            )
          }
        ],
        rule: { kind: "points", box: "x", marks: 1 },
        markScheme: [`B1 ${target.colour} is the ${p.hot ? "hottest" : "coolest"} colour of the three`],
        explanation: "The hotter a star's surface, the more its light shifts from red towards blue."
      }
    ];
    if (difficulty === "medium") {
      const order: OrderSpec = {
        type: "order",
        items: stars.map((s) => ({ id: slug(s.name), text: `${s.name} (${s.colour})` })),
        answer: stars.slice().sort((a, b) => a.t - b.t).map((s) => slug(s.name))
      };
      parts.push({
        id: "c",
        label: "(c)",
        stem: "Put the stars in order of surface temperature (1 = coolest).",
        boxes: [{ id: "o", label: "Order:", answer: order }],
        rule: { kind: "regions", box: "o", marks: 1, partial: [] },
        markScheme: [`B1 ${stars.slice().sort((a, b) => a.t - b.t).map((s) => s.name).join(", ")}`],
        explanation: "Coolest to hottest: red, orange, yellow, white, blue."
      });
    }
    return { stem: `Three stars are observed. ${stars.map((s) => `${s.name} is ${s.colour}.`).join(" ")}`, parts };
  }
};

// ---------------------------------------------------------------------------
// SE2 · Evolution of stars
// ---------------------------------------------------------------------------

const SMALL = ["nebula", "protostar", "main sequence star", "red giant", "white dwarf"];
const LARGE = ["nebula", "protostar", "main sequence star", "red supergiant", "supernova", "neutron star or black hole"];
const ALL_STAGES = ["nebula", "protostar", "main sequence star", "red giant", "white dwarf", "red supergiant", "supernova", "neutron star", "black hole"];

const DISCUSS: Point[] = [
  { id: "nebula", text: "Both form from a nebula (cloud of gas and dust) pulled together by gravity, becoming a protostar", accept: [["nebula|cloud of gas|gas and dust|dust and gas|protostar"]] },
  { id: "fusion", text: "Both become main sequence stars, where hydrogen fuses into helium (stable: gravity balanced by outward pressure)", accept: [["main sequence|fusion|fuse*|hydrogen"]] },
  { id: "mass", text: "What happens next depends on the star's mass", accept: [["mass|massive|heavier|bigger|size|larger"]] },
  { id: "giant", text: "The Sun-like star becomes a red giant, then a white dwarf", accept: [["red giant"], ["white dwarf"]] },
  { id: "supergiant", text: "The massive star becomes a red supergiant", accept: [["supergiant|super giant|super-giant"]] },
  { id: "supernova", text: "The massive star explodes as a supernova", accept: [["supernova|explod*"]] },
  { id: "remnant", text: "leaving a neutron star or (if very massive) a black hole", accept: [["neutron star|black hole"]] }
];

type SE2 = { big: boolean; rows: number[]; gapSet: number; m: number; names: number[] };

export const se2: Pattern<SE2> = {
  pick(rng) {
    return { big: rng.bool(), rows: rng.shuffle([3, 4, 5, 6, 7, 8]).slice(0, 4).sort((a, b) => a - b), gapSet: rng.int(0, 3), m: rng.pick([10, 12, 15, 20, 25, 30, 40]), names: rng.shuffle([0, 1, 2, 3, 4, 5, 6, 7]).slice(0, 2) };
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const stages = p.big ? LARGE : SMALL;
      const order: OrderSpec = { type: "order", items: stages.map((s) => ({ id: slug(s), text: s })), answer: stages.map(slug) };
      const tick: TickTableSpec = {
        type: "tick-table",
        mode: "one",
        columns: [
          { id: "yes", text: "the Sun will go through it" },
          { id: "no", text: "the Sun will not" }
        ],
        rows: p.rows.map((i) => ({ id: slug(ALL_STAGES[i]), text: ALL_STAGES[i], ticks: [SMALL.includes(ALL_STAGES[i]) ? "yes" : "no"] }))
      };
      return {
        stem: "Stars change over their lifetimes.",
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: `Put the stages in the life of ${p.big ? "a star much more massive than the Sun" : "a star like the Sun"} in order.`,
            boxes: [{ id: "o", label: "Order:", answer: order }],
            rule: { kind: "regions", box: "o", marks: 2, partial: [{ minCorrect: stages.length - 2, marks: 1 }] },
            markScheme: [`2 marks for ${stages.join(" → ")}`, `1 mark for ${stages.length - 2} in the right place`],
            explanation: `${stages.join(" → ")}.`
          },
          {
            id: "b",
            label: "(b)",
            stem: "The Sun is a main sequence star. Tick one box in each row.",
            boxes: [{ id: "t", label: "Stages:", answer: tick }],
            rule: { kind: "regions", box: "t", marks: 2, partial: [{ minCorrect: 3, marks: 1 }] },
            markScheme: ["2 marks for all four rows", "1 mark for three", "The Sun will become a red giant then a white dwarf; it is not massive enough for a supergiant, supernova, neutron star or black hole."],
            explanation: "A star like the Sun: main sequence → red giant → white dwarf. Only much more massive stars become red supergiants, explode as supernovae and leave neutron stars or black holes."
          }
        ]
      };
    }
    if (difficulty === "medium") {
      const texts = [
        "A star forms when gravity pulls together a [[g1]] of gas and dust. In a main sequence star, [[g2]] nuclei fuse to make helium. A star like the Sun swells into a [[g3]] and ends as a [[g4]].",
        "A massive star swells into a red [[g1]]. It then explodes as a [[g2]]. What is left is a neutron star or, if the core is very massive, a [[g3]]. Which path a star follows depends on its [[g4]].",
        "Energy in a main sequence star comes from nuclear [[g1]] of [[g2]] nuclei. The star is stable because the inward force of [[g3]] is balanced by outward [[g4]].",
        "A protostar forms from a [[g1]]. When its core is hot enough, [[g2]] begins and it joins the main sequence. A star much more massive than the Sun ends with a [[g3]], leaving a neutron star or [[g4]]."
      ];
      const answers = [
        ["nebula", "hydrogen", "red giant", "white dwarf"],
        ["supergiant", "supernova", "black hole", "mass"],
        ["fusion", "hydrogen", "gravity", "pressure"],
        ["nebula", "fusion", "supernova", "black hole"]
      ][p.gapSet];
      const words = ["nebula", "hydrogen", "helium", "red giant", "white dwarf", "supergiant", "supernova", "black hole", "fusion", "fission", "gravity", "pressure", "mass"].filter((w) => w !== "helium");
      const spec: GapsSpec = { type: "gaps", text: texts[p.gapSet], words: { words }, gaps: answers.map((a, i) => ({ id: `g${i + 1}`, words: "words", answer: [a] })) };
      return {
        stem: "Stars change over their lifetimes.",
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: "Complete the sentences using words from the box.",
            boxes: [{ id: "g", label: "Sentences:", answer: spec }],
            rule: { kind: "regions", box: "g", marks: 3, partial: [{ minCorrect: 3, marks: 2 }, { minCorrect: 2, marks: 1 }] },
            markScheme: [`3 marks for ${answers.join(", ")}`, "2 marks for three right", "1 mark for two right"],
            explanation: "Nebula → protostar → main sequence (hydrogen fusion, gravity balanced by pressure). Then, depending on mass: red giant → white dwarf, or red supergiant → supernova → neutron star or black hole."
          },
          {
            id: "b",
            label: "(b)",
            stem: "What decides whether a star ends as a white dwarf or as a neutron star or black hole?",
            boxes: [{ id: "c", label: "Answer:", answer: choice("mass", [{ id: "mass", text: "its mass" }, { id: "colour", text: "its colour", feedback: "Colour shows the surface temperature now; the path depends on mass." }, { id: "distance", text: "its distance from Earth", feedback: "Distance changes how bright it looks, not how it evolves." }, { id: "age", text: "its age", feedback: "All stars age; mass decides which path they take." }]) }],
            rule: { kind: "all", marks: 1 },
            markScheme: ["B1 its mass"],
            explanation: "Stars much more massive than the Sun become supergiants and supernovae; Sun-like stars become white dwarfs."
          }
        ]
      };
    }
    const [P, Q] = p.names.map((i) => `Star ${"PQRSTUVW"[i]}`);
    const [pl, ql] = p.names.map((i) => "PQRSTUVW"[i].toLowerCase());
    // end-of-life points name their star, so a stage given to the wrong star doesn't score
    const SMALL_STAR = `star ${pl}|${pl} becomes|${pl} will|${pl} turns|${pl} swells|${pl} expands|${pl} ends|sun-like|like the sun|less massive|smaller star|lighter star|low mass|lower mass`;
    const BIG_STAR = `star ${ql}|${ql} becomes|${ql} will|${ql} turns|${ql} swells|${ql} expands|${ql} ends|${ql} explodes|massive star|more massive|bigger star|larger star|heavier star|high mass|higher mass|20 times|${p.m} times`;
    const discuss = DISCUSS.map((pt) =>
      pt.id === "giant"
        ? { ...pt, text: `${P} becomes a red giant, then a white dwarf`, accept: pt.accept.map((c) => [SMALL_STAR, ...c]) }
        : ["supergiant", "supernova", "remnant"].includes(pt.id)
          ? { ...pt, text: pt.text.replace("The massive star", Q).replace("leaving", `${Q} leaves`), accept: pt.accept.map((c) => [BIG_STAR, ...c]) }
          : pt
    );
    const stable: Point[] = [
      { id: "gravity", text: "Gravity pulls the star's material inwards", accept: [["gravit*", "in*|pull*|collapse|compress*|squeez*"]] },
      { id: "pressure", text: "Outward pressure (radiation and hot gas) from the energy released by fusion", accept: [["pressure|outward|push*|expand*|radiation", "fusion|out*|heat*|hot|energy|gas"]] },
      { id: "balance", text: "The two forces are balanced (equal), so the star stays the same size", accept: [["balanc*|equal|same size|cancel*|equilibrium"]] }
    ];
    return {
      stem: `${P} has about the same mass as the Sun. ${Q} has a mass about ${p.m} times the Sun's.`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: `Discuss how ${P} and ${Q} form and evolve, and how their lives end.`,
          boxes: [{ id: "x", label: "Answer:", answer: written(discuss, discuss.map((pt) => pt.text).join(". ") + ".") }],
          rule: { kind: "points", box: "x", marks: 6 },
          markScheme: ["Any six from:", ...discuss.map((pt) => `B1 ${pt.text}`), "A wrong stage for a star (e.g. a Sun-like star becoming a black hole) does not score."],
          explanation: DISCUSS.map((pt) => pt.text).join(". ") + "."
        },
        {
          id: "b",
          label: "(b)",
          stem: `Explain why ${P} stays the same size for most of its life on the main sequence.`,
          boxes: [{ id: "y", label: "Answer:", answer: written(stable, stable.map((pt) => pt.text).join(". ") + ".") }],
          rule: { kind: "points", box: "y", marks: 2 },
          markScheme: ["Any two from:", ...stable.map((pt) => `B1 ${pt.text}`)],
          explanation: "On the main sequence, the inward pull of gravity is balanced by the outward pressure from fusion, so the star is stable."
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// SE3 · The Hertzsprung–Russell diagram (Paper 2)
// ---------------------------------------------------------------------------

const REGION_FACTS = [
  { region: "main sequence", fact: "a diagonal band from hot, bright stars to cool, dim stars" },
  { region: "red giants and supergiants", fact: "the top right: cool but very bright" },
  { region: "white dwarfs", fact: "the bottom left: hot but dim" },
  { region: "the Sun", fact: "the middle of the main sequence" }
];

type SE3 = { variant: number };

export const se3: Pattern<SE3> = {
  pick(rng) {
    return { variant: rng.int(0, 14) };
  },
  build(p, difficulty): QuestionContent {
    const match: MatchSpec = {
      type: "match",
      left: REGION_FACTS.map((r) => ({ id: slug(r.region), text: r.region })),
      right: REGION_FACTS.map((r) => ({ id: slug(r.fact), text: r.fact })),
      answer: Object.fromEntries(REGION_FACTS.map((r) => [slug(r.region), slug(r.fact)]))
    };
    const axes: GapsSpec = {
      type: "gaps",
      text: "On an HR diagram, the vertical axis shows [[g1]] (the brightest stars at the top). The horizontal axis shows surface [[g2]], which [[g3]] from left to right.",
      words: { quantity: ["absolute magnitude", "mass", "distance", "temperature", "age"], direction: ["increases", "decreases"] },
      gaps: [
        { id: "g1", words: "quantity", answer: ["absolute magnitude"] },
        { id: "g2", words: "quantity", answer: ["temperature"] },
        { id: "g3", words: "direction", answer: ["decreases"] }
      ]
    };
    const nexts = [
      { q: "Where on the HR diagram will the Sun move when it becomes a red giant?", a: "top-right", why: "A red giant is cooler and much brighter: up and to the right." },
      { q: "Where on the HR diagram will the Sun end up as a white dwarf?", a: "bottom-left", why: "A white dwarf is hot and dim: down and to the left." },
      { q: "Where on the HR diagram are the hottest, brightest and most massive main sequence stars?", a: "top-left", why: "The top-left end of the main sequence: hot, bright and massive." }
    ][p.variant % 3];
    const parts: QuestionPart[] = [
      {
        id: "a",
        label: "(a)",
        stem: "Complete the description of the axes.",
        boxes: [{ id: "g", label: "Axes:", answer: axes }],
        rule: { kind: "regions", box: "g", marks: 2, partial: [{ minCorrect: 2, marks: 1 }] },
        markScheme: ["2 marks for absolute magnitude, temperature, decreases", "1 mark for two right"],
        explanation: "The vertical axis is absolute magnitude (brightest at the top); the horizontal axis is surface temperature, hottest on the left."
      },
      {
        id: "b",
        label: "(b)",
        stem: nexts.q,
        boxes: [
          {
            id: "c",
            label: "Region:",
            answer: choice(
              nexts.a,
              [
                { id: "top-left", text: "top left" },
                { id: "top-right", text: "top right" },
                { id: "bottom-left", text: "bottom left" },
                { id: "bottom-right", text: "bottom right" }
              ],
              true
            )
          }
        ],
        rule: { kind: "all", marks: 1 },
        markScheme: [`B1 ${nexts.a.replace("-", " ")}`],
        explanation: nexts.why
      }
    ];
    const kinds = [
      { q: "Which type of star is hot but dim?", a: "white dwarfs" },
      { q: "Which type of star is cool but very bright?", a: "red giants and supergiants" },
      { q: "Which group is the Sun in now?", a: "main sequence" },
      { q: "In which group are most stars, including the Sun?", a: "main sequence" },
      { q: "Which type of star is the largest?", a: "red giants and supergiants" }
    ][Math.floor(p.variant / 3)];
    if (difficulty === "medium") {
      parts.push({
        id: "c",
        label: "(c)",
        stem: kinds.q,
        boxes: [{ id: "k", label: "Stars:", answer: choice(slug(kinds.a), ["main sequence", "red giants and supergiants", "white dwarfs"].map((r) => ({ id: slug(r), text: r })), true) }],
        rule: { kind: "all", marks: 1 },
        markScheme: [`B1 ${kinds.a}`],
        explanation: "Main sequence: most stars, including the Sun. Red giants and supergiants: cool, huge and very bright. White dwarfs: hot, small and dim."
      });
    }
    if (difficulty === "hard") {
      parts.push({
        id: "c",
        label: "(c)",
        stem: "Draw one line from each group of stars to where it is on the HR diagram.",
        boxes: [{ id: "m", label: "Match:", answer: match }],
        rule: { kind: "regions", box: "m", marks: 3, partial: [{ minCorrect: 2, marks: 2 }, { minCorrect: 1, marks: 1 }] },
        markScheme: ["3 marks for all four", "2 marks for two or three", "1 mark for one", ...REGION_FACTS.map((r) => `${r.region}: ${r.fact}`)],
        explanation: REGION_FACTS.map((r) => `${r.region}: ${r.fact}`).join("; ") + "."
      });
    }
    return { stem: "A Hertzsprung–Russell (HR) diagram plots stars by their brightness and surface temperature.", parts };
  }
};

// ---------------------------------------------------------------------------
// SE4 · Absolute magnitude (Paper 2)
// ---------------------------------------------------------------------------

const ABS_DEF: Point[] = [
  { id: "brightness", text: "How bright the star would appear (its apparent magnitude)", accept: [["bright*|magnitude|luminos*"]] },
  { id: "distance", text: "if it were at a standard distance of 10 parsecs from Earth", accept: [["10 parsecs|ten parsecs|10 pc|standard distance|fixed distance|same distance|set distance|32.6 light"]] }
];

type SE4 = { a: number; b: number };

export const se4: Pattern<SE4> = {
  pick(rng) {
    return { a: rng.int(0, STAR_NAMES.length - 1), b: rng.int(0, STAR_NAMES.length - 1) };
  },
  accept(p) {
    return p.a !== p.b;
  },
  build(p): QuestionContent {
    const A = STAR_NAMES[p.a];
    const B = STAR_NAMES[p.b];
    return {
      stem: `${A} gives out more light than ${B}, but ${B} looks brighter from Earth.`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: "Define absolute magnitude.",
          boxes: [{ id: "x", label: "Answer:", answer: written(ABS_DEF, "How bright the star would appear if it were at a standard distance of 10 parsecs from Earth.") }],
          rule: { kind: "points", box: "x", marks: 2 },
          markScheme: ABS_DEF.map((pt) => `B1 ${pt.text}`),
          explanation: "Absolute magnitude compares stars fairly: it is the brightness each would have at the same distance, 10 parsecs."
        },
        {
          id: "b",
          label: "(b)",
          stem: `Explain why ${B} looks brighter than ${A} from Earth.`,
          boxes: [
            {
              id: "y",
              label: "Answer:",
              answer: written(
                [{ id: "closer", text: `${B} is much closer to Earth`, accept: [["closer|nearer|less far|shorter distance|near*|close"]], reject: [["further|farther"]] }],
                `${B} is much closer to Earth.`
              )
            }
          ],
          rule: { kind: "points", box: "y", marks: 1 },
          markScheme: [`B1 ${B} is closer`],
          explanation: `How bright a star looks (apparent magnitude) depends on its distance as well as the light it gives out. ${B} must be much closer.`
        },
        {
          id: "c",
          label: "(c)",
          stem: `Which star has the lower (more negative) absolute magnitude?`,
          boxes: [{ id: "c", label: "Star:", answer: choice(slug(A), [{ id: slug(A), text: A }, { id: slug(B), text: B, feedback: `${B} only looks brighter because it is closer. At the same distance ${A} would be brighter.` }], true) }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 ${A}`],
          explanation: `${A} gives out more light, so at the same distance it would be brighter: a lower absolute magnitude (the scale runs backwards).`
        }
      ]
    };
  }
};
