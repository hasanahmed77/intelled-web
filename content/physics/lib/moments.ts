// Moments and centre of gravity (pattern catalogue: content/physics/analysis/patterns/moments.md).
// Physics-only (spec 1I: 1.30P–1.33P), so Paper 2 only. Beams are described in words with
// distances from the pivot; diagrams to read need C-6 and the weight arrow (MT5) needs M-9.
import type { QuestionContent } from "@/features/content/template";
import { fmt, formulaPart, qty, sig, unitBox, type Pattern, type Point } from "./common";
import { calc, errors, explain, pickOne } from "./parts";

const NM = ["N m"];

// ---------------------------------------------------------------------------
// MT1 / MT3 · Moment = force × perpendicular distance
// ---------------------------------------------------------------------------

const LEVERS = [
  { who: "a spanner", at: "the nut", cm: [15, 40], F: [40, 180], longer: "a longer spanner" },
  { who: "a door handle lever", at: "the pivot", cm: [8, 14], F: [10, 40], longer: "a longer handle" },
  { who: "a gate", at: "the hinge", cm: [80, 160], F: [15, 60], longer: "the edge further from the hinge" },
  { who: "a wheel wrench", at: "the wheel nut", cm: [30, 60], F: [100, 350], longer: "a longer wrench" }
];

type MT1 = { o: number; F: number; d: number; F2: number; d2: number; same: boolean };

export const mt1: Pattern<MT1> = {
  pick(rng) {
    const o = rng.int(0, 3);
    const L = LEVERS[o];
    return { o, F: rng.int(L.F[0] / 5, L.F[1] / 5) * 5, d: rng.int(L.cm[0], L.cm[1]), F2: rng.int(L.F[0] / 5, L.F[1] / 5) * 5, d2: rng.int(L.cm[0], L.cm[1]), same: rng.bool() };
  },
  accept: (p, difficulty) => difficulty !== "hard" || (p.F !== p.F2 && Math.abs(p.F * p.d - p.F2 * p.d2) > 0.15 * p.F * p.d),
  build(p, difficulty): QuestionContent {
    const L = LEVERS[p.o];
    const d = p.d / 100;
    const M = p.F * d;
    if (difficulty === "easy") {
      return {
        stem: `A force of ${p.F} N acts at right angles to ${L.who}, ${fmt(d)} m from ${L.at}.`,
        parts: [
          formulaPart("a", "(a)", "moment"),
          calc("b", "(b)", `Calculate the moment of the force about ${L.at}.`, { label: "Moment:", answer: qty(M, NM, { sf: 3 }), errors: errors(M, NM, [[p.F / d, "Multiply the force by the distance."]]) }, 2, [`M1 for ${p.F} × ${fmt(d)}`, `A1 for ${fmt(sig(M, 3))} N m`], `Moment = F × d = ${p.F} × ${fmt(d)} = ${fmt(sig(M, 3))} N m.`),
          { id: "c", label: "(c)", stem: "Give the unit of moment.", boxes: [{ id: "u", label: "Unit:", answer: unitBox(NM) }], rule: { kind: "all", marks: 1 }, markScheme: ["B1 N m (or N cm)"], explanation: "Force (N) × distance (m) gives N m. It is not N/m." }
        ]
      };
    }
    const more: Point[] = [
      { id: "force", text: "Use a larger force", accept: [["larger|bigger|greater|more|increas*|stronger|harder", "force|push|pull|harder"]] },
      { id: "distance", text: `Apply the force further from the pivot (${L.longer})`, accept: [["further|farther|longer|increas*|larger|bigger|greater|end", "pivot|distance|handle|spanner|wrench|away|hinge|nut|lever|edge|end"]] }
    ];
    if (difficulty === "medium") {
      return {
        stem: `A force of ${p.F} N acts at right angles to ${L.who}, ${p.d} cm from ${L.at}.`,
        parts: [
          calc("a", "(a)", `Calculate the moment of the force about ${L.at} in N m.`, { label: "Moment:", answer: qty(M, NM, { sf: 2 }), errors: errors(M, NM, [[p.F / d, "Multiply the force by the distance."]]) }, 3, [`B1 for ${p.d} cm = ${fmt(d)} m (the distance box)`, `M1 for ${p.F} × ${fmt(d)}`, `A1 for ${fmt(sig(M, 3))} N m (−1 for a power-of-ten error)`], `Moment = ${p.F} × ${fmt(d)} = ${fmt(sig(M, 3))} N m.`, [{ id: "d", label: "Distance in m:", answer: qty(d, ["m"], { pot: false }), marks: 1 }]),
          explain("b", "(b)", "Give two ways to increase the moment.", more, 2, "Moment = force × perpendicular distance from the pivot, so increase either one."),
          pickOne("c", "(c)", "Which distance is used to calculate a moment?", "the perpendicular distance from the pivot to the line of the force", [["the length of the whole lever", "Only the distance from the pivot to the force counts."], ["the distance from the force to the centre of gravity", "Measure from the pivot."], ["the shortest distance from the force to the ground", "Measure from the pivot."]], "The distance is measured from the pivot, at right angles to the force's line of action.")
        ]
      };
    }
    const M2 = (p.F2 * p.d2) / 100;
    const total = p.same ? M + M2 : Math.abs(M - M2);
    return {
      stem: `Two forces act at right angles to a lever. One is ${p.F} N at ${p.d} cm from the pivot and turns it clockwise. The other is ${p.F2} N at ${p.d2} cm from the pivot and turns it ${p.same ? "clockwise too" : "anticlockwise"}.`,
      parts: [
        calc("a", "(a)", "Calculate the size of the resultant moment about the pivot in N m.", { label: "Resultant moment:", answer: qty(total, NM, { sf: 2 }), errors: errors(total, NM, [[p.same ? Math.abs(M - M2) : M + M2, p.same ? "Both moments turn it the same way: add them." : "The moments turn it opposite ways: subtract them."]]) }, 4, [`M1 for ${p.F} × ${fmt(d)} = ${fmt(sig(M, 3))} N m (the first box)`, `M1 for ${p.F2} × ${fmt(p.d2 / 100)} = ${fmt(sig(M2, 3))} N m (the second box)`, `M1 for ${p.same ? "adding" : "subtracting"}`, `A1 for ${fmt(sig(total, 3))} N m`], `${fmt(sig(M, 3))} ${p.same ? "+" : "and"} ${fmt(sig(M2, 3))} N m ${p.same ? "" : "act in opposite directions, so the difference is "}${p.same ? `= ${fmt(sig(total, 3))}` : fmt(sig(total, 3))} N m.`, [
          { id: "m1", label: "Moment of the first force:", answer: qty(M, NM, { sf: 2 }), marks: 1 },
          { id: "m2", label: "Moment of the second force:", answer: qty(M2, NM, { sf: 2 }), marks: 1 }
        ]),
        pickOne("b", "(b)", "Which way does the lever turn?", p.same || M > M2 ? "clockwise" : "anticlockwise", [[p.same || M > M2 ? "anticlockwise" : "clockwise", "Compare the two moments: the lever turns the way of the larger total."], ["it stays balanced", "The clockwise and anticlockwise moments are not equal."]], `The larger total moment is ${p.same || M > M2 ? "clockwise" : "anticlockwise"}.`)
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// MT2 · Principle of moments
// ---------------------------------------------------------------------------

const PRINCIPLE: Point[] = [
  { id: "equal", text: "The total clockwise moment equals the total anticlockwise moment about the pivot", accept: [["clockwise", "anticlockwise|anti-clockwise|counterclockwise", "equal*|same|balance*|="], ["sum|total", "clockwise", "anticlockwise|anti-clockwise|counterclockwise"]], reject: [["clockwise force"]] },
  { id: "equilibrium", text: "when the object is balanced (in equilibrium)", accept: [["equilibrium|balanced|not turning|not moving|not rotating|stationary|at rest"]] }
];

type MT2 = { w1: number; d1: number; d2: number; L: number; beam: number; x: number; kind: boolean };

export const mt2: Pattern<MT2> = {
  pick(rng) {
    return { w1: rng.int(20, 50) * 10, d1: rng.int(8, 25), d2: rng.int(6, 25), L: rng.int(4, 12), beam: rng.int(10, 60) * 10, x: rng.int(1, 9), kind: rng.bool() };
  },
  // both children weigh 200 N to 600 N
  accept: (p, difficulty) => p.d1 !== p.d2 && (difficulty === "hard" || (p.w1 * p.d1 <= 600 * p.d2 && p.w1 * p.d1 >= 200 * p.d2)),
  build(p, difficulty): QuestionContent {
    const d1 = p.d1 / 10;
    const d2 = p.d2 / 10;
    const M = p.w1 * d1;
    if (difficulty !== "hard") {
      const w2 = M / d2;
      const principle = explain("a", "(a)", "State the principle of moments.", PRINCIPLE, 2, "For an object in equilibrium, the sum of the clockwise moments about any point equals the sum of the anticlockwise moments about that point.");
      if (difficulty === "easy" || !p.kind) {
        const w = sig(w2, 2);
        return {
          stem: `Two children sit on a see-saw, one on each side of the pivot. It is balanced. One child weighs ${p.w1} N and sits ${fmt(d1)} m from the pivot. The other sits ${fmt(d2)} m from the pivot.`,
          parts: [
            ...(difficulty === "easy" ? [] : [principle]),
            calc(difficulty === "easy" ? "a" : "b", difficulty === "easy" ? "(a)" : "(b)", "Calculate the weight of the other child.", { label: "Weight:", answer: qty(w2, ["N"], { sf: 2 }), errors: errors(w2, ["N"], [[(p.w1 * d2) / d1, "Moment = force × distance on each side: the child nearer the pivot is heavier."]]) }, 3, [`M1 for ${p.w1} × ${fmt(d1)} = ${fmt(M)} N m (the moment box)`, `M1 for ${fmt(M)} ÷ ${fmt(d2)}`, `A1 for ${fmt(w)} N`], `Clockwise moment = anticlockwise moment: ${fmt(M)} = W × ${fmt(d2)}, so W = ${fmt(sig(w2, 3))} N.`, [{ id: "m", label: "Moment of the first child:", answer: qty(M, NM, { sf: 3 }), marks: 1 }]),
            ...(difficulty === "easy" ? [pickOne("b", "(b)", "The first child moves further from the pivot. What happens?", "the first child's side goes down", [["the other child's side goes down", "Moving further out increases the first child's moment."], ["the see-saw stays balanced", "The first child's moment is now larger."]], "A larger distance gives a larger moment on that side, so it goes down.")] : [])
          ]
        };
      }
      const wB = Math.round((M / d2) / 5) * 5;
      const x = M / wB;
      return {
        stem: `A uniform plank is balanced on a pivot at its centre. A box of weight ${p.w1} N is ${fmt(d1)} m to the left of the pivot. A second box of weight ${wB} N is placed on the right so that the plank stays level.`,
        parts: [
          principle,
          calc("b", "(b)", "Calculate the distance of the second box from the pivot.", { label: "Distance:", answer: qty(x, ["m"], { sf: 2 }), errors: errors(x, ["m"], [[(d1 * wB) / p.w1, "Force × distance must be the same on each side."]]) }, 3, [`M1 for ${p.w1} × ${fmt(d1)} = ${fmt(M)} N m (the moment box)`, `M1 for ${fmt(M)} ÷ ${wB}`, `A1 for ${fmt(sig(x, 2))} m`], `${fmt(M)} = ${wB} × d, so d = ${fmt(sig(x, 3))} m.`, [{ id: "m", label: "Moment of the first box:", answer: qty(M, NM, { sf: 3 }), marks: 1 }])
        ]
      };
    }
    // hard: uniform beam on two end supports with a load; moments about the left support
    const L = p.L;
    const dist = sig((L * p.x) / 10, 3);
    const right = (p.beam * (L / 2) + p.w1 * dist) / L;
    const left = p.beam + p.w1 - right;
    return {
      stem: `A uniform beam ${L} m long weighs ${p.beam} N. It rests on a support at each end. A crate of weight ${p.w1} N stands on the beam ${fmt(dist)} m from the left support.`,
      parts: [
        pickOne("a", "(a)", "Where does the weight of the beam act?", "at its centre", [["at the left support", "The beam is uniform, so its centre of gravity is at its middle."], ["at the crate", "That is where the crate's weight acts."], ["spread equally over the two ends", "Its weight can be taken to act at one point: the centre of gravity."]], "A uniform beam's centre of gravity is at its midpoint."),
        calc("b", "(b)", "By taking moments about the left support, calculate the upward force from the right support.", { label: "Force from the right support:", answer: qty(right, ["N"], { sf: 2 }), errors: errors(right, ["N"], [[(p.w1 * dist) / L, "Include the weight of the beam, acting at its centre."]]) }, 4, [`M1 for ${p.beam} × ${fmt(L / 2)} and ${p.w1} × ${fmt(dist)}`, `M1 for total clockwise moment = ${fmt(sig(right * L, 4))} N m (the moment box)`, `M1 for ÷ ${L}`, `A1 for ${fmt(sig(right, 3))} N`], `Clockwise: ${p.beam} × ${fmt(L / 2)} + ${p.w1} × ${fmt(dist)} = ${fmt(sig(right * L, 4))} N m. Anticlockwise: R × ${L}. So R = ${fmt(sig(right, 3))} N.`, [{ id: "m", label: "Total clockwise moment:", answer: qty(right * L, NM, { sf: 3 }), marks: 2 }]),
        calc("c", "(c)", "Calculate the upward force from the left support.", { label: "Force from the left support:", answer: qty(left, ["N"], { sf: 2 }), errors: errors(left, ["N"], [[p.beam + p.w1 + right, "The two upward forces together equal the total weight."]]) }, 2, [`M1 for ${p.beam} + ${p.w1} − ${fmt(sig(right, 3))}`, `A1 for ${fmt(sig(left, 3))} N`], `Up = down: ${p.beam + p.w1} − ${fmt(sig(right, 3))} = ${fmt(sig(left, 3))} N.`)
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// MT4 / MT5 · Support forces as a load moves; centre of gravity
// ---------------------------------------------------------------------------

const WALKERS = [
  { who: "A painter", on: "a plank" },
  { who: "A cat", on: "a shelf" },
  { who: "A gymnast", on: "a beam" },
  { who: "A lorry", on: "a bridge" }
];

type MT4 = { o: number; toRight: boolean; w: number; b: number };

export const mt4: Pattern<MT4> = {
  pick(rng) {
    return { o: rng.int(0, 3), toRight: rng.bool(), w: rng.int(0, 10), b: rng.int(0, 10) };
  },
  build(p, difficulty): QuestionContent {
    const o = WALKERS[p.o];
    const W = [500 + p.w * 40, 30 + p.w * 2, 400 + p.w * 25, 60000 + p.w * 5000][p.o];
    const B = [100 + p.b * 20, 20 + p.b * 2, 800 + p.b * 50, 200000 + p.b * 20000][p.o];
    const near = p.toRight ? "right" : "left";
    const far = p.toRight ? "left" : "right";
    const stem = `${o.who} of weight ${fmt(W)} N is at the middle of ${o.on} that rests on two supports, one at each end. The uniform ${o.on.slice(2)} weighs ${fmt(B)} N.`;
    const half = (W + B) / 2;
    const first = calc("a", "(a)", "Calculate the upward force from each support.", { label: "Force from each support:", answer: qty(half, ["N"], { sf: 3 }), errors: errors(half, ["N"], [[W + B, "The two supports share the total weight equally."], [W / 2, `Include the weight of the ${o.on.slice(2)}.`]]) }, 2, [`M1 for (${fmt(W)} + ${fmt(B)}) ÷ 2`, `A1 for ${fmt(half)} N`], `By symmetry each support takes half of the total weight: ${fmt(W + B)} ÷ 2 = ${fmt(half)} N.`);
    if (difficulty === "easy") {
      return {
        stem,
        parts: [
          first,
          pickOne("b", "(b)", `The ${o.who.slice(2)} moves towards the ${near} support. Which support force increases?`, `the ${near} support force`, [[`the ${far} support force`, "The load is moving away from that support."], ["both support forces", "Their total stays equal to the total weight."], ["neither support force", "The load's moment about each support changes."]], `The load is closer to the ${near} support, so that support takes more of it.`)
        ]
      };
    }
    // the supports swapped round ("left support force increases" when it falls) must not score
    const says = (side: string, verbs: string[]) => verbs.flatMap((v) => [`${side} support force ${v}`, `${side} force ${v}`, `from the ${side} support ${v}`, `from the ${side} ${v}`, `on the ${side} support ${v}`, `at the ${side} support ${v}`]).join("|");
    const upVerbs = ["increases", "is bigger", "gets bigger", "is greater", "rises", "goes up"];
    const downVerbs = ["decreases", "is smaller", "gets smaller", "is less", "falls", "goes down"];
    const swapped = [[`${says(far, upVerbs)}|${says(near, downVerbs)}|both forces increase|both increase|both decrease`]];
    const change: Point[] = [
      { id: "near", text: `The force from the ${near} support increases`, accept: [[`${near}|nearer|nearest|closer|closest`, "increas*|bigger|greater|larger|more|rises"]], reject: swapped },
      { id: "far", text: `The force from the ${far} support decreases`, accept: [[`${far}|further|farther|other`, "decreas*|smaller|less|lower|falls|reduc*"]], reject: swapped },
      { id: "moment", text: `because the moment of the load about the ${far} support increases`, accept: [["moment*|turning effect", "increas*|bigger|greater|larger|chang*|distance|decreas*"]] },
      { id: "total", text: "The total upward force stays equal to the total weight", accept: [["total|sum|add*|together", "same|equal*|constant|weight"]] }
    ];
    return {
      stem,
      parts: [
        first,
        explain("b", "(b)", `The ${o.who.slice(2)} moves towards the ${near} support. Explain how the force from each support changes.`, change, difficulty === "medium" ? 3 : 4, `Taking moments about the ${far} support, the load's distance (and moment) increases, so the ${near} support must push harder. The two forces always add up to the total weight, so the ${far} force falls by the same amount.`),
        ...(difficulty === "medium"
          ? [
              pickOne("c", "(c)", "What is the centre of gravity of an object?", "the point where its whole weight seems to act", [["the point where it touches the ground", "The weight acts from a point inside (or near) the object."], ["the heaviest part of the object", "It is an average position, not one part."], ["the pivot it turns about", "The pivot can be anywhere."]], "The weight of an object can be taken to act through one point: its centre of gravity.")
            ]
          : [])
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// MT5 · Equilibrium of a hanging object
// ---------------------------------------------------------------------------

const HUNG = ["a picture", "a lamp", "a sign", "a plant basket", "a bird feeder"];

type MT5 = { o: number; W: number; x: number };

export const mt5: Pattern<MT5> = {
  pick(rng) {
    return { o: rng.int(0, 4), W: rng.int(6, 40), x: rng.int(2, 9) };
  },
  build(p): QuestionContent {
    const o = HUNG[p.o];
    const arm = p.x / 10 + 0.2;
    const arm2 = arm / 2;
    const bar = 4 + (p.x % 4) * 2;
    const T = p.W * arm + bar * arm2;
    return {
      stem: `${o[0].toUpperCase()}${o.slice(1)} of weight ${p.W} N hangs from the end of a uniform horizontal bar. The bar is ${fmt(arm)} m long, weighs ${bar} N and is fixed to a wall by a hinge at its other end.`,
      parts: [
        calc("a", "(a)", "Calculate the total clockwise moment of the two weights about the hinge.", { label: "Total moment:", answer: qty(T, NM, { sf: 2 }), errors: errors(T, NM, [[p.W * arm, "Include the weight of the bar, acting at its centre."], [(p.W + bar) * arm, "The bar's weight acts at its centre, half-way along."]]) }, 3, [`M1 for ${p.W} × ${fmt(arm)} = ${fmt(sig(p.W * arm, 3))} N m (the first box)`, `M1 for ${bar} × ${fmt(arm2)} = ${fmt(sig(bar * arm2, 3))} N m added`, `A1 for ${fmt(sig(T, 3))} N m`], `${p.W} × ${fmt(arm)} + ${bar} × ${fmt(arm2)} = ${fmt(sig(T, 3))} N m.`, [{ id: "m", label: `Moment of the ${o.slice(2)}:`, answer: qty(p.W * arm, NM, { sf: 2 }), marks: 1 }]),
        calc("b", "(b)", "A vertical wire attached to the bar half-way along holds it level. Calculate the tension in the wire.", { label: "Tension:", answer: qty(T / arm2, ["N"], { sf: 2 }), errors: errors(T / arm2, ["N"], [[T / arm, "The wire is half-way along the bar."], [p.W + bar, "The hinge also pushes on the bar: use moments, not just up = down."]]) }, 2, [`M1 for ${fmt(sig(T, 3))} ÷ ${fmt(arm2)}`, `A1 for ${fmt(sig(T / arm2, 2))} N`], `Anticlockwise moment = clockwise moment: tension × ${fmt(arm2)} = ${fmt(sig(T, 3))}, so tension = ${fmt(sig(T / arm2, 3))} N.`)
      ]
    };
  }
};
