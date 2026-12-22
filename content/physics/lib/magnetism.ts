// Magnetism and electromagnetism (pattern catalogue: content/physics/analysis/patterns/magnetism.md).
// MG1 and MG2 are on both papers (spec 6B: 6.2–6.7). MG3–MG5 are Physics-only (6.9P–6.11P), so Paper 2 only.
// Not asked: drawing field lines and labelling poles on a diagram (MG2, MG3: M-9) and plotting
// (MG4: M-18). Field patterns are described and directions are chosen.
import type { QuestionContent } from "@/features/content/template";
import type { GapsSpec, OrderSpec } from "@/features/marking/types";
import { fmt, plain, sig, type Pattern, type Point } from "./common";
import { calc, errors, explain, pickOne, tickOne } from "./parts";

// ---------------------------------------------------------------------------
// MG1 · Magnetic materials and induced magnetism
// ---------------------------------------------------------------------------

const MATERIALS: Array<[string, boolean]> = [
  ["iron", true], ["steel", true], ["nickel", true], ["cobalt", true],
  ["copper", false], ["aluminium", false], ["brass", false], ["plastic", false], ["wood", false], ["zinc", false]
];
const CLIPS = ["paper clips", "nails", "pins", "washers"];

type MG1 = { rows: number[]; c: number; pole: boolean; soft: boolean; u: number[] };

export const mg1: Pattern<MG1> = {
  pick(rng) {
    return { rows: rng.shuffle([...rng.shuffle([0, 1, 2, 3]).slice(0, 2), ...rng.shuffle([4, 5, 6, 7, 8, 9]).slice(0, 2)]), c: rng.int(0, 3), pole: rng.bool(), soft: rng.bool(), u: rng.shuffle([0, 1, 2, 3, 4, 5, 6, 7]).slice(0, 4) };
  },
  build(p, difficulty): QuestionContent {
    const table = tickOne("a", "(a)", "Is each material magnetic? Tick one box in each row.", ["magnetic", "non-magnetic"], p.rows.map((i) => [MATERIALS[i][0], MATERIALS[i][1] ? "magnetic" : "non-magnetic"]), 2, "Iron, steel, nickel and cobalt are magnetic. Other common metals, such as copper and aluminium, are not.");
    const soft = p.soft ? "iron" : "steel";
    if (difficulty === "easy") {
      return {
        stem: `A student tests materials with a strong bar magnet, then uses it to pick up some iron ${CLIPS[p.c]}.`,
        parts: [
          table,
          pickOne("b", "(b)", `The north pole of the magnet is held near one of the ${CLIPS[p.c]}. What pole is induced in the end nearest the magnet?`.replace("north", p.pole ? "north" : "south"), p.pole ? "a south pole" : "a north pole", [[p.pole ? "a north pole" : "a south pole", "Like poles repel, but the magnet attracts iron, so the nearest pole must be opposite."], ["no pole is induced", "Iron becomes a temporary magnet when it is near a magnet."]], "The nearest end becomes the opposite pole, which is why the magnet attracts it.")
        ]
      };
    }
    if (difficulty === "hard") {
      const uses: Array<[string, string]> = [["the core of an electromagnet that lifts scrap cars", "soft (iron)"], ["a compass needle", "hard (steel)"], ["a fridge-door magnet", "hard (steel)"], ["a part that must lose its magnetism quickly", "soft (iron)"], ["a permanent magnet in a loudspeaker", "hard (steel)"], ["the core of a transformer", "soft (iron)"], ["the core of a door-lock electromagnet", "soft (iron)"], ["a magnet that holds a cupboard door shut", "hard (steel)"]].filter((_, i) => p.u.includes(i)) as Array<[string, string]>;
      const test: Point[] = [
        { id: "near", text: `Hold each bar near a magnet so that both pick up ${CLIPS[p.c]}`, accept: [["magnet*|coil|current", `${CLIPS[p.c]}|pick*|near|touch*|stroke*|attach*|next to|inside`]] },
        { id: "remove", text: "Take the magnet away", accept: [["remov*|take away|taken away|take the magnet away|away|switch off|turn off|without the magnet"]] },
        { id: "compare", text: `The iron bar drops the ${CLIPS[p.c]}, because it loses its magnetism (it is magnetically soft)`, accept: [["iron", "drop*|fall*|los*|soft|temporary|demagneti*"]], reject: [["iron keeps|iron stays|iron is hard|iron is magnetically hard"]] },
        { id: "steel", text: `The steel bar still holds the ${CLIPS[p.c]}, because it keeps its magnetism (it is magnetically hard)`, accept: [["steel", "hold*|keep*|stay*|still|hard|permanent|retain*"]], reject: [["steel loses|steel is soft|steel is magnetically soft"]] }
      ];
      return {
        stem: `A student has an iron bar, a steel bar, a strong magnet and some small iron ${CLIPS[p.c]}. The two bars look the same.`,
        parts: [
          explain("a", "(a)", "Describe a test to find out which bar is iron and which is steel, and what it would show.", test, 4, `Hold each bar against the magnet so that it picks up ${CLIPS[p.c]}, then take the magnet away. The iron loses its magnetism and drops them; the steel keeps its magnetism and still holds them.`),
          tickOne("b", "(b)", "Which kind of magnetic material is best for each use? Tick one box in each row.", ["soft (iron)", "hard (steel)"], uses, 3, "Soft magnetic materials lose their magnetism easily; hard ones keep it, so they make permanent magnets.")
        ]
      };
    }
    const why: Point[] = [
      { id: "induced", text: "The iron becomes an (induced) magnet when it is near the bar magnet", accept: [["induc*|becomes magnetised|become magnetised|becomes a magnet|become a magnet|become magnets|become magnetic|becomes magnetic|temporary magnet*|magnetised"]] },
      { id: "opposite", text: "The nearest end has the opposite pole to the magnet's pole", accept: [["opposite|unlike|different", "pole*"], [p.pole ? "south" : "north", "nearest|near|close|closest|top|next|facing"]] },
      { id: "attract", text: "Opposite poles attract", accept: [["opposite|unlike|different", "attract*"], [p.pole ? "north attracts south|north and south attract" : "south attracts north|south and north attract|north and south attract"]], reject: [["like poles attract|same poles attract"]] }
    ];
    return {
      stem: `The ${p.pole ? "north" : "south"} pole of a bar magnet is held above some iron ${CLIPS[p.c]}. They are attracted to it.`,
      parts: [
        table,
        explain("b", "(b)", `Explain why the ${CLIPS[p.c]} are attracted to the magnet.`, why, 3, "The magnet induces magnetism in the iron. The nearest end becomes the opposite pole, and opposite poles attract."),
        pickOne("c", "(c)", `A bar of ${soft} is magnetised and then taken away from the magnet. What happens to its magnetism?`, p.soft ? "it loses its magnetism easily" : "it keeps its magnetism", [[p.soft ? "it keeps its magnetism" : "it loses its magnetism easily", p.soft ? "Iron is magnetically soft: it is only a temporary magnet." : "Steel is magnetically hard: it stays magnetised."], ["its poles swap over", "Moving away from the magnet doesn't reverse its poles."]], "Iron is magnetically soft and loses its magnetism easily (used in electromagnets); steel is magnetically hard and keeps it (used for permanent magnets).")
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// MG2 · Field patterns
// ---------------------------------------------------------------------------

type MG2 = { w: number; gap: number; v: number; m: number };

const STATEMENTS: Array<[string, string]> = [
  ["Magnetic field lines point from north to south outside a magnet.", "true"],
  ["Field lines are closest together where the field is strongest.", "true"],
  ["Field lines can cross each other.", "false"],
  ["Field lines point from south to north outside a magnet.", "false"],
  ["The field is strongest at the poles of a bar magnet.", "true"],
  ["Evenly spaced, parallel field lines show a uniform field.", "true"],
  ["The field is strongest far away from the magnet.", "false"]
];

export const mg2: Pattern<MG2> = {
  pick(rng) {
    return { w: rng.int(0, 34), gap: rng.int(0, 5), v: rng.int(0, 3), m: rng.int(0, 2) };
  },
  build(p, difficulty): QuestionContent {
    const picks = [0, 1, 2, 3, 4, 5, 6].map((i) => (i + p.w) % 7);
    const four = [...new Set([picks[0], picks[2], picks[3], picks[(p.w % 3) + 4]])].map((i) => STATEMENTS[i]);
    const table = tickOne("a", "(a)", "Is each statement true or false? Tick one box in each row.", ["true", "false"], four, 3, "Field lines run from north to south outside a magnet, never cross, and are closest where the field is strongest.");
    const where = ["bar magnet on a bench", "horseshoe magnet on a desk", "strong magnet under a sheet of card", "bar magnet on a sheet of paper"][p.v];
    if (difficulty === "easy") {
      return {
        stem: `A ${where} has a magnetic field around it.`,
        parts: [
          table,
          pickOne("b", "(b)", ["Which instrument shows the direction of a magnetic field?", "What does a small plotting compass show near a magnet?", "What is a magnetic field?"][p.m], ["a plotting compass", "the direction of the magnetic field", "a region where a magnetic material feels a force"][p.m], ([
            [["an ammeter", "An ammeter measures current."], ["a thermometer", "A thermometer measures temperature."], ["a voltmeter", "A voltmeter measures voltage."]],
            [["the mass of the magnet", "A compass needle lines up with the field."], ["the temperature of the magnet", "A compass needle lines up with the field."], ["the current in the magnet", "A compass needle lines up with the field."]],
            [["a region where only charges feel gravity", "Gravity acts on masses."], ["the metal inside a magnet", "The field is in the space around the magnet."], ["the force between two charges at rest", "That is an electrostatic force."]]
          ] as Array<Array<[string, string]>>)[p.m], "A magnetic field is a region where magnetic materials feel a force; a plotting compass points along the field, from north to south.")
        ]
      };
    }
    if (difficulty === "medium") {
      const order: OrderSpec = {
        type: "order",
        items: [
          { id: "paper", text: "Put the magnet on a sheet of paper and draw round it." },
          { id: "compass", text: "Put a plotting compass near the north pole." },
          { id: "dots", text: "Mark a dot at each end of the compass needle." },
          { id: "move", text: "Move the compass so that its tail is at the last dot, and mark the new end." },
          { id: "join", text: "Repeat until you reach the south pole, then join the dots." }
        ],
        answer: ["paper", "compass", "dots", "move", "join"]
      };
      return {
        stem: `A student uses a plotting compass to find the shape of the magnetic field of a ${where.replace(" under a sheet of card", "").replace(/ on a .*/, "")}.`,
        parts: [
          { id: "a", label: "(a)", stem: "Put the steps of the method in the correct order.", boxes: [{ id: "o", label: "Order:", answer: order }], rule: { kind: "regions", box: "o", marks: 3, partial: [{ minCorrect: 3, marks: 2 }, { minCorrect: 2, marks: 1 }] }, markScheme: ["3 marks for all five in order", "2 marks for three in the right place", "1 mark for two"], explanation: "Draw round the magnet, start at the north pole, mark the needle's ends, move the compass on, and join the dots into a line." },
          { ...table, id: "b", label: "(b)" }
        ]
      };
    }
    const uniform: Point[] = [
      { id: "poles", text: "Put the north pole of one magnet facing the south pole of the other", accept: [["north", "south"], ["opposite|unlike|different", "pole*"]] },
      { id: "gap", text: "with a small gap between them", accept: [["gap|close|near|between|apart|next to"]] },
      { id: "lines", text: "The field lines between them are parallel", accept: [["parallel|straight"]] },
      { id: "spaced", text: "and equally spaced", accept: [["equal*|even*|same distance|same spacing|uniform*", "spac*|apart|distance|distributed"]] }
    ];
    return {
      stem: `A student has two ${["bar", "ceramic", "strong bar"][p.m]} magnets and wants to make a uniform magnetic field${["", " to test a wire", " for an experiment", " between them"][p.v]}.`,
      parts: [
        explain("a", "(a)", "Describe how to make a uniform field, and what the field lines look like.", uniform, 4, "Place opposite poles facing each other with a small gap. Between them the field lines are parallel and evenly spaced."),
        { ...table, id: "b", label: "(b)" }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// MG3 · Field of a current
// ---------------------------------------------------------------------------

type MG3 = { up: boolean; v: number; a: number };

export const mg3: Pattern<MG3> = {
  pick(rng) {
    return { up: rng.bool(), v: rng.int(0, 11), a: rng.int(0, 5) };
  },
  build(p, difficulty): QuestionContent {
    const place = ["a horizontal card", "a sheet of paper on a bench", "a wooden table top", "a plastic tray", "a sheet of hardboard", "a cardboard lid"][p.a];
    const stem = `A long straight wire goes vertically through ${place}, with a ${p.up ? "upward" : "downward"} current. Several plotting compasses sit on the ${place.split(" ").at(-1)} in a ring around it.`;
    const spec: GapsSpec = {
      type: "gaps",
      text: `The field lines around the wire are [[g1]]. Further from the wire the field is [[g2]], so the lines are [[g3]]. Seen from above, the field goes [[g4]].`,
      words: { shape: ["concentric circles", "straight lines", "squares"], strength: ["stronger", "weaker"], spacing: ["further apart", "closer together"], way: ["clockwise", "anticlockwise"] },
      gaps: [
        { id: "g1", words: "shape", answer: ["concentric circles"] },
        { id: "g2", words: "strength", answer: ["weaker"] },
        { id: "g3", words: "spacing", answer: ["further apart"] },
        { id: "g4", words: "way", answer: [p.up ? "anticlockwise" : "clockwise"] }
      ]
    };
    const field = { id: "a", label: "(a)", stem: "Complete the sentences about the magnetic field of the current.", boxes: [{ id: "g", label: "Sentences:", answer: spec }], rule: { kind: "regions" as const, box: "g", marks: 3, partial: [{ minCorrect: 3, marks: 2 }, { minCorrect: 2, marks: 1 }] }, markScheme: [`3 marks for concentric circles, weaker, further apart, ${p.up ? "anticlockwise" : "clockwise"}`, "2 marks for three right", "1 mark for two right"], explanation: `The field lines are circles centred on the wire. Right-hand grip rule: thumb along the current (${p.up ? "up" : "down"}), fingers curl ${p.up ? "anticlockwise" : "clockwise"} seen from above.` };
    const change = [
      { q: "The current is reversed. What happens to the compass needles?", a: "they point the opposite way", w: [["they stay as they were", "The field's direction depends on the current's direction."], ["they all point at the wire", "The field lines are circles around the wire."]] },
      { q: "The current is made larger. What happens to the magnetic field?", a: "it gets stronger", w: [["it reverses direction", "Only reversing the current does that."], ["it stays the same", "A larger current gives a stronger field."]] },
      { q: "The current is switched off. What do the compass needles do?", a: "they point along the Earth's magnetic field", w: [["they keep pointing in circles", "The wire's field disappears with the current."], ["they point at the wire", "With no current the wire has no magnetic field."]] }
    ][p.v % 3];
    if (difficulty === "medium") {
      return { stem, parts: [field, pickOne("b", "(b)", change.q, change.a, change.w as Array<[string, string]>, "A current makes a magnetic field. Its strength depends on the size of the current, and its direction on the current's direction.")] };
    }
    const turns: Point[] = [
      { id: "field", text: "The current in the wire produces a magnetic field around it", accept: [["current|wire", "magnetic field|field"]] },
      { id: "force", text: "This field exerts a force on the compass needles (which are magnets)", accept: [["compass*|needle*", "force|magnet*|turn*|align*|line up|lines up|field"]] },
      { id: "circle", text: "so each needle lines up with the circular field lines", accept: [["circle*|circular|concentric", "line*|field|needle*|compass*|align*"]] }
    ];
    return { stem, parts: [explain("a", "(a)", "When the current starts, every needle swings round. Give the reasons.", turns, 3, "The current creates a circular magnetic field around the wire. The needles are small magnets, so they feel a force and line up with the field."), { ...field, id: "b", label: "(b)" }, pickOne("c", "(c)", change.q, change.a, change.w as Array<[string, string]>, "A current makes a magnetic field. Its strength depends on the size of the current, and its direction on the current's direction.")] };
  }
};

// ---------------------------------------------------------------------------
// MG4 · Electromagnets
// ---------------------------------------------------------------------------

const BUILD: Point[] = [
  { id: "coil", text: "Wrap insulated wire into a coil (many turns)", accept: [["coil*|wrap*|wind*|wound|turns|solenoid"]] },
  { id: "core", text: "around an iron core", accept: [["iron"]], reject: [["steel core"]] },
  { id: "supply", text: "Connect the ends of the wire to a power supply (battery) so that a current flows", accept: [["battery|cell|power supply|power pack|supply|current"]] },
  { id: "test", text: "Test it by picking up paper clips (or with a compass)", accept: [["pick*|paper clip*|compass|iron filings|nails"]] }
];

type MG4 = { t: number; base: number; d: number[]; I: number; pr: boolean };

export const mg4: Pattern<MG4> = {
  pick(rng) {
    return { t: rng.int(2, 8) * 10, base: rng.int(8, 26), d: [rng.int(-2, 2), rng.int(-2, 2), rng.int(-2, 2)], I: rng.int(2, 8), pr: rng.bool() };
  },
  accept: (p) => p.d.some((x) => x !== 0),
  build(p, difficulty): QuestionContent {
    const good = p.d.map((x) => p.base + x);
    const mean = good.reduce((a, b) => a + b, 0) / 3;
    const meanPart = (id: string, label: string) => calc(id, label, "Calculate the mean number of paper clips.", { label: "Mean:", answer: plain(mean, 2), errors: errors(mean, ["N"], []) }, 2, [`M1 for (${good.join(" + ")}) ÷ 3`, `A1 for ${fmt(sig(mean, 3))}`], `(${good.join(" + ")}) ÷ 3 = ${fmt(sig(mean, 3))}.`);
    const changes: Array<[string, string]> = [
      ["use a larger current", "stronger"],
      ["wind more turns on the same core", "stronger"],
      ["swap the iron core for a wooden one", "weaker"],
      ["reverse the current", "no change in strength"],
      ["use fewer turns", "weaker"]
    ];
    const four = changes.filter((_, i) => i !== p.t / 10 % 5);
    if (difficulty === "easy") {
      return {
        stem: `An electromagnet has a coil of ${p.t} turns around an iron core. In three tests with a current of ${fmt(p.I / 2)} A it picks up ${good.join(", ")} paper clips.`,
        parts: [meanPart("a", "(a)"), tickOne("b", "(b)", "How does each change affect the strength of the electromagnet? Tick one box in each row.", ["stronger", "weaker", "no change in strength"], four, 3, "More current, more turns and an iron core all make an electromagnet stronger. Reversing the current only swaps its poles.")]
      };
    }
    const m1 = Math.round(mean);
    const m2 = Math.round(mean * (p.pr ? 2 : 1.4));
    const claim: Point[] = p.pr
      ? [
          { id: "double", text: "When the current doubles, the number of paper clips (about) doubles", accept: [["doubl*|twice|x2|times 2"], ["same|constant", "ratio|divided|per amp"]], reject: [["less than double|less than twice|not double|not doubled|doesnt double|does not double|didnt double|not twice|more than double|more than twice"]] },
          { id: "conclusion", text: "so the student is correct", accept: [["correct|right|true|agree*|support*|yes"]], reject: [["incorrect|wrong|not correct|not right"]] }
        ]
      : [
          { id: "double", text: `When the current doubles, the number of paper clips goes up by less than double (${m1} × 2 = ${2 * m1}, but the result is ${m2})`, accept: [["less than double|less than twice|not double|not doubled|doesnt double|does not double|didnt double|not twice|should be"], [String(2 * m1)]] },
          { id: "conclusion", text: "so the student is wrong", accept: [["wrong|incorrect|not correct|not right|false|disagree*|not support|doesnt support|not proportional"]] }
        ];
    if (difficulty === "medium") {
      return {
        stem: `A student makes an electromagnet with ${p.t} turns of wire and tests how strong it is.`,
        parts: [
          explain("a", "(a)", "Describe how to make and test an electromagnet.", BUILD, 3, "Wind many turns of insulated wire around an iron core, connect it to a battery or power supply, and see how many paper clips it picks up."),
          tickOne("b", "(b)", "How does each change affect the strength of the electromagnet? Tick one box in each row.", ["stronger", "weaker", "no change in strength"], four, 3, "More current, more turns and an iron core all make an electromagnet stronger. Reversing the current only swaps its poles."),
          pickOne("c", "(c)", "Why is iron used for the core and not steel?", "iron loses its magnetism when the current is switched off", [["iron is an electrical insulator", "Iron conducts electricity; that isn't the reason."], ["iron keeps its magnetism for ever", "Steel does that: the electromagnet could not be switched off."], ["iron is less dense than steel", "Density has nothing to do with it."]], "Iron is magnetically soft, so the electromagnet can be switched on and off.")
        ]
      };
    }
    return {
      stem: `A student investigates how the current in an electromagnet with ${p.t} turns affects its strength. At ${fmt(p.I / 2)} A it picks up a mean of ${m1} paper clips. At ${p.I} A it picks up a mean of ${m2} paper clips. The student says the strength is directly proportional to the current.`,
      parts: [
        explain("a", "(a)", "Describe how to make and test an electromagnet.", BUILD, 4, "Wind many turns of insulated wire around an iron core, connect it to a battery or power supply, and see how many paper clips it picks up."),
        explain("b", "(b)", "Do the results support the student's statement? Explain your answer.", claim, 2, p.pr ? "The current doubled and so did the number of paper clips, so these results support direct proportion." : "The current doubled but the number of paper clips didn't, so the strength is not directly proportional to the current here."),
        pickOne("c", "(c)", "Why is iron used for the core and not steel?", "iron loses its magnetism when the current is switched off", [["iron is an electrical insulator", "Iron conducts electricity; that isn't the reason."], ["iron keeps its magnetism for ever", "Steel does that: the electromagnet could not be switched off."], ["iron is less dense than steel", "Density has nothing to do with it."]], "Iron is magnetically soft, so the electromagnet can be switched on and off.")
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// MG5 · Force on a moving charge (Physics only)
// ---------------------------------------------------------------------------

// left-hand rule with x right, y up the page, z out of the page: F = v × B for a positive charge
const DIRS = { right: [1, 0, 0], left: [-1, 0, 0], "up the page": [0, 1, 0], "down the page": [0, -1, 0] } as const;
type Dir = keyof typeof DIRS;

type MG5 = { v: Dir; into: boolean; neg: boolean; who: number };

export const mg5: Pattern<MG5> = {
  pick(rng) {
    return { v: rng.pick(["right", "left", "up the page", "down the page"] as Dir[]), into: rng.bool(), neg: rng.bool(), who: rng.int(0, 2) };
  },
  build(p): QuestionContent {
    const particle = p.neg ? "electron" : ["proton", "alpha particle", "positive ion"][p.who];
    const [vx, vy] = DIRS[p.v];
    const bz = p.into ? -1 : 1;
    const s = p.neg ? -1 : 1;
    // v × B with B along z: (vy bz, −vx bz)
    const f: [number, number] = [s * vy * bz, -s * vx * bz];
    const dir = (Object.keys(DIRS) as Dir[]).find((d) => DIRS[d][0] === f[0] && DIRS[d][1] === f[1])!;
    const say = (d: Dir) => (d === "right" || d === "left" ? `to the ${d}` : d);
    const others = (Object.keys(DIRS) as Dir[]).filter((d) => d !== dir);
    const why = (d: Dir) => (d === p.v || (DIRS[d][0] === -vx && DIRS[d][1] === -vy) ? "The force is at right angles to the velocity." : p.neg ? "An electron is negative: the current direction is opposite to its motion." : "Use the left-hand rule: field, current (motion of positive charge), then force.");
    const circle: Point[] = [
      { id: "perp", text: "The force is always at right angles to the velocity", accept: [["right angle*|perpendicular|90"]] },
      { id: "direction", text: "so it changes the direction of motion (the velocity) while the speed stays the same", accept: [["direction", "chang*"], ["speed", "constant|same|not change|doesnt change|stays"], ["direction", "not speed|not its speed|not the speed"]] },
      { id: "centre", text: "The force always acts towards the centre of the circle", accept: [["centre|center|centripetal|inwards"]] }
    ];
    return {
      stem: `${/^[aeiou]/.test(particle) ? "An" : "A"} ${particle} moves ${say(p.v)} through a uniform magnetic field. The field points ${p.into ? "into" : "out of"} the page.`,
      parts: [
        pickOne("a", "(a)", `In which direction is the force on the ${particle}?`, say(dir), others.map((d) => [say(d), why(d)] as [string, string]), `Left-hand rule: first finger along the field, second finger along the current (${p.neg ? "opposite to the electron's motion" : "the way the positive charge moves"}), thumb gives the force: ${say(dir)}.`),
        explain("b", "(b)", `Explain why the ${particle} moves in a circular path in the field.`, circle, 2, "The force is always at right angles to the velocity, so it changes the direction but not the speed. It acts towards the centre of the circle."),
        pickOne("c", "(c)", "The magnetic field is made stronger. What happens to the path?", "the circle gets smaller", [["the circle gets larger", "A stronger field gives a larger force, so the path bends more."], ["the path becomes a straight line", "A straight path needs no force."], ["the path stays the same", "The force depends on the field strength."]], "A stronger field exerts a larger force, so the path curves more tightly.")
      ]
    };
  }
};
