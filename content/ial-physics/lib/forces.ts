// Forces, Newton's laws and momentum (pattern catalogue: content/ial-physics/analysis/patterns/forces-and-momentum.md). Unit 1, spec 1C.
// Free-body diagrams are asked as a selection of the forces that act (drawing: M-9).
import type { QuestionContent, QuestionPart } from "@/features/content/template";
import type { SelectSpec } from "@/features/marking/types";
import { G_ACC, calc, errors, explain, fmt, lettered, pickOne, pr, qty, sig, slug, type Pattern, type Point } from "./common";

const MS = ["m s⁻¹", "m/s"];
const MS2 = ["m s⁻²", "m/s^2"];

// ---------------------------------------------------------------------------
// FM1 · ΣF = ma, free-body diagrams, lifts
// ---------------------------------------------------------------------------

const VEHICLES = [
  { what: "A lorry", m: [3000, 9000], F: [4000, 12000] },
  { what: "A car", m: [900, 1600], F: [2000, 6000] },
  { what: "A motorcycle and rider", m: [250, 400], F: [800, 2500] },
  { what: "A small van", m: [1500, 2500], F: [2500, 7000] }
];

const FBD: Array<{ scene: string; acts: string[]; not: string[] }> = [
  { scene: "a book resting on a horizontal table", acts: ["weight", "normal contact force from the table"], not: ["friction", "the book's push on the table", "air resistance"] },
  { scene: "a skydiver falling at terminal velocity", acts: ["weight", "air resistance (drag)"], not: ["normal contact force", "upthrust from the parachute bag", "the skydiver's pull on the Earth"] },
  { scene: "a box being pulled at constant velocity along a rough floor by a horizontal rope", acts: ["weight", "normal contact force from the floor", "tension in the rope", "friction"], not: ["the box's pull on the rope", "air resistance"] },
  { scene: "a ball hanging at rest on a string", acts: ["weight", "tension in the string"], not: ["normal contact force", "the ball's pull on the string", "friction"] }
];

type FM1 = { w: number; m: number; F: number; R: number; scene: number; mass: number; acc: number; k: number };

export const fm1: Pattern<FM1> = {
  pick(rng) {
    const w = rng.int(0, VEHICLES.length - 1);
    const v = VEHICLES[w];
    const m = rng.int(v.m[0] / 50, v.m[1] / 50) * 50;
    const F = rng.int(v.F[0] / 100, v.F[1] / 100) * 100;
    return { w, m, F, R: rng.int(2, 6) * 100, scene: rng.int(0, FBD.length - 1), mass: rng.int(50, 95), acc: rng.int(5, 30) / 10, k: rng.int(0, 1) };
  },
  accept: (p) => p.F > p.R + 300 && p.R / p.F > 0.1,
  build(p, difficulty): QuestionContent {
    const v = VEHICLES[p.w];
    const a = (p.F - p.R) / p.m;
    const accel = calc("a", "(a)", "Calculate the acceleration.", { label: "Acceleration:", answer: qty(a, MS2, { sf: 2 }), errors: errors(a, MS2, [[p.F / p.m, "Use the resultant force: the forward force minus the resistive force."], [(p.F + p.R) / p.m, "The resistive force acts backwards: subtract it."]]) }, 2, ["M1 ΣF = ma with the resultant force", `A1 ${pr(a, 2)} m s⁻²`], `Resultant force = ${p.F} − ${p.R} = ${p.F - p.R} N. a = ${p.F - p.R} ÷ ${fmt(p.m)} = ${fmt(sig(a, 3))} m s⁻².`);
    const f = FBD[p.scene];
    const items = [...f.acts, ...f.not].sort();
    const spec: SelectSpec = { type: "select", options: items.map((t) => ({ id: slug(t), text: t })), answers: f.acts.map(slug) };
    const fbd: QuestionPart = {
      id: "b",
      label: "(b)",
      stem: `A free-body force diagram is drawn for ${f.scene}. Tick every force that should be on the diagram.`,
      boxes: [{ id: "s", label: "Forces:", answer: spec }],
      rule: { kind: "regions", box: "s", marks: 2, partial: [{ minCorrect: f.acts.length - 1, marks: 1 }] },
      markScheme: [`2 marks: ${f.acts.join(", ")} (a mark is lost for each wrong tick)`],
      explanation: `A free-body diagram shows only the forces acting ON the object: ${f.acts.join(", ")}. Forces the object exerts on other things are not drawn.`
    };
    if (difficulty === "easy") {
      return { stem: `${v.what} of mass ${fmt(p.m)} kg moves along a straight horizontal road. The forward force on it is ${fmt(p.F)} N and the total resistive force is ${p.R} N.`, parts: [accel, fbd] };
    }
    // lift: scales reading
    const W = p.mass * G_ACC;
    const up = p.k === 0;
    const reading = p.mass * (G_ACC + (up ? p.acc : -p.acc));
    const lift = calc("c", "(c)", `${difficulty === "hard" ? "In a separate situation, a" : "A"} person of mass ${p.mass} kg stands on weighing scales in a lift. The lift ${up ? "starts moving upwards, accelerating" : "starts moving downwards, accelerating"} at ${fmt(p.acc)} m s⁻². Calculate the reading on the scales in newtons. g = ${G_ACC} m s⁻².`, { label: "Reading:", answer: qty(reading, ["N"], { sf: 3 }), errors: errors(reading, ["N"], [[W, "The person accelerates, so the scale force is not equal to the weight."], [p.mass * (G_ACC + (up ? -p.acc : p.acc)), up ? "Accelerating upwards needs an upward resultant: the scale force is bigger than the weight." : "Accelerating downwards needs a downward resultant: the scale force is less than the weight."]]) }, 3, ["M1 weight = mg", "M1 R − mg = ma (with the right sign)", `A1 ${pr(reading, 3)} N`], `Taking ${up ? "up" : "down"} as positive: ${up ? "R − mg" : "mg − R"} = ma, so R = ${p.mass} × (${G_ACC} ${up ? "+" : "−"} ${fmt(p.acc)}) = ${fmt(sig(reading, 4))} N.`);
    if (difficulty === "medium") return { stem: `${v.what} of mass ${fmt(p.m)} kg moves along a straight horizontal road. The forward force on it is ${fmt(p.F)} N and the total resistive force is ${p.R} N.`, parts: lettered([accel, lift]) };
    // hard: connected masses over a pulley
    const m1 = (p.mass % 5) / 10 + 0.3;
    const m2 = m1 + (p.R / 1000 + 0.1);
    const aa = ((m2 - m1) * G_ACC) / (m1 + m2);
    const T = m1 * (G_ACC + aa);
    return {
      stem: `Two masses, ${pr(m1, 2)} kg and ${pr(m2, 2)} kg, are joined by a light string that passes over a frictionless pulley. The masses hang vertically and are released from rest. g = ${G_ACC} m s⁻².`,
      parts: [
        calc("a", "(a)", "Calculate the acceleration of the masses.", { label: "Acceleration:", answer: qty(aa, MS2, { sf: 2 }), errors: errors(aa, MS2, [[((m2 - m1) * G_ACC) / m2, "The resultant force accelerates both masses: divide by the total mass."], [(m2 - m1) * G_ACC, "Divide the resultant force by the total mass."]]) }, 3, ["M1 resultant force = (m₂ − m₁)g", "M1 a = resultant ÷ total mass", `A1 ${pr(aa, 2)} m s⁻²`], `Resultant force = (${fmt(sig(m2, 2))} − ${fmt(sig(m1, 2))}) × ${G_ACC} = ${fmt(sig((m2 - m1) * G_ACC, 3))} N. a = ${fmt(sig((m2 - m1) * G_ACC, 3))} ÷ ${fmt(sig(m1 + m2, 2))} = ${fmt(sig(aa, 3))} m s⁻².`),
        calc("b", "(b)", "Calculate the tension in the string.", { label: "Tension:", answer: qty(T, ["N"], { sf: 2 }), errors: errors(T, ["N"], [[m1 * G_ACC, "The lighter mass accelerates upwards, so the tension is more than its weight."], [m2 * G_ACC, "The heavier mass accelerates downwards, so the tension is less than its weight."]]) }, 2, ["M1 T − m₁g = m₁a (or m₂g − T = m₂a)", `A1 ${pr(T, 2)} N`], `For the lighter mass: T − ${fmt(sig(m1, 2))} × ${G_ACC} = ${fmt(sig(m1, 2))} × ${fmt(sig(aa, 3))}, so T = ${fmt(sig(T, 3))} N.`),
        lift
      ].map((x, i) => ({ ...x, id: "abc"[i], label: `(${"abc"[i]})` }))
    };
  }
};

// ---------------------------------------------------------------------------
// FM2 · Newton's third law
// ---------------------------------------------------------------------------

const THIRD = [
  { scene: "A book rests on a table.", force: "the weight of the book (the Earth pulling the book down)", pair: "the book pulling the Earth upwards", decoy: "the table pushing the book upwards", decoyWhy: "The table's push on the book acts on the same object as the weight, and is a different type of force (contact, not gravitational)." },
  { scene: "A person stands on the ground.", force: "the ground pushing up on the person", pair: "the person pushing down on the ground", decoy: "the weight of the person", decoyWhy: "The weight acts on the same object (the person) and is a gravitational force, not a contact force." },
  { scene: "A climber hangs at rest from a rope.", force: "the rope pulling up on the climber", pair: "the climber pulling down on the rope", decoy: "the weight of the climber", decoyWhy: "The weight acts on the same object (the climber) and is a gravitational force, not the rope's tension." },
  { scene: "A swimmer pushes water backwards.", force: "the swimmer pushing the water backwards", pair: "the water pushing the swimmer forwards", decoy: "the drag of the water on the swimmer", decoyWhy: "Drag is a different interaction between the water and the swimmer; the pair of the push is the water's push forwards." }
];

export const THIRD_LAW: Point[] = [
  { id: "same", text: "The weight and the tension both act on the same object, the climber (a third-law pair acts on two different objects)", accept: [["same object|same body|both act on the|both on the|act on one object|one object|both forces act on|act on the climber|acting on the climber"], ["different objects|two objects|different bodies|two different", "pair|third law|should|must|would"]], reject: [["act on different objects and|they act on different objects|they are on different objects"]] },
  { id: "type", text: "They are different types of force (a pair is always two forces of one type)", accept: [["different type*|different kind*|not the same type|different force*|not the same kind"], ["gravitational", "contact|tension|normal|reaction|electrostatic"]], reject: [["same type of force|same type|same kind"]] }
];

type FM2 = { w: number; k: number };

export const fm2: Pattern<FM2> = {
  pick(rng) {
    return { w: [0, 1, 3][rng.int(0, 2)], k: rng.int(0, 1) };
  },
  build(p, difficulty): QuestionContent {
    const t = THIRD[p.w];
    const props = pickOne("a", "(a)", "Two forces form a pair under Newton's third law. Which statement about them is correct in every case?", "They act on different objects.", [["They act on the same object.", "A third-law pair is two objects acting on each other: one force on each."], ["They cancel each other out, so there is no acceleration.", "They act on different objects, so they can't cancel."], ["They can be different types of force.", "Both forces of a pair are the same type (for example, both gravitational)."]], "A third-law pair: same size, opposite directions, same type of force, acting on two different objects.");
    const which = pickOne("b", "(b)", `${t.scene} Under Newton's third law, which force forms a pair with ${t.force}?`, t.pair, [[t.decoy, t.decoyWhy], [`${t.decoy}, because it is equal and opposite`, "Equal and opposite is not enough: the pair acts on the other object and is the same type of force."]], `The pair of "A pushes/pulls B" is "B pushes/pulls A", with the same type of force: ${t.pair}.`);
    if (difficulty === "easy") return { stem: "Newton's third law describes pairs of forces.", parts: [props, which] };
    const why = explain("c", "(c)", `A climber hangs at rest from a rope. A student says that the rope's upward pull on the climber and the climber's weight form a Newton's third law pair, because they are equal and opposite. Explain why the student is wrong.`, THIRD_LAW, 2, "Both forces act on the same object (the climber), but a third-law pair acts on two different objects. They are also different types of force: the weight is gravitational and the tension is a contact force. The weight's pair is the climber pulling the Earth upwards.");
    if (difficulty === "medium") return { stem: "Newton's third law describes pairs of forces.", parts: lettered([which, why]) };
    return { stem: "Newton's third law describes pairs of forces.", parts: [props, which, why] };
  }
};

// ---------------------------------------------------------------------------
// FM3 · Momentum and its conservation
// ---------------------------------------------------------------------------

export const CONSERVATION: Point[] = [
  { id: "total", text: "The total momentum of a system stays constant (total momentum before = total momentum after)", accept: [["total|sum|overall", "momentum", "constant|conserved|same|equal|unchanged|doesn't change|does not change|before equals|before is equal|stays the same"], ["momentum", "before", "after", "no external|no resultant|no outside|not acted on|without external|without any external|unless"]] },
  { id: "external", text: "This holds only when no external resultant force acts on the system", accept: [["no|zero|without|provided|unless", "external|outside"], ["closed|isolated", "system"]], reject: [["external force acts|external forces act"]] }
];

const BODIES = [
  { a: "A curling stone", b: "a second, stationary curling stone", ma: [17, 20], mb: [17, 20], v: [10, 30] },
  { a: "A trolley", b: "a second trolley at rest", ma: [1, 3], mb: [1, 3], v: [5, 25] },
  { a: "A rock in space", b: "a smaller rock moving in the same direction", ma: [200, 900], mb: [50, 200], v: [20, 90] }
];

export const PUSH_APART: Point[] = [
          { id: "third", text: "By Newton's third law the forces on the two objects are equal and opposite", accept: [["third law|third", "equal|same size|same magnitude|opposite"], ["equal and opposite|equal but opposite|same size but opposite|same magnitude but opposite"]] },
          { id: "time", text: "The two forces act for the same time", accept: [["same time|same length of time|same amount of time|equal time|same duration|equal duration|for the same time"]], reject: [["different times|different time|for longer|for a longer"]] },
          { id: "second", text: "By Newton's second law (F = Δp/Δt), each object gains an equal and opposite change in momentum", accept: [["change* in momentum|momentum change*|impulse*", "equal and opposite|equal but opposite|same size|same magnitude|opposite"], ["second law|F = Δp/Δt|rate of change of momentum", "momentum"]], reject: [["same direction|in the same direction"]] },
          { id: "total", text: "The changes in momentum cancel, so the total stays zero", accept: [["cancel*|add to zero|add up to zero|adds to zero|adds up to zero|sum to zero|zero total|still zero|remains zero|stays zero|total is zero|total momentum is zero"]] }
        ];

type FM3 = { w: number; ma: number; mb: number; u: number; v2: number; k: number };

export const fm3: Pattern<FM3> = {
  pick(rng) {
    const w = rng.int(0, BODIES.length - 1);
    const b = BODIES[w];
    return { w, ma: rng.int(b.ma[0], b.ma[1]), mb: rng.int(b.mb[0], b.mb[1]), u: rng.int(b.v[0], b.v[1]) / 10, v2: rng.int(2, 7) / 10, k: rng.int(0, 1) };
  },
  // after the collision the second object must move faster than the first, and kinetic energy can't grow
  accept: (p) => {
    const vA = p.u * p.v2;
    const vB = (p.ma * p.u * (1 - p.v2)) / p.mb;
    return vB > vA * 1.1 && p.ma * vA ** 2 + p.mb * vB ** 2 < p.ma * p.u ** 2;
  },
  build(p, difficulty): QuestionContent {
    const b = BODIES[p.w];
    const pBefore = p.ma * p.u;
    // easy: they stick together; medium: A continues at fraction v2 of u, find B's velocity; hard: explosion / push-apart
    const principle = explain("a", "(a)", "State the principle of conservation of linear momentum.", CONSERVATION, 2, "The total momentum of a system is constant (total momentum before = total momentum after), provided no external resultant force acts on the system.");
    if (difficulty === "easy") {
      const v = pBefore / (p.ma + p.mb);
      return {
        stem: `${b.a} of mass ${p.ma} kg moving at ${fmt(p.u)} m s⁻¹ collides with ${b.b.replace("moving in the same direction", "at rest")} of mass ${p.mb} kg. They stick together.`,
        parts: [
          principle,
          calc("b", "(b)", "Calculate the velocity of the two objects just after the collision.", { label: "Velocity:", answer: qty(v, MS, { sf: 2 }), errors: errors(v, MS, [[pBefore / p.mb, "After the collision both objects move together: divide by the total mass."], [p.u / 2, "Use momentum: the masses are not equal."]]) }, 3, ["M1 momentum before = mu", "M1 momentum after = (m₁ + m₂)v", `A1 ${pr(v, 2)} m s⁻¹`], `Momentum before = ${p.ma} × ${fmt(p.u)} = ${fmt(sig(pBefore, 4))} kg m s⁻¹. After: (${p.ma} + ${p.mb})v = ${fmt(sig(pBefore, 4))}, so v = ${fmt(sig(v, 3))} m s⁻¹.`)
        ]
      };
    }
    if (difficulty === "medium") {
      const vA = p.u * p.v2;
      const vB = (pBefore - p.ma * vA) / p.mb;
      const ke = 0.5 * p.ma * p.u ** 2 - (0.5 * p.ma * vA ** 2 + 0.5 * p.mb * vB ** 2);
      return {
        stem: `${b.a} of mass ${p.ma} kg moving at ${fmt(p.u)} m s⁻¹ collides with ${b.b.replace("moving in the same direction", "at rest")} of mass ${p.mb} kg. After the collision the first object continues in the same direction at ${fmt(sig(vA, 3))} m s⁻¹.`,
        parts: [
          calc("a", "(a)", "Calculate the velocity of the second object just after the collision.", { label: "Velocity:", answer: qty(vB, MS, { sf: 2 }), errors: errors(vB, MS, [[(p.ma * p.u) / p.mb, "The first object keeps some momentum: subtract its momentum after the collision."], [(p.ma * (p.u + vA)) / p.mb, "The first object still moves forwards, so subtract its momentum after the collision."]]) }, 3, ["M1 total momentum before", "M1 momentum before = momentum after", `A1 ${pr(vB, 2)} m s⁻¹`], `${p.ma} × ${fmt(p.u)} = ${p.ma} × ${fmt(sig(vA, 3))} + ${p.mb}v, so v = ${fmt(sig(vB, 3))} m s⁻¹.`),
          pickOne("b", "(b)", "Kinetic energy before and after the collision is compared. Which statement is correct?", ke > 1e-9 ? "Kinetic energy is lost, so the collision is inelastic." : "Kinetic energy is conserved, so the collision is elastic.", [[ke > 1e-9 ? "Kinetic energy is conserved, so the collision is elastic." : "Kinetic energy is lost, so the collision is inelastic.", "Work out ½mv² for both objects before and after and compare."], ["Momentum is lost, so the collision is inelastic.", "Momentum is always conserved when no external force acts; it is kinetic energy that decides whether a collision is elastic."]], `Kinetic energy before = ${fmt(sig(0.5 * p.ma * p.u ** 2, 3))} J; after = ${fmt(sig(0.5 * p.ma * vA ** 2 + 0.5 * p.mb * vB ** 2, 3))} J.`)
        ]
      };
    }
    // hard: two objects at rest push apart (person and paddleboard / astronaut and satellite), then Newton's laws explanation
    const m1 = p.k === 0 ? 70 + ((p.ma * 7) % 25) : 45 + ((p.ma * 3) % 25);
    const m2 = p.k === 0 ? 30 + ((p.mb * 11) % 150) : 12 + ((p.mb * 5) % 18);
    const v1 = p.k === 0 ? sig(p.u / 4 + 0.1, 2) : sig(p.u / 3 + 0.2, 2);
    const v2 = (m1 * v1) / m2;
    const people = p.k === 0 ? ["An astronaut", "a satellite she is holding", "space"] : ["A student", "a paddleboard she is standing on", "still water"];
    return {
      stem: `${people[0]} of mass ${m1} kg and ${people[1]} of mass ${m2} kg are at rest in ${people[2]}. She pushes on it so that she moves away at ${fmt(v1)} m s⁻¹. Ignore any resistive forces.`,
      parts: [
        calc("a", "(a)", "Calculate the speed of the other object just after the push.", { label: "Speed:", answer: qty(v2, MS, { sf: 2 }), errors: errors(v2, MS, [[v1, "The objects have different masses, so they don't move apart at the same speed."], [(m2 * v1) / m1, "Momentum: m₁v₁ = m₂v₂, so v₂ = m₁v₁ ÷ m₂."]]) }, 3, ["M1 total momentum before = 0", "M1 m₁v₁ = m₂v₂", `A1 ${pr(v2, 2)} m s⁻¹`], `Momentum before = 0, so after: ${m1} × ${fmt(v1)} = ${m2} × v, giving v = ${fmt(sig(v2, 3))} m s⁻¹ in the opposite direction.`),
        explain("b", "(b)", "Explain, using Newton's laws, why the total momentum is still zero after the push.", PUSH_APART, 4, "By Newton's third law the force of each object on the other is equal and opposite, and the forces act for the same time. By Newton's second law the change in momentum is force × time, so the changes in momentum are equal and opposite. They add to zero, so the total momentum stays zero.")
      ]
    };
  }
};
