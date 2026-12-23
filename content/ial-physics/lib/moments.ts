// Moments and centre of gravity (pattern catalogue: content/ial-physics/analysis/patterns/moments.md). Unit 1, spec 1D.
import type { QuestionContent } from "@/features/content/template";
import { calc, cosd, errors, explain, fmt, pickOne, pr, qty, sig, sind, tied, type Pattern, type Point } from "./common";

export const PRINCIPLE: Point[] = [
  { id: "sum", text: "The sum of the clockwise moments equals the sum of the anticlockwise moments", accept: [["moment*", "clockwise", "anticlockwise|anti-clockwise|counterclockwise|counter-clockwise", "equal*|same|=|balance*"]], reject: [["greater than|more than|bigger than|larger than|less than|smaller than|exceed*"]] },
  { id: "point", text: "about any point, for a body in equilibrium", accept: [["about|around", "point|pivot|axis"], ["equilibrium|at rest|not rotating|doesn't rotate|does not rotate|no resultant"]], reject: [["not in equilibrium|is accelerating|it accelerates|rotating faster|is speeding up|starts to rotate|starts rotating"]] }
];

// ---------------------------------------------------------------------------
// MO1 · Principle of moments
// ---------------------------------------------------------------------------

const SEESAW = [
  { beam: "A uniform seesaw", a: "a child", b: "a second child" },
  { beam: "A uniform metre rule balanced on a pivot at its centre", a: "a mass hanger", b: "a second hanger" },
  { beam: "A uniform plank balanced at its centre", a: "a bucket of sand", b: "a box of tiles" }
];

type MO1 = { w: number; W1: number; d1: number; W2: number; L: number; Wb: number; p: number; x: number; k: number };

export const mo1: Pattern<MO1> = {
  pick(rng) {
    return {
      w: rng.int(0, SEESAW.length - 1),
      W1: rng.int(15, 60) * 10,
      d1: rng.int(8, 20) / 10,
      W2: rng.int(15, 60) * 10,
      L: rng.int(30, 80) / 10,
      Wb: rng.int(10, 40) * 10,
      p: rng.int(10, 35) / 100,
      x: rng.int(20, 80) / 100,
      k: rng.int(0, 1)
    };
  },
  // easy: the second distance is sensible; medium: the student has to push down (the load's moment beats the plank's)
  accept: (p) => Math.abs(p.W1 - p.W2) > 0.15 * p.W2 && (p.W1 * p.d1) / p.W2 < 2.4 && (p.W1 * p.d1) / p.W2 > 0.4 && p.W1 * p.p > p.Wb * (0.5 - p.p) * 1.3,
  build(p, difficulty): QuestionContent {
    const principle = explain("a", "(a)", "State the principle of moments.", PRINCIPLE, 2, "For a body in equilibrium, the sum of the clockwise moments about any point equals the sum of the anticlockwise moments about that point.");
    if (difficulty === "easy") {
      const s = SEESAW[p.w];
      const d2 = (p.W1 * p.d1) / p.W2;
      const unitsCm = p.w === 1;
      const W1 = unitsCm ? p.W1 / 100 : p.W1;
      const W2 = unitsCm ? p.W2 / 100 : p.W2;
      const d1 = unitsCm ? p.d1 * 20 : p.d1;
      const D2 = unitsCm ? d2 * 20 : d2;
      const L = unitsCm ? "cm" : "m";
      return {
        stem: `${s.beam} is horizontal and in equilibrium. ${s.a[0].toUpperCase() + s.a.slice(1)} of weight ${fmt(W1)} N is ${fmt(d1)} ${L} to the left of the pivot, and ${s.b} of weight ${fmt(W2)} N is to the right of the pivot.`,
        parts: [
          principle,
          calc("b", "(b)", `Calculate the distance of ${s.b.replace(/^a /, "the ")} from the pivot.`, { label: "Distance:", answer: qty(D2, [L], { sf: 2 }), errors: errors(D2, [L], [[(W2 * d1) / W1, "Moment = force × distance: W₁d₁ = W₂d₂, so d₂ = W₁d₁ ÷ W₂."], [d1, "The weights are different, so the distances are different."]]) }, 3, ["M1 moment = force × perpendicular distance", "M1 clockwise moment = anticlockwise moment", `A1 ${pr(D2, 2)} ${L}`], `${fmt(W1)} × ${fmt(d1)} = ${fmt(W2)} × d, so d = ${fmt(sig(D2, 3))} ${L}. The beam's own weight acts through the pivot, so it has no moment.`)
        ]
      };
    }
    if (difficulty === "medium") {
      // uniform plank of length L, pivot p·L from the left end; load W1 at the left end; find the downward force F at the right end.
      const a = Math.round(p.p * p.L * 10) / 10; // pivot to left end
      const b = p.L - a; // pivot to right end
      const g = p.L / 2 - a; // pivot to centre (to the right)
      const load = p.W1;
      const F2 = (load * a - p.Wb * g) / b;
      return {
        stem: `A uniform plank of length ${fmt(p.L)} m and weight ${p.Wb} N rests on a pivot ${fmt(sig(a, 3))} m from its left end. A load of weight ${load} N hangs from the left end. A student pushes down on the right end so that the plank is horizontal and in equilibrium.`,
        parts: [
          calc("a", "(a)", "Calculate the downward force the student applies at the right end.", { label: "Force:", answer: qty(F2, ["N"], { sf: 2 }), errors: errors(F2, ["N"], [[(load * a) / b, "The plank's own weight acts at its centre, to the right of the pivot: include its moment."], [(load * a + p.Wb * g) / b, "The plank's weight is on the same side as the student's push, so its moment helps the push."]]) }, 4, ["M1 moment of the plank's weight about the pivot (at the centre)", "M1 moments of the load and the push", "M1 clockwise = anticlockwise", `A1 ${pr(F2, 2)} N`], `The plank's weight acts at its centre, ${fmt(sig(g, 3))} m to the right of the pivot. Anticlockwise: ${load} × ${fmt(sig(a, 3))} = ${fmt(sig(load * a, 4))} N m. Clockwise: ${p.Wb} × ${fmt(sig(g, 3))} + F × ${fmt(sig(b, 3))}. So F = ${fmt(sig(F2, 3))} N.`),
          calc("b", "(b)", "Calculate the force from the pivot on the plank.", { label: "Force:", answer: qty(load + p.Wb + F2, ["N"], { sf: 2 }), errors: errors(load + p.Wb + F2, ["N"], [[load + p.Wb, "The student's downward push also has to be balanced by the pivot."]]) }, 2, ["M1 upward force = sum of the downward forces", `A1 ${pr(load + p.Wb + F2, 2)} N`], `In equilibrium the resultant force is zero: R = ${load} + ${p.Wb} + ${fmt(sig(F2, 3))} = ${fmt(sig(load + p.Wb + F2, 3))} N.`)
        ]
      };
    }
    // hard: a uniform bridge on two end supports with a vehicle at a distance x·L from the left support
    const Wv = p.W1 * 40;
    const Wb = p.Wb * 200;
    const L = p.L * 4;
    const x = p.x * L;
    const RR = (Wb * (L / 2) + Wv * x) / L;
    const RL = Wb + Wv - RR;
    return {
      stem: `A uniform bridge of length ${fmt(sig(L, 3))} m and weight ${fmt(Wb)} N rests on a support at each end. A lorry of weight ${fmt(Wv)} N is ${fmt(sig(x, 3))} m from the left-hand support.`,
      parts: [
        calc("a", "(a)", "Calculate the upward force from the right-hand support.", { label: "Force:", answer: qty(RR, ["N"], { sf: 2 }), errors: errors(RR, ["N"], [[(Wv * x) / L, "Include the moment of the bridge's own weight, acting at its centre."], [(Wb + Wv) / 2, "The lorry is not at the centre, so the supports don't share the load equally."], [Wb / 2 + (Wv * (L - x)) / L, "Take moments about the left-hand support: the lorry is x from it."]]) }, 3, ["M1 moments about the left-hand support", "M1 clockwise = anticlockwise, with the bridge's weight at its centre", `A1 ${pr(RR, 2)} N`], `About the left-hand support: R × ${fmt(sig(L, 3))} = ${fmt(Wb)} × ${fmt(sig(L / 2, 3))} + ${fmt(Wv)} × ${fmt(sig(x, 3))}, so R = ${fmt(sig(RR, 3))} N.`),
        calc("b", "(b)", "Calculate the upward force from the left-hand support.", { label: "Force:", answer: qty(RL, ["N"], { sf: 2 }), errors: errors(RL, ["N"], [[Wb + Wv, "The two supports share the total weight."]]) }, 2, ["M1 sum of upward forces = sum of downward forces (or moments about the right-hand support)", `A1 ${pr(RL, 2)} N`], `${fmt(Wb)} + ${fmt(Wv)} − ${fmt(sig(RR, 3))} = ${fmt(sig(RL, 3))} N.`),
        pickOne("c", "(c)", "The lorry drives slowly towards the right-hand support. What happens to the force from the right-hand support?", "It increases.", [["It decreases.", "The lorry's moment about the left-hand support grows as it moves away from it, so the right-hand support must push harder."], ["It stays the same.", "The moment of the lorry about the left-hand support changes with its distance."]], "Taking moments about the left-hand support, the lorry's moment increases as x increases, so the right-hand support's force increases (and the left-hand one decreases).")
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// MO2 · Centre of gravity
// ---------------------------------------------------------------------------

export const HANGING: Point[] = [
  { id: "moment", text: "When the centre of gravity is to one side of the support, the weight has a moment about the support", accept: [["weight", "moment|turning effect|turns|rotat*|torque"]], reject: [["no moment about the support when|weight has no moment if|weight has no moment when it is not"]] },
  { id: "turn", text: "so the object turns until its centre of gravity is directly below the support, where the weight has no moment", accept: [["below|beneath|under|vertical line|vertically", "support|pivot|hook|point of suspension|suspension"], ["no moment|zero moment|moment is zero|no turning effect|no resultant moment|line of action"]], reject: [["above the support|above the pivot|above the hook"]] }
];

const MOMENT_NOUNS = ["moment", "turning effect", "torque", "clockwise moment", "moment of his weight", "moment of her weight", "moment of their weight", "moment of the person's weight", "moment of the weight", "moment about the foot", "moment about the base", "weight about the foot", "weight about the foot of the ladder", "weight about the base"];
const WALL_NOUNS = ["wall force", "force from the wall", "wall's force", "reaction from the wall", "wall reaction", "force of the wall", "normal force from the wall", "normal contact force from the wall", "force at the wall", "force the wall exerts", "force exerted by the wall"];
const NO_CHANGE = "stays the same|stay the same|remains the same|unchanged|doesn't change|does not change|stays constant|remains constant|no change|won't change|will not change";

export const LADDER: Point[] = [
  { id: "moment", text: "As the person climbs, the moment of the person's weight about the foot of the ladder increases", accept: [[tied(MOMENT_NOUNS, "up")], ["further from the foot|further from the base|further from the bottom|farther from the foot|farther from the base|horizontal distance increases|distance from the foot increases|distance from the base increases|perpendicular distance increases|larger perpendicular distance|greater perpendicular distance|larger horizontal distance|greater horizontal distance|bigger horizontal distance"]], reject: [[`${NO_CHANGE}|${tied(MOMENT_NOUNS, "down")}|distance decreases`]] },
  { id: "wall", text: "so the force from the wall must increase to give a larger balancing moment", accept: [[tied(WALL_NOUNS, "up")], ["wall", "push* harder|pushes more|push more|exerts more|exert more|exerts a larger|exerts a greater|exert a larger|exert a greater|provide more|provides more|provides a larger|provide a larger"]], reject: [[`${NO_CHANGE}|${tied(WALL_NOUNS, "down")}|wall pushes less|wall exerts less`]] }
];

type MO2 = { L: number; ang: number; W: number; P: number; x: number; k: number };

export const mo2: Pattern<MO2> = {
  pick(rng) {
    return { L: rng.int(30, 60) / 10, ang: rng.int(12, 15) * 5, W: rng.int(10, 30) * 10, P: rng.int(50, 90) * 10, x: rng.int(25, 75) / 100, k: rng.int(0, 2) };
  },
  build(p, difficulty): QuestionContent {
    const define = pickOne("a", "(a)", "Which of these is the meaning of the centre of gravity of an object?", "The point at which the whole weight of the object can be taken to act.", [["The point at the geometric centre of the object.", "Only for a uniform, symmetrical object is it at the geometric centre."], ["The point where the resultant force on the object is zero.", "The centre of gravity is about where the weight acts, not about the resultant force."], ["The point about which the object has the largest moment.", "The centre of gravity is where the weight can be taken to act."]], "The centre of gravity is the point at which the whole weight of the object can be taken to act.");
    const hanging = explain("b", "(b)", ["A picture hangs at rest from a single hook.", "A sign hangs at rest from a single chain.", "A plumb line hangs at rest from a nail."][p.k] + " Explain why its centre of gravity is directly below the point where it is supported.", HANGING, 2, "If the centre of gravity were not directly below the support, the weight would have a moment about the support, so the object would turn. It comes to rest only when the centre of gravity is directly below the support, where the weight's line of action passes through the support and its moment is zero.");
    if (difficulty === "easy") {
      const uniform = pickOne("b", "(b)", "Where is the centre of gravity of a uniform rod of length 1.20 m?", "0.60 m from either end", [["0.30 m from one end", "A uniform rod's weight is spread evenly, so the centre of gravity is at its midpoint."], ["At one end", "A uniform rod's weight is spread evenly, so the centre of gravity is at its midpoint."]], "For a uniform rod the centre of gravity is at its midpoint, 0.60 m from each end.");
      return { stem: "Every object has a centre of gravity.", parts: [define, uniform] };
    }
    if (difficulty === "medium") return { stem: "Every object has a centre of gravity.", parts: [define, hanging] };
    // hard: a uniform ladder against a smooth wall, a person climbing
    const xl = p.x * p.L;
    const R = ((p.W * p.L) / 2 + p.P * xl) * cosd(p.ang) / (p.L * sind(p.ang));
    return {
      stem: `A uniform ladder of length ${fmt(p.L)} m and weight ${p.W} N leans against a smooth vertical wall, at ${p.ang}° to the horizontal ground. A person of weight ${p.P} N stands on the ladder ${fmt(sig(xl, 3))} m from its foot, measured along the ladder. The wall's force on the ladder is horizontal.`,
      parts: [
        calc("a", "(a)", "Calculate the force from the wall on the ladder.", { label: "Force:", answer: qty(R, ["N"], { sf: 2 }), errors: errors(R, ["N"], [[(((p.W * p.L) / 2 + p.P * xl) * sind(p.ang)) / (p.L * cosd(p.ang)), "Use perpendicular distances: the weights' distances from the foot are horizontal (× cos θ), the wall force's is vertical (× sin θ)."], [(p.P * xl * cosd(p.ang)) / (p.L * sind(p.ang)), "Include the moment of the ladder's own weight, at its midpoint."]]) }, 4, ["M1 moments about the foot of the ladder", "M1 perpendicular distances using the angle", "M1 clockwise = anticlockwise", `A1 ${pr(R, 2)} N`], `About the foot: R × ${fmt(p.L)} sin ${p.ang}° = ${p.W} × ${fmt(p.L / 2)} cos ${p.ang}° + ${p.P} × ${fmt(sig(xl, 3))} cos ${p.ang}°, so R = ${fmt(sig(R, 3))} N.`),
        explain("b", "(b)", "The person climbs higher up the ladder. Explain how the force from the wall changes.", LADDER, 2, "As the person climbs, their horizontal distance from the foot of the ladder increases, so the moment of their weight about the foot increases. The wall's force must give a larger anticlockwise moment, so it increases.")
      ]
    };
  }
};
