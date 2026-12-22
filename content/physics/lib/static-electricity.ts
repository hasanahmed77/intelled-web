// Static electricity (pattern catalogue: content/physics/analysis/patterns/static-electricity.md).
// Physics-only (spec 2E: 2.22P–2.28P), so Paper 2 only. Not asked: reading bar charts and graphs
// (ES4: C-6); results are given as numbers.
import type { QuestionContent } from "@/features/content/template";
import type { GapsSpec } from "@/features/marking/types";
import { fmt, formulaPart, qty, sig, type Pattern, type Point } from "./common";
import { calc, cap, errors, explain, pickOne, tickOne } from "./parts";

const an = (noun: string) => `${/^[aeiou]/.test(noun) ? "an" : "a"} ${noun}`;

const RUBS = [
  { rod: "a polythene rod", cloth: "a woollen cloth", sign: "negative" },
  { rod: "an acetate rod", cloth: "a dry cloth", sign: "positive" },
  { rod: "a balloon", cloth: "a woollen jumper", sign: "negative" },
  { rod: "a glass rod", cloth: "a silk cloth", sign: "positive" },
  { rod: "a plastic comb", cloth: "dry hair", sign: "negative" },
  { rod: "a plastic ruler", cloth: "a duster", sign: "negative" }
];

// ---------------------------------------------------------------------------
// ES1 · Charging by friction
// ---------------------------------------------------------------------------

type ES1 = { r: number; n: number; swap: boolean; v: number };

const PROTONS = "protons move|protons transferred|protons are transferred|positive electrons|positive charge moves|positive charges move|protons are rubbed|protons gained|protons lost|gains protons|loses protons|gained protons|lost protons";

export const es1: Pattern<ES1> = {
  pick(rng) {
    return { r: rng.int(0, 5), n: rng.int(2, 9), swap: rng.bool(), v: rng.int(0, 3) };
  },
  build(p, difficulty): QuestionContent {
    const o = RUBS[p.r];
    const neg = o.sign === "negative";
    const rod = o.rod.replace(/^an? /, "");
    const cloth = o.cloth.replace(/^an? /, "").replace(/^dry hair$/, "hair");
    const stem = `${cap(o.rod)} is rubbed with ${o.cloth}. The ${rod} becomes ${o.sign}ly charged.`;
    const why = neg ? `Electrons move from the ${cloth} to the ${rod}. Extra electrons make the ${rod} negative.` : `Electrons move from the ${rod} to the ${cloth}. Losing electrons leaves the ${rod} positive.`;
    if (difficulty === "easy") {
      return {
        stem,
        parts: [
          pickOne("a", "(a)", `Which statement explains the charge on the ${rod}?`, neg ? "it has gained electrons" : "it has lost electrons", [
            [neg ? "it has lost protons" : "it has gained protons", "Protons are held in the nuclei: only electrons move."],
            [neg ? "it has lost electrons" : "it has gained electrons", neg ? "Losing electrons would leave it positive." : "Gaining electrons would make it negative."],
            [neg ? "it has gained neutrons" : "it has lost neutrons", "Neutrons have no charge and stay in the nuclei."]
          ], why),
          pickOne("b", "(b)", `What charge does the ${cloth} have now?`, neg ? "positive" : "negative", [[neg ? "negative" : "positive", "It has the opposite charge: one object gains the electrons that the other loses."], ["it is still neutral", "The electrons came from one object and went to the other, so both are charged."]], "Charge is only moved, not made, so the two objects have equal and opposite charges."),
          pickOne("c", "(c)", "Which force transfers the charge?", "friction", [["gravity", "Gravity acts between masses."], ["magnetism", "No magnet is involved."], ["upthrust", "Upthrust acts on objects in fluids."]], "Rubbing (friction) transfers electrons from one surface to the other.")
        ]
      };
    }
    if (difficulty === "medium") {
      const spec: GapsSpec = {
        type: "gaps",
        text: `Before rubbing, the ${rod} has [[g1]] numbers of positive and negative charges. During rubbing, [[g2]] move from the [[g3]] to the [[g4]]. The ${rod} becomes ${o.sign}, and the ${cloth} becomes [[g5]].`,
        words: { amount: ["equal", "unequal"], particle: ["protons", "electrons", "neutrons"], object: [rod, cloth], sign: ["positive", "negative", "neutral"] },
        gaps: [
          { id: "g1", words: "amount", answer: ["equal"] },
          { id: "g2", words: "particle", answer: ["electrons"] },
          { id: "g3", words: "object", answer: [neg ? cloth : rod] },
          { id: "g4", words: "object", answer: [neg ? rod : cloth] },
          { id: "g5", words: "sign", answer: [neg ? "positive" : "negative"] }
        ]
      };
      return {
        stem,
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: "Complete the passage by choosing a word for each gap.",
            boxes: [{ id: "g", label: "Passage:", answer: spec }],
            rule: { kind: "regions", box: "g", marks: 4, partial: [{ minCorrect: 4, marks: 3 }, { minCorrect: 3, marks: 2 }, { minCorrect: 2, marks: 1 }] },
            markScheme: [`4 marks for equal, electrons, ${neg ? cloth : rod}, ${neg ? rod : cloth}, ${neg ? "positive" : "negative"}`, "3 marks for four right", "2 marks for three right", "1 mark for two right"],
            explanation: why
          },
          pickOne("b", "(b)", `The ${rod} is held ${[`near small pieces of paper`, `near a thin stream of water`, `near some dry leaves`, `near some fine dust`][p.v]}. What happens to them?`, "they are attracted to it", [["they are repelled by it", "A charged object attracts light uncharged objects nearby."], ["nothing happens", "The charge exerts a force on nearby objects."]], "A charged object attracts light, neutral objects because it shifts their charges slightly.")
        ]
      };
    }
    const nC = p.n * 8;
    // students write "the rod" and "the cloth" as often as the full names
    const names = (n: string) => [...new Set([n, n.split(" ").at(-1)!])];
    const to = names(neg ? rod : cloth); // gains electrons
    const from = names(neg ? cloth : rod); // loses electrons
    const moves = (a: string[], b: string[]) => [...a.flatMap((n) => [`to the ${n}`, `onto the ${n}`, `${n} gains`, `${n} gained`, `${n} has gained`]), ...b.flatMap((n) => [`${n} loses`, `${n} lost`, `${n} has lost`, `from the ${n}`])].join("|");
    const both: Point[] = [
      { id: "electrons", text: "Electrons are transferred by friction (rubbing)", accept: [["electron*", "transfer*|move*|rubbed|friction|gain*|los*|pass*|go"]], reject: [[PROTONS]] },
      { id: "direction", text: neg ? `They move from the ${cloth} to the ${rod}` : `They move from the ${rod} to the ${cloth}`, accept: [[moves(to, from)]], reject: [[PROTONS], [moves(from, to)]] },
      { id: "sign", text: neg ? `The ${rod} has extra electrons, which are negative, and the ${cloth} is left positive` : `The ${rod} is left with more positive charge than negative, and the ${cloth} becomes negative`, accept: [[from.join("|"), "positive*"], [to.join("|"), "negative*"], ["electrons are negative*|electrons have a negative|negative electrons|negatively charged electrons"]], reject: [[PROTONS], [[...to.map((n) => `${n} becomes positive`), ...from.map((n) => `${n} becomes negative`)].join("|")]] }
    ];
    return {
      stem,
      parts: [
        explain("a", "(a)", `Explain, in terms of particles, how the ${rod} and the ${cloth} become charged.`, both, 3, why),
        calc("b", "(b)", `The charge on the ${rod} is ${nC} nC. It discharges through a wire in ${p.v + 2} ms. Calculate the average current. Use charge = current × time.`, { label: "Average current:", answer: qty((nC * 1e-9) / ((p.v + 2) * 1e-3), ["A"], { sf: 2 }), errors: errors((nC * 1e-9) / ((p.v + 2) * 1e-3), ["A"], [[nC * 1e-9 * (p.v + 2) * 1e-3, "Divide the charge by the time."]]) }, 3, [`M1 for ${nC} nC = \\(${nC} \\times 10^{-9}\\) C or ${p.v + 2} ms = ${fmt((p.v + 2) / 1000)} s`, "M1 for charge ÷ time", `A1 for \\(${fmt(sig(nC / (p.v + 2), 2))} \\times 10^{-6}\\) A (−1 for a power-of-ten error)`], `I = Q ÷ t = \\(\\frac{${nC} \\times 10^{-9}}{${fmt((p.v + 2) / 1000)}} = ${fmt(sig(nC / (p.v + 2), 3))} \\times 10^{-6}\\) A.`)
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// ES2 · Conductors and insulators
// ---------------------------------------------------------------------------

const MATERIALS: Array<[string, string]> = [
  ["copper", "conductor"], ["aluminium", "conductor"], ["steel", "conductor"], ["graphite", "conductor"],
  ["glass", "insulator"], ["rubber", "insulator"], ["polythene", "insulator"], ["wood", "insulator"], ["wool", "insulator"]
];

type ES2 = { rows: number[]; m: number; pl: number };

export const es2: Pattern<ES2> = {
  pick(rng) {
    return { rows: rng.shuffle([...rng.shuffle([0, 1, 2, 3]).slice(0, 2), ...rng.shuffle([4, 5, 6, 7, 8]).slice(0, 2)]), m: rng.int(0, 3), pl: rng.int(0, 3) };
  },
  build(p, difficulty): QuestionContent {
    const metal = ["copper", "aluminium", "steel", "brass"][p.m];
    const plastic = ["polythene", "acetate", "nylon", "perspex"][p.pl];
    const table = tickOne("a", "(a)", "Tick one box in each row.", ["conductor", "insulator"], p.rows.map((i) => MATERIALS[i]), 2, "Metals and graphite conduct electricity; glass, rubber, plastics, wood and wool are insulators.");
    if (difficulty === "easy") {
      return {
        stem: `Materials are either electrical conductors or electrical insulators. ${cap(an(plastic))} rod can be charged by rubbing it.`,
        parts: [
          table,
          pickOne("b", "(b)", `Why does the ${plastic} rod keep its charge?`, "electrons cannot flow through it easily", [["it has no electrons", "All materials contain electrons."], ["it is attracted to the ground", "Weight has nothing to do with the charge."], ["it makes new charge all the time", "Charge can only be moved, not made."]], "In an insulator the electrons are not free to move, so the charge stays where it is.")
        ]
      };
    }
    return {
      stem: `A student holds ${an(plastic)} rod and rubs it with a cloth. The rod becomes charged. The student then holds ${an(metal)} rod and rubs it in the same way, but it stays uncharged.`,
      parts: [
        table,
        explain("b", "(b)", "Explain the difference between the two results.", [
          { id: "insulator", text: `${cap(plastic)} is an insulator, so the charge stays on it`, accept: [[`insulat*`]], reject: [[`${metal} is an insulator`]] },
          { id: "conductor", text: `${cap(metal)} is a conductor, so electrons (charge) can flow through it`, accept: [["conduct*", "electron*|charge*|current|flow*|move*|metal|" + metal]], reject: [[`${plastic} is a conductor`]] },
          { id: "earth", text: "The charge flows through the student to earth", accept: [["earth*|ground*|hand|student|person|body|away"]] }
        ], 3, `Electrons can't move through the ${plastic}, so it keeps its charge. Any charge on the ${metal} rod flows straight through it and the student's body to earth.`),
        pickOne("c", "(c)", `How could the ${metal} rod be charged by rubbing?`, "hold it with an insulating handle", [["rub it for longer", "The charge would still flow to earth through the student."], ["wet the cloth first", "Water would conduct the charge away."], ["connect it to earth with a wire", "The charge would flow away even faster."]], "An insulating handle stops the charge flowing through the student to earth.")
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// ES3 · Forces between charges
// ---------------------------------------------------------------------------

type ES3 = { a: number; b: number; c: number; F: number };

export const es3: Pattern<ES3> = {
  pick(rng) {
    const [a, b] = rng.shuffle([0, 1, 2, 3, 5]).slice(0, 2);
    return { a, b, c: rng.int(0, 3), F: rng.int(12, 95) };
  },
  build(p, difficulty): QuestionContent {
    const A = RUBS[p.a];
    const B = RUBS[p.b];
    const same = A.sign === B.sign;
    if (difficulty === "easy") {
      const rows: Array<[string, string]> = [["positive and positive", "repel"], ["positive and negative", "attract"], ["negative and negative", "repel"]];
      return {
        stem: `Charged objects exert forces on each other. ${cap(A.rod)} is given a ${A.sign} charge and ${B.rod} is given a ${B.sign} charge.`,
        parts: [
          tickOne("a", "(a)", "What happens to each pair of charges? Tick one box in each row.", ["attract", "repel"], rows, 2, "Like charges repel; unlike charges attract."),
          pickOne("b", "(b)", "The two rods are brought close together. What happens?".replace("rods", "objects"), same ? "they repel" : "they attract", [[same ? "they attract" : "they repel", same ? "They have the same type of charge." : "They have opposite types of charge."], ["there is no force between them", "Both are charged, so they exert forces on each other."]], same ? "Both have the same type of charge, and like charges repel." : "They have opposite charges, and unlike charges attract.")
        ]
      };
    }
    const two: Point[] = [
      { id: "charge", text: "Charge both rods by rubbing them with a cloth", accept: [["rub*|charge both|friction"]] },
      { id: "hang", text: "Hang one rod from a thread so that it can turn freely (or place it on a watch glass)", accept: [["hang*|suspend*|thread|string|watch glass|pivot|turn freely"]] },
      { id: "near", text: "Bring the second rod close to one end of it", accept: [["bring|hold|move|place|put", "near|close|towards|next to"]] },
      { id: "result", text: "If it moves away (repels) the charges are the same; if it is attracted the charges are different", accept: [["repel*|moves away|pushed away", "same|like"], ["attract*|moves towards", "different|opposite|unlike"]], reject: [["same charges attract|like charges attract|opposite charges repel|pole*|magnet*"]] }
    ];
    const pair = ["polythene", "acetate", "perspex", "nylon"];
    return {
      stem: `A student has ${an(pair[p.c])} rod, ${an(pair[(p.c + 1) % 4])} rod, dry cloths, thread and a stand.`,
      parts: [
        explain("a", "(a)", "Describe how the student can find out whether the two rods have the same type of charge.", two, 4, "Rub both rods. Hang one from a thread and bring the other near it. Repulsion shows the charges are the same; attraction shows they are different."),
        pickOne("b", "(b)", `One rod exerts a force of ${p.F} mN on the other. What is the size of the force on the first rod?`, `${p.F} mN`, [["0 mN", "Forces always act in pairs: the second rod pushes or pulls back."], [`${2 * p.F} mN`, "The two forces are equal in size."]], "The forces are a Newton's third law pair: equal in size and opposite in direction.")
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// ES4 · Electrostatics investigations and data
// ---------------------------------------------------------------------------

type ES4 = { base: number; d: number[]; bad: number; out: number; mat: number };

export const es4: Pattern<ES4> = {
  pick(rng) {
    return { base: rng.int(20, 60), d: [rng.int(-3, 3), rng.int(-3, 3), rng.int(-3, 3)], bad: rng.int(0, 3), out: rng.pick([-15, 14, 18]), mat: rng.int(0, 3) };
  },
  accept: (p) => p.d.some((x) => x !== 0),
  build(p, difficulty): QuestionContent {
    const easy = difficulty === "easy"; // three good readings; the anomaly comes at medium
    const good = p.d.map((x) => p.base + x);
    const bad = p.base + p.out;
    const all = easy ? good : [...good.slice(0, p.bad), bad, ...good.slice(p.bad)];
    const mean = good.reduce((a, b) => a + b, 0) / 3;
    const wrong = (good.reduce((a, b) => a + b, 0) + bad) / 4;
    const rod = ["polythene", "acetate", "nylon", "perspex"][p.mat];
    return {
      stem: `A student rubs ${an(rod)} rod and measures the force it exerts on a charged ball at a fixed distance. The ${easy ? "three" : "four"} readings are ${all.join(" mN, ")} mN. The student then tests rods made of other materials.`,
      parts: [
        tickOne("a", "(a)", "Tick one box for each variable.", ["independent", "dependent", "control"], [["material of the rod", "independent"], ["force on the ball", "dependent"], ["distance between the rod and the ball", "control"]], 2, "The material is changed, the force is measured, and the distance is kept the same."),
        easy
          ? calc("b", "(b)", "Calculate the mean force.", { label: "Mean force:", answer: qty(mean, ["mN"], { sf: 2 }), errors: errors(mean, ["mN"], [[mean * 3, "Divide the total by the number of readings."]]) }, 2, [`M1 for (${good.join(" + ")}) ÷ 3`, `A1 for ${fmt(sig(mean, 3))} mN`], `(${good.join(" + ")}) ÷ 3 = ${fmt(sig(mean, 3))} mN.`)
          : calc("b", "(b)", "One reading is anomalous. Calculate the mean force, leaving out the anomaly.", { label: "Mean force:", answer: qty(mean, ["mN"], { sf: 2 }), errors: errors(mean, ["mN"], [[wrong, "Leave out the anomalous reading."], [(wrong * 4) / 3, "Leave out the anomaly when adding, too."]]) }, 2, [`M1 for leaving out ${bad} mN`, `A1 for ${fmt(sig(mean, 3))} mN`], `(${good.join(" + ")}) ÷ 3 = ${fmt(sig(mean, 3))} mN.`),
        pickOne("c", "(c)", "Why should the results for the different materials be shown on a bar chart?", "the material is a categoric variable (names, not numbers)", [["the force is always a whole number", "It is the independent variable that decides the type of graph."], ["the readings were repeated", "Repeats don't decide the type of graph."], ["a line graph can only show time", "A line graph can show any two continuous variables."]], "Bar charts are for categoric independent variables; line graphs are for continuous ones.")
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// ES5 · Charge, current and energy in discharges
// ---------------------------------------------------------------------------

type ES5 = { I: number; t: number; kV: number; mJ: number; w: number };

export const es5: Pattern<ES5> = {
  pick(rng) {
    return { I: rng.int(3, 40), t: rng.int(2, 30), kV: rng.int(3, 25), mJ: rng.int(4, 60), w: rng.int(0, 2) };
  },
  build(p, difficulty): QuestionContent {
    const what = ["a metal dome", "a car body", "a metal trolley"][p.w];
    const noun = what.replace(/^a /, "");
    if (difficulty === "medium") {
      const Q = p.I * 1e-6 * p.t; // µA for a few s
      return {
        stem: `${cap(what)} is charged. It is connected to earth by a wire. The average current in the wire is ${p.I} µA for ${p.t} s.`,
        parts: [
          formulaPart("a", "(a)", "charge"),
          calc("b", "(b)", "Calculate the charge that flows to earth.", { label: "Charge:", answer: qty(Q, ["C"], { sf: 2 }), errors: errors(Q, ["C"], [[(p.I * 1e-6) / p.t, "Charge is current multiplied by time."]]) }, 3, [`M1 for ${p.I} µA = \\(${p.I} \\times 10^{-6}\\) A`, `M1 for \\(${p.I} \\times 10^{-6} \\times ${p.t}\\)`, `A1 for \\(${fmt(p.I * p.t)} \\times 10^{-6}\\) C, or ${fmt(p.I * p.t)} µC (−1 for a power-of-ten error)`], `Q = I × t = \\(${p.I} \\times 10^{-6} \\times ${p.t} = ${fmt(p.I * p.t)} \\times 10^{-6}\\) C.`),
          explain("c", "(c)", "Explain why the current soon falls to zero.", [{ id: "uncharged", text: `All the extra charge has flowed to earth, so the ${noun} is uncharged (neutral)`, accept: [["uncharged|neutral|discharged|no charge|no more charge|no extra charge|no charge left|loses its charge|lost its charge|lost all its charge"], ["all", "charge*|electron*", "flow*|gone|earth|moved|left"]] }], 1, `Current flows only while there is charge to move. Once the ${noun} is neutral, the current stops.`)
        ]
      };
    }
    const V = p.kV * 1000;
    const E = p.mJ / 1000;
    const Q = E / V;
    return {
      stem: `A spark jumps from ${what} to earth. The voltage is ${p.kV} kV and the energy transferred is ${p.mJ} mJ. The spark lasts ${p.t} µs. (energy = charge × voltage)`,
      parts: [
        calc("a", "(a)", "Calculate the charge transferred by the spark.", { label: "Charge:", answer: qty(Q, ["C"], { sf: 2 }), errors: errors(Q, ["C"], [[E * V, "Divide the energy by the voltage."], [V / E, "Divide the energy by the voltage."]]) }, 3, [`M1 for ${p.mJ} mJ = ${fmt(E)} J and ${p.kV} kV = ${fmt(V)} V`, `M1 for ${fmt(E)} ÷ ${fmt(V)}`, `A1 for \\(${fmt(sig(Q * 1e6, 2))} \\times 10^{-6}\\) C (−1 for a power-of-ten error)`], `Q = E ÷ V = ${fmt(E)} ÷ ${fmt(V)} = \\(${fmt(sig(Q * 1e6, 3))} \\times 10^{-6}\\) C.`),
        calc("b", "(b)", "Calculate the average current in the spark.", { label: "Average current:", answer: qty(Q / (p.t * 1e-6), ["A"], { sf: 2 }), errors: errors(Q / (p.t * 1e-6), ["A"], [[Q * p.t * 1e-6, "Divide the charge by the time."]]) }, 2, [`M1 for \\(\\frac{${fmt(sig(Q * 1e6, 3))} \\times 10^{-6}}{${p.t} \\times 10^{-6}}\\)`, `A1 for ${fmt(sig(Q / (p.t * 1e-6), 2))} A (−1 for a power-of-ten error)`], `I = Q ÷ t = \\(\\frac{${fmt(sig(Q * 1e6, 3))} \\times 10^{-6}}{${p.t} \\times 10^{-6}}\\) = ${fmt(sig(Q / (p.t * 1e-6), 3))} A.`)
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// ES6 · Uses and dangers
// ---------------------------------------------------------------------------

const DANGERS = [
  { stem: "Fuel is pumped quickly through a rubber hose into an aircraft. The aircraft is connected to earth by a wire before fuelling starts.", rub: "The fuel rubs against the hose and charge builds up", fire: "the fuel vapour" },
  { stem: "Flour is blown through a plastic pipe in a factory. The factory replaces it with a metal pipe that is connected to earth.", rub: "The flour rubs against the pipe and charge builds up", fire: "the flour dust" },
  { stem: "Dry grain slides down a plastic chute into a silo. The owner fits a metal chute that is connected to earth.", rub: "The grain rubs against the chute and charge builds up", fire: "the grain dust" },
  { stem: "A road tanker empties petrol into an underground tank. The driver first connects the tanker to earth with a cable.", rub: "The petrol rubs against the hose and charge builds up", fire: "the petrol vapour" }
];
const USES6 = [
  { stem: "In a chimney, smoke particles pass through a negatively charged grid and then between positively charged plates.", part: "smoke particles", to: "plates" },
  { stem: "In a spray-painting booth, paint drops leave the nozzle with a negative charge. The metal car door being painted is positively charged.", part: "paint drops", to: "door" },
  { stem: "In a photocopier, toner powder is given a negative charge. Parts of the drum are positively charged.", part: "toner powder", to: "drum" },
  { stem: "A crop sprayer gives each drop of liquid a negative charge. The leaves become positively charged as the drops come near.", part: "drops", to: "leaves" }
];

type ES6 = { d: number; u: number };

export const es6: Pattern<ES6> = {
  pick(rng) {
    return { d: rng.int(0, 3), u: rng.int(0, 3) };
  },
  build(p, difficulty): QuestionContent {
    const D = DANGERS[p.d];
    const U = USES6[p.u];
    const danger: Point[] = [
      { id: "build", text: D.rub, accept: [["charge*|static|electrons", "build*|friction|rub*|transfer*|gain*|collect*"]] },
      { id: "spark", text: "This could cause a spark", accept: [["spark*"]] },
      { id: "fire", text: `which could ignite ${D.fire} and cause a fire or explosion`, accept: [["ignit*|explo*|fire|burn*"]] },
      { id: "earth", text: "The earth connection lets the charge flow away safely", accept: [["earth*|ground*|metal|wire|cable", "flow*|charge*|conduct*|discharge*|electrons"]] }
    ];
    const use: Point[] = [
      { id: "attract", text: `The ${U.part} are attracted to the ${U.to}, because opposite charges attract`.replace("powder are", "powder is"), accept: [["attract*", "opposite|unlike|positive*|negative*|" + U.to]], reject: [["like charges attract|same charges attract"]] },
      { id: "repel", text: `The ${U.part} repel each other, so they spread out evenly`.replace("powder repel", "powder grains repel"), accept: [["repel*", "each other|same charge|like charge*|spread*|apart"]] }
    ];
    if (difficulty === "medium") {
      return {
        stem: U.stem,
        parts: [
          explain("a", "(a)", `Explain why the ${U.part} ${U.part.endsWith("powder") ? "sticks" : "stick"} to the ${U.to}.`, use.slice(0, 1), 1, "Opposite charges attract."),
          explain("b", "(b)", `The ${U.part} all have the same type of charge. Explain what effect this has.`.replace("powder all have", "grains of powder all have"), use.slice(1), 1, "Like charges repel, so they spread out into an even spray or layer."),
          pickOne("c", "(c)", ["A lorry driver touches the door handle and feels a small shock after a dry journey. Why?", "A person walks across a nylon carpet, touches a metal tap and feels a small shock. Why?", "A child goes down a plastic slide, touches a metal post and feels a small shock. Why?", "Someone takes off a nylon jumper, touches a radiator and feels a small shock. Why?"][p.d], "charge that has built up on them flows to earth", [["the metal is connected to the mains", "No mains supply is involved."], ["protons jump from the metal to their hand", "Only electrons move."], ["metal is always charged", "The person is charged by friction, and the metal lets the charge flow."]], "Friction charges the person; touching a conductor lets the charge flow quickly to earth.")
        ]
      };
    }
    return {
      stem: D.stem,
      parts: [
        explain("a", "(a)", "Explain why there is a danger, and how the earth connection makes the process safer.", danger, 4, `${D.rub}. A spark could ignite ${D.fire}. The earth connection lets electrons flow so that charge can't build up.`),
        pickOne("b", "(b)", "Which other change would reduce the danger?", "moving the material more slowly", [["moving the material faster", "Faster movement means more friction and more charge."], ["using dry air", "Damp air lets charge leak away; dry air makes the build-up worse."], ["using a longer plastic pipe", "More rubbing against an insulator builds up more charge."]], "Slower movement means less friction, so less charge builds up.")
      ]
    };
  }
};
