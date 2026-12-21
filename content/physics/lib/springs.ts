// Springs and Hooke's law (pattern catalogue: content/physics/analysis/patterns/springs.md).
// Both papers (spec 1G). Not asked: sketching the graph (SP2: M-9), reading a drawn graph or
// scale (SP1, SP3: C-6) and plotting results (SP4: M-18). The graph's features are asked in words.
import type { QuestionContent } from "@/features/content/template";
import type { OrderSpec } from "@/features/marking/types";
import { fmt, qty, sig, type Pattern, type Point } from "./common";
import { calc, cap, errors, explain, pickOne, tickOne } from "./parts";

// ---------------------------------------------------------------------------
// SP1 / SP2 · Elastic behaviour and the force–extension graph
// ---------------------------------------------------------------------------

const ELASTIC: Point[] = [
  { id: "returns", text: "It returns to its original shape (length)", accept: [["return*|goes back|go back|regain*|recover*|back to|springs back", "original|shape|length|size|normal"]], reject: [["does not return|doesn't return|never returns|stays stretched"]] },
  { id: "removed", text: "when the force is removed", accept: [["remov*|taken off|taken away|released|let go|stops acting|unloaded", "force|load|weight|weights|it|mass|masses|stretching"]] }
];

const OBJECTS = ["a steel spring", "a rubber band", "a copper wire", "a plastic strip", "an elastic cord", "a nylon thread"];

type SP1 = { o: number; limit: number; rows: number[]; under: boolean };

const STATEMENTS: Array<[string, string]> = [
  ["The line is straight and passes through the origin.", "obeys Hooke's law"],
  ["Doubling the force doubles the extension.", "obeys Hooke's law"],
  ["The line curves, so equal extra forces give bigger and bigger extensions.", "does not obey Hooke's law"],
  ["The extension is directly proportional to the force.", "obeys Hooke's law"],
  ["The gradient of the line keeps changing.", "does not obey Hooke's law"],
  ["Force divided by extension gives a different value at every point.", "does not obey Hooke's law"]
];

export const sp1: Pattern<SP1> = {
  pick(rng) {
    return { o: rng.int(0, 5), limit: rng.int(6, 30), rows: rng.shuffle([0, 1, 2, 3, 4, 5]).slice(0, 4), under: rng.bool() };
  },
  build(p, difficulty): QuestionContent {
    const o = OBJECTS[p.o];
    const rows = p.rows.map((i) => STATEMENTS[i]);
    if (difficulty === "easy") {
      return {
        stem: `A force stretches ${o}. The material behaves elastically.`,
        parts: [
          pickOne("a", "(a)", "Which energy store of the material increases as it is stretched?", "elastic (strain) store", [["chemical store", "Chemical stores are in fuels, food and batteries."], ["nuclear store", "Nuclear stores are in the nuclei of atoms."], ["magnetic store", "The material is stretched, not moved in a magnetic field."]], "Stretching a material transfers energy to its elastic store."),
          tickOne("b", "(b)", "Each statement describes the force–extension graph of a different material. Tick one box in each row.", ["obeys Hooke's law", "does not obey Hooke's law"], rows, 3, "Hooke's law: extension is directly proportional to force, so the graph is a straight line through the origin with a constant gradient.")
        ]
      };
    }
    const F = p.under ? p.limit - 2 - (p.o % 3) : p.limit + 4 + (p.o % 3);
    const after: Point[] = p.under
      ? [
          { id: "below", text: "The force is below the elastic limit", accept: [["below|under|less than|smaller than|within|before|not reached|not passed|not exceeded|hasn't reached", "limit"], ["limit has not been reached|limit hasn't been reached|limit is not reached|limit was not reached|limit not reached|not reached the elastic limit|not passed the elastic limit|not exceeded the elastic limit"]], reject: [["above the|past the|beyond the|more than the|greater than the|bigger than the|over the"]] },
          { id: "result", text: "so it returns to its original length", accept: [["return*|goes back|go back|regain*|back to|same", "original|length|shape|size"]], reject: [["does not return|doesn't return|not return|permanent*|longer than"]] }
        ]
      : [
          { id: "below", text: "The force is above the elastic limit", accept: [["above|over|past|beyond|exceed*|more than|greater than|bigger than|passed", "limit"]], reject: [["below the|less than the|smaller than the|under the"]] },
          { id: "result", text: "so it stays longer than its original length (permanently stretched)", accept: [["permanent*|longer than|stays longer|remains longer|stay longer|stays stretched|stay stretched|remains stretched|deformed|deform*|plastic*"], ["not return|doesn't return|does not return|won't return|not go back|doesn't go back|does not go back|won't go back"]] }
        ];
    return {
      stem: `${cap(o)} has an elastic limit of ${p.limit} N.`,
      parts: [
        explain("a", "(a)", "Describe what is meant by elastic behaviour.", ELASTIC, 2, "Elastic behaviour: the material returns to its original shape when the force stretching it is removed."),
        explain("b", "(b)", `A force of ${F} N stretches it and is then removed. Explain what happens to its length.`, after, 2, p.under ? `${F} N is below the elastic limit, so the stretching is elastic and it returns to its original length.` : `${F} N is above the elastic limit, so it is permanently deformed and ends up longer than before.`),
        ...(difficulty === "hard" ? [tickOne("c", "(c)", "Each statement describes the force–extension graph of a different material. Tick one box in each row.", ["obeys Hooke's law", "does not obey Hooke's law"], rows, 3, "Hooke's law: extension is directly proportional to force, so the graph is a straight line through the origin with a constant gradient.")] : [])
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// SP3 · Extension and length
// ---------------------------------------------------------------------------

type SP3 = { l0: number; e: number; f1: number; k: number; kind: number };

export const sp3: Pattern<SP3> = {
  pick(rng) {
    return { l0: rng.int(20, 90) * 2, e: rng.int(4, 15), f1: rng.int(1, 4), k: rng.int(2, 4), kind: rng.int(0, 1) };
  },
  build(p, difficulty): QuestionContent {
    const e1 = p.e * p.f1; // mm at f1 newtons
    const f2 = p.f1 * p.k;
    const e2 = p.e * f2;
    const proportional = pickOne("b", "(b)", "The spring obeys Hooke's law. What does this mean?", "extension is directly proportional to force", [["length is directly proportional to force", "It is the extension, not the whole length: the spring has a length even with no force."], ["extension is inversely proportional to force", "A larger force gives a larger extension."], ["extension stays the same for every force", "A larger force gives a larger extension."]], "Hooke's law: extension ∝ force, up to the limit of proportionality.");
    if (difficulty === "easy") {
      return p.kind
        ? { stem: `A spring is ${p.l0} mm long with no load. A force of ${p.f1} N stretches it to a length of ${p.l0 + e1} mm.`, parts: [calc("a", "(a)", "Calculate the extension of the spring.", { label: "Extension:", answer: qty(e1, ["mm"]), errors: errors(e1, ["mm"], [[p.l0 * 2 + e1, "Subtract the original length from the new length."], [p.l0 + e1, "That is the new length: subtract the original length."]]) }, 1, [`B1 ${p.l0 + e1} − ${p.l0} = ${e1} mm`], `Extension = new length − original length = ${p.l0 + e1} − ${p.l0} = ${e1} mm.`), proportional] }
        : { stem: `A force of ${p.f1} N gives a spring an extension of ${e1} mm. The stretched spring is ${p.l0 + e1} mm long.`, parts: [calc("a", "(a)", "Calculate the original length of the spring.", { label: "Original length:", answer: qty(p.l0, ["mm"]), errors: errors(p.l0, ["mm"], [[p.l0 + 2 * e1, "Subtract the extension from the stretched length."]]) }, 1, [`B1 ${p.l0 + e1} − ${e1} = ${p.l0} mm`], `Original length = stretched length − extension = ${p.l0 + e1} − ${e1} = ${p.l0} mm.`), proportional] };
    }
    const stem = `A spring is ${p.l0} mm long with no load. It obeys Hooke's law. A load of ${p.f1} N stretches it to a length of ${p.l0 + e1} mm.`;
    if (difficulty === "medium") {
      return {
        stem,
        parts: [
          calc("a", "(a)", `Calculate the length of the spring when the load is ${f2} N.`, { label: "Length:", answer: qty(p.l0 + e2, ["mm"]), errors: errors(p.l0 + e2, ["mm"], [[e2, "That is the extension: add the original length."], [(p.l0 + e1) * p.k, "Only the extension is proportional to the force, not the whole length."]]) }, 3, [`M1 for extension at ${p.f1} N = ${e1} mm (the extension box)`, `M1 for ${e1} × ${p.k} = ${e2} mm`, `A1 for ${p.l0 + e2} mm`], `Extension at ${p.f1} N = ${e1} mm, so at ${f2} N it is ${p.k} times as big, ${e2} mm. Length = ${p.l0} + ${e2} = ${p.l0 + e2} mm.`, [{ id: "e", label: `Extension at ${p.f1} N:`, answer: qty(e1, ["mm"]), marks: 1 }]),
          calc("b", "(b)", "All the loads are removed. The elastic limit was not passed. State the length of the spring now.", { label: "Length:", answer: qty(p.l0, ["mm"]) }, 1, [`B1 ${p.l0} mm`], `It behaves elastically, so it returns to its original length, ${p.l0} mm.`)
        ]
      };
    }
    const target = p.l0 + e2 + p.e;
    const F = f2 + 1;
    return {
      stem,
      parts: [
        calc("a", "(a)", `Calculate the load that stretches the spring to a length of ${target} mm.`, { label: "Load:", answer: qty(F, ["N"], { sf: 3 }), errors: errors(F, ["N"], [[(p.f1 * target) / (p.l0 + e1), "Use the extensions, not the lengths."], [target / p.e, "Use the extension: subtract the original length first."]]) }, 3, [`M1 for extensions ${e1} mm and ${target - p.l0} mm (the extension box)`, `M1 for \\(\\frac{${target - p.l0}}{${e1}} \\times ${p.f1}\\)`, `A1 for ${F} N`], `Extensions: ${e1} mm at ${p.f1} N and ${target - p.l0} mm now. Load = ${target - p.l0} ÷ ${e1} × ${p.f1} = ${F} N.`, [{ id: "e", label: `Extension at ${target} mm:`, answer: qty(target - p.l0, ["mm"]), marks: 1 }]),
        explain("b", "(b)", "A much larger load is then used. The extension is bigger than Hooke's law predicts. Explain what this shows.", [{ id: "limit", text: "The spring has passed its limit of proportionality (elastic limit)", accept: [["limit", "past|passed|beyond|exceed*|above|over|reached|gone"], ["no longer proportional|not proportional|no longer obeys|stopped obeying|doesn't obey|does not obey"]] }], 1, "Past the limit of proportionality, the extension is no longer proportional to the force, and the graph curves.")
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// SP4 · Investigating stretching (practical)
// ---------------------------------------------------------------------------

const PLAN: Point[] = [
  { id: "original", text: "Measure the original length with a ruler", accept: [["original|initial|unstretched|starting|before|no load|without", "length|position"]] },
  { id: "load", text: "Add a known weight (mass) and measure the new length", accept: [["add*|hang*|attach*|put*|load*", "weight*|mass|masses|load*"]] },
  { id: "extension", text: "Calculate the extension as new length minus original length", accept: [["extension", "minus|subtract*|difference|take away|new length|-"]] },
  { id: "range", text: "Repeat for a range of different weights", accept: [["repeat*|different|range|several|more|each time|increas*|another", "weight*|mass|masses|load*|force*"]] },
  { id: "safety", text: "Wear goggles (or put a box under the masses) in case the sample snaps or the masses fall", accept: [["goggles|safety glasses|eye protection|box|cushion|sand|foam|clamp the stand|g-clamp|stand back"]] }
];

const SAMPLES = ["steel spring", "copper spring", "plastic spring", "rubber band", "elastic cord"];

type SP4 = { s: number; r: number; l0: number; k: number; bad: number; w: number };

export const sp4: Pattern<SP4> = {
  pick(rng) {
    return { s: rng.int(0, 4), r: rng.int(0, 2), l0: rng.int(20, 60) * 2, k: rng.int(5, 14), bad: rng.int(1, 3), w: rng.int(4, 9) };
  },
  build(p, difficulty): QuestionContent {
    const s = SAMPLES[difficulty === "medium" ? p.s % 3 : p.s]; // springs only where the data obey Hooke's law
    if (difficulty === "easy") {
      const parts = [
        tickOne("a", "(a)", "Tick one box for each variable.", ["independent", "dependent", "control"], [["force (load) on the sample", "independent"], ["extension of the sample", "dependent"], [`material of the ${s}`, "control"], [`original length of the ${s}`, "control"]], 3, "The force is changed (independent), the extension is measured (dependent), and the sample stays the same (control)."),
        pickOne("b", "(b)", `The ${s} is ${p.l0} mm long with no load. With a load it is ${p.l0 + p.k * p.w} mm long. What should the student record as the extension?`, `${p.k * p.w} mm`, [[`${p.l0 + p.k * p.w} mm`, "That is the length, not the extension."], [`${2 * p.l0 + p.k * p.w} mm`, "Subtract the original length; don't add it."]], `Extension = ${p.l0 + p.k * p.w} − ${p.l0} = ${p.k * p.w} mm.`)
      ];
      return { stem: `A student investigates how the extension of a ${s} depends on the force stretching it.`, parts };
    }
    if (difficulty === "medium") {
      const loads = [1, 2, 3, 4];
      const ext = loads.map((n) => p.k * n + (n === p.bad + 1 ? p.k - 2 : 0));
      const order: OrderSpec = {
        type: "order",
        items: [
          { id: "clamp", text: `Hang the ${s} from a clamp and stand.` },
          { id: "original", text: "Measure its length with no load." },
          { id: "hang", text: "Hang a known weight from it." },
          { id: "stretched", text: "Measure its new length." },
          { id: "work-out", text: "Work out the extension, then repeat with more weights." }
        ],
        answer: ["clamp", "original", "hang", "stretched", "work-out"]
      };
      return {
        stem: `A student investigates how a ${s} stretches. The extensions for loads of 1 N, 2 N, 3 N and 4 N are ${ext.join(" mm, ")} mm.`,
        parts: [
          { id: "a", label: "(a)", stem: "Put the steps of the method in the correct order.", boxes: [{ id: "o", label: "Order:", answer: order }], rule: { kind: "regions", box: "o", marks: 2, partial: [{ minCorrect: 3, marks: 1 }] }, markScheme: ["2 marks for all five in order", "1 mark for three in the right place"], explanation: "Set up, measure the original length, add a weight, measure the new length, then find the extension and repeat." },
          pickOne("b", "(b)", "One extension is anomalous. For which load?", `${p.bad + 1} N`, loads.filter((n) => n !== p.bad + 1).map((n) => [`${n} N`, `The others go up by ${p.k} mm for each newton: find the one that doesn't fit.`] as [string, string]), `The other extensions are ${p.k} mm for each newton. ${ext[p.bad]} mm at ${p.bad + 1} N doesn't fit.`),
          explain("c", "(c)", "Describe how to read the ruler accurately.", [{ id: "eye", text: "Read the scale at eye level (at right angles to the ruler), close to the sample", accept: [["eye level|eye-level|parallax|right angle*|perpendicular|pointer|set square|vertical|close to"]] }], 1, "Reading at eye level avoids parallax error; a pointer or set square helps too.")
        ]
      };
    }
    return {
      stem: `A student has a ${s}, a clamp and stand, a ruler and a set of 100 g masses.`,
      parts: [
        explain("a", "(a)", `Describe a method to investigate how the extension of the ${s} depends on the force stretching it. Include one safety precaution.`, PLAN, 5, "Measure the original length, add known weights one at a time, measure each new length and subtract the original length to get the extension. Repeat over a range of weights. Wear goggles in case the sample snaps."),
        calc("b", "(b)", `The student hangs ${p.w} masses of 100 g from it. Calculate the force stretching it. (g = 10 N/kg)`, { label: "Force:", answer: qty(p.w, ["N"], { alternatives: [p.w * 0.98, p.w * 0.981] }), errors: errors(p.w, ["N"], []) }, 2, [`M1 for ${fmt(p.w / 10)} kg × 10`, `A1 for ${p.w} N (−1 for a power-of-ten error)`], `Mass = ${p.w} × 0.1 kg = ${fmt(p.w / 10)} kg; W = m × g = ${p.w} N.`)
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// SP5 · Forces and energy in a stretched system
// ---------------------------------------------------------------------------

type SP5 = { m: number; f: number; h: number; o: number };

export const sp5: Pattern<SP5> = {
  pick(rng) {
    return { m: rng.int(4, 30) * 50, f: rng.int(13, 22), h: rng.int(20, 90), o: rng.int(0, 3) };
  },
  build(p, difficulty): QuestionContent {
    const m = p.m / 1000;
    const W = m * 10;
    const T = sig((W * p.f) / 10, 3);
    const net = T - W;
    const a = net / m;
    const alt = (f: (g: number) => number) => [f(9.8), f(9.81)];
    const stem = `A ${fmt(p.m)} g mass hangs from a spring. It is pulled down and released. At the moment of release the spring pulls it up with a force of ${fmt(T)} N. (g = 10 N/kg)`;
    if (difficulty === "medium") {
      return {
        stem,
        parts: [
          calc("a", "(a)", "Calculate the resultant force on the mass at the moment of release.", { label: "Resultant force:", answer: qty(net, ["N"], { sf: 2, alternatives: alt((g) => T - m * g) }), errors: errors(net, ["N"], [[T + W, "The weight acts downwards: subtract it."]]) }, 2, [`M1 for weight = ${fmt(m)} × 10 = ${fmt(W)} N (the weight box)`, `A1 for ${fmt(T)} − ${fmt(W)} = ${fmt(sig(net, 3))} N`], `Weight = ${fmt(W)} N, so the resultant is ${fmt(T)} − ${fmt(W)} = ${fmt(sig(net, 3))} N upwards.`, [{ id: "w", label: "Weight:", answer: qty(W, ["N"], { alternatives: alt((g) => m * g) }), marks: 1 }]),
          pickOne("b", "(b)", "In which direction does the resultant force act?", "upwards", [["downwards", "The spring's pull is larger than the weight."], ["there is no resultant force", "The two forces are different sizes."]], "The upward pull of the spring is larger than the weight."),
          pickOne("c", "(c)", "What happens to the pull of the spring as the mass moves up?", "it decreases", [["it increases", "The extension is getting smaller, so the force is too."], ["it stays the same", "By Hooke's law, the force depends on the extension."]], "As the mass rises the extension decreases, so by Hooke's law the force decreases.")
        ]
      };
    }
    const ENERGY: Point[] = [
      { id: "elastic", text: "Energy is transferred from the elastic store of the band", accept: [["elastic|strain"]] },
      { id: "kinetic", text: "to the kinetic store of the ball as it is launched", accept: [["kinetic|ke"]] },
      { id: "gravitational", text: "The kinetic energy is transferred to the gravitational potential store as it rises", accept: [["gravitational|gpe|gravitational potential"]] },
      { id: "thermal", text: "Some energy is transferred to the thermal store of the surroundings by air resistance", accept: [["thermal|heat|surroundings|air resistance"]] }
    ];
    const thing = ["ball", "toy rocket", "foam dart", "rubber stopper"][p.o];
    const pts = ENERGY.map((e) => ({ ...e, text: e.text.replace("the ball", `the ${thing}`) }));
    const mg = 20 + (p.m % 700) / 10;
    const E = (mg / 1000) * 10 * (p.h / 10);
    return p.o % 2 === 0 || p.m % 100 === 0
      ? {
          stem: `A stretched elastic band launches a ${thing} of mass ${fmt(mg)} g vertically upwards. The ${thing} rises ${fmt(p.h / 10)} m. (g = 10 N/kg)`,
          parts: [
            explain("a", "(a)", `Describe the energy transfers from when the band is released until the ${thing} reaches its highest point.`, pts, 4, `Elastic store of the band → kinetic store of the ${thing} → gravitational potential store, with some transferred to the thermal store of the surroundings.`),
            calc("b", "(b)", `Calculate the gravitational potential energy gained by the ${thing}.`, { label: "GPE gained:", answer: qty(E, ["J"], { sf: 2, alternatives: alt((g) => (mg / 1000) * g * (p.h / 10)) }), errors: errors(E, ["J"], [[mg / 1000 / (p.h / 10), "GPE = m × g × h."]]) }, 2, [`M1 for ${fmt(mg / 1000)} × 10 × ${fmt(p.h / 10)}`, `A1 for ${fmt(sig(E, 2))} J (−1 for a power-of-ten error)`], `GPE = m × g × h = ${fmt(mg / 1000)} × 10 × ${fmt(p.h / 10)} = ${fmt(sig(E, 3))} J.`)
          ]
        }
      : {
          stem,
          parts: [
            calc("a", "(a)", "Calculate the acceleration of the mass at the moment of release.", { label: "Acceleration:", answer: qty(a, ["m/s²", "N/kg"], { sf: 2, alternatives: alt((g) => (T - m * g) / m) }), errors: errors(a, ["m/s²"], [[T / m, "Use the resultant force: subtract the weight."]]) }, 4, [`M1 for weight = ${fmt(W)} N`, `M1 for resultant = ${fmt(T)} − ${fmt(W)} = ${fmt(sig(net, 3))} N (the resultant box)`, `M1 for ${fmt(sig(net, 3))} ÷ ${fmt(m)}`, `A1 for ${fmt(sig(a, 2))} m/s²`], `Resultant = ${fmt(sig(net, 3))} N; a = F ÷ m = ${fmt(sig(net, 3))} ÷ ${fmt(m)} = ${fmt(sig(a, 3))} m/s².`, [{ id: "f", label: "Resultant force:", answer: qty(net, ["N"], { sf: 2, alternatives: alt((g) => T - m * g) }), marks: 2 }]),
            explain("b", "(b)", "Explain how the acceleration changes as the mass starts to move up.", [
              { id: "extension", text: "The extension of the spring decreases, so its upward pull decreases", accept: [["extension|pull|tension|spring force|upward force|force from the spring|force of the spring", "decreas*|less|smaller|lower|reduc*"]] },
              { id: "resultant", text: "so the resultant force decreases", accept: [["resultant|net force|unbalanced force", "decreas*|less|smaller|lower|reduc*"]] },
              { id: "acceleration", text: "so the acceleration decreases", accept: [["acceleration", "decreas*|less|smaller|lower|reduc*"]], reject: [["acceleration increases"]] }
            ], 3, "Less extension means a smaller upward force (Hooke's law), a smaller resultant force, and so a smaller acceleration.")
          ]
        };
  }
};
