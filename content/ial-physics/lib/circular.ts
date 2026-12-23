// Circular motion (pattern catalogue: content/ial-physics/analysis/patterns/circular-motion.md). Unit 4, spec 4B.
import type { QuestionContent } from "@/features/content/template";
import { G_ACC, calc, errors, fmt, lettered, pickOne, pr, qty, sig, tand, type Pattern } from "./common";

const RADS = ["rad s⁻¹", "rad/s"];
const MS = ["m s⁻¹", "m/s"];

// ---------------------------------------------------------------------------
// CM1 · Radians and angular velocity
// ---------------------------------------------------------------------------

const SPINNERS = [
  { what: "A carousel", r: [3, 8], T: [8, 20] },
  { what: "A bicycle wheel", r: [0.3, 0.35], T: [0.3, 0.9] },
  { what: "A Ferris wheel", r: [20, 60], T: [600, 1800] },
  { what: "A washing-machine drum", r: [0.22, 0.27], T: [0.05, 0.12] }
];

type CM1 = { k: number; r: number; T: number; d: number; n: number };

export const cm1: Pattern<CM1> = {
  pick(rng) {
    const k = rng.int(0, SPINNERS.length - 1);
    const S = SPINNERS[k];
    const steps = 40;
    return { k, r: sig(S.r[0] + ((S.r[1] - S.r[0]) * rng.int(0, steps)) / steps, 2), T: sig(S.T[0] + ((S.T[1] - S.T[0]) * rng.int(0, steps)) / steps, 2), d: rng.int(1, 35) * 10, n: rng.int(2, 8) };
  },
  build(p, difficulty): QuestionContent {
    const S = SPINNERS[p.k];
    if (difficulty === "easy") {
      const r = (p.d * Math.PI) / 180;
      return {
        stem: "Angles in circular motion are measured in radians.",
        parts: lettered([
          calc("a", "(a)", `Convert ${p.d}° to radians.`, { label: "Angle (rad):", answer: qty(r, ["rad"], { sf: 3 }), errors: errors(r, ["rad"], [[(p.d * 180) / Math.PI, "Multiply by π/180 to go from degrees to radians."]]) }, 1, [`B1 ${pr(r, 3)} rad`], `${p.d} × π/180 = ${fmt(sig(r, 3))} rad.`),
          pickOne("b", "(b)", "How many radians are there in one complete revolution?", "2π radians", [["π radians", "π rad is half a revolution (180°)."], ["360 radians", "There are 360 degrees, but 2π radians, in a revolution."]], "One revolution = 360° = 2π rad.")
        ])
      };
    }
    const w = (2 * Math.PI) / p.T;
    const v = w * p.r;
    const stem = `${S.what} of radius ${fmt(p.r)} m turns once every ${fmt(p.T)} s.`;
    const omega = calc("a", "(a)", "Calculate its angular velocity.", { label: "Angular velocity:", answer: qty(w, RADS, { sf: 3 }), errors: errors(w, RADS, [[360 / p.T, "Use radians: ω = 2π/T."], [1 / p.T, "That is the frequency; ω = 2πf."]]) }, 2, ["M1 ω = 2π/T", `A1 ${pr(w, 3)} rad s⁻¹`], `ω = 2π ÷ ${fmt(p.T)} = ${fmt(sig(w, 3))} rad s⁻¹.`);
    const speed = calc("b", "(b)", "Calculate the speed of a point on the rim.", { label: "Speed:", answer: qty(v, MS, { sf: 3 }), errors: errors(v, MS, [[w / p.r, "v = ωr."]]) }, 2, ["M1 v = ωr", `A1 ${pr(v, 3)} m s⁻¹`], `v = ${fmt(sig(w, 3))} × ${fmt(p.r)} = ${fmt(sig(v, 3))} m s⁻¹.`);
    if (difficulty === "medium") return { stem, parts: [omega, speed] };
    const ang = ((p.d * Math.PI) / 180);
    const t = ang / w;
    return {
      stem,
      parts: lettered([omega, speed, calc("c", "(c)", `Calculate the time for it to turn through ${p.d}°.`, { label: "Time:", answer: qty(t, ["s"], { sf: 2 }), errors: errors(t, ["s"], [[p.d / w, "Change the angle to radians first."]]) }, 2, ["M1 θ in rad", `A1 ${pr(t, 2)} s`], `θ = ${fmt(sig(ang, 3))} rad; t = θ/ω = ${fmt(sig(t, 3))} s.`)])
    };
  }
};

// ---------------------------------------------------------------------------
// CM2 · Centripetal force
// ---------------------------------------------------------------------------

type CM2 = { m: number; v: number; r: number; w: number; th: number; k: number };

export const cm2: Pattern<CM2> = {
  pick(rng) {
    return { m: rng.int(5, 60) * 10, v: rng.int(10, 35), r: rng.int(30, 200), w: rng.int(20, 80) / 10, th: rng.int(8, 30), k: rng.int(0, 1) };
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const m = p.m * 2;
      const F = (m * p.v ** 2) / p.r;
      return {
        stem: `A car of mass ${m} kg goes round a bend of radius ${p.r} m at a steady ${p.v} m s⁻¹.`,
        parts: lettered([
          calc("a", "(a)", "Calculate the centripetal force on the car.", { label: "Force:", answer: qty(F, ["N"], { sf: 2 }), errors: errors(F, ["N"], [[(m * p.v) / p.r, "Square the speed: F = mv²/r."], [m * p.v ** 2 * p.r, "Divide by the radius."]]) }, 2, ["M1 F = mv²/r", `A1 ${pr(F, 2)} N`], `F = ${m} × ${p.v}² ÷ ${p.r} = ${fmt(sig(F, 3))} N.`),
          pickOne("b", "(b)", "Which force provides the centripetal force on a car going round a flat bend?", "Friction between the tyres and the road", [["The car's weight", "Weight acts downwards, not towards the centre of the bend."], ["A separate centripetal force from the engine", "Centripetal force isn't an extra force: here it is provided by friction."]], "On a flat road, sideways friction on the tyres provides the centripetal force.")
        ])
      };
    }
    if (difficulty === "medium") {
      const m = p.m / 1000;
      const r = p.r / 200;
      const w = p.w * 2;
      const Tn = m * w ** 2 * r;
      return {
        stem: `A ball of mass ${p.m} g is whirled in a horizontal circle of radius ${fmt(r)} m on a string, at an angular velocity of ${fmt(w)} rad s⁻¹. Ignore gravity.`,
        parts: lettered([
          calc("a", "(a)", "Calculate the tension in the string.", { label: "Tension:", answer: qty(Tn, ["N"], { sf: 2 }), errors: errors(Tn, ["N"], [[p.m * w ** 2 * r, "Change grams to kg."], [m * w * r, "Square ω: F = mrω²."]]) }, 2, ["M1 F = mrω²", `A1 ${pr(Tn, 2)} N`], `T = ${m} × ${fmt(r)} × ${fmt(w)}² = ${fmt(sig(Tn, 3))} N.`),
          pickOne("b", "(b)", "The string breaks. In which direction does the ball move?", "Along the tangent to the circle at that point", [["Outwards along the radius", "With no force, it carries on in a straight line in the direction it was moving: along the tangent."], ["Inwards towards the centre", "Nothing pulls it inwards once the string breaks."]], "With no resultant force it moves in a straight line, along the tangent.")
        ])
      };
    }
    if (p.k === 0) {
      // banked track with no friction: tan θ = v²/(rg)
      const v = Math.sqrt(p.r * G_ACC * tand(p.th));
      return {
        stem: `A bend on a race track has radius ${p.r} m and is banked at ${p.th}° to the horizontal.`,
        parts: lettered([
          calc("a", "(a)", "Calculate the speed at which a car can go round the bend with no sideways friction.", { label: "Speed:", answer: qty(v, MS, { sf: 2 }), errors: errors(v, MS, [[Math.sqrt(p.r * G_ACC * Math.sin((p.th * Math.PI) / 180)), "tan θ = v²/(rg): the horizontal component of the normal force gives mv²/r and the vertical component balances mg."], [p.r * G_ACC * tand(p.th), "Take the square root."]]) }, 3, ["M1 N sin θ = mv²/r", "M1 N cos θ = mg", `A1 ${pr(v, 2)} m s⁻¹`], `tan θ = v²/(rg), so v = √(${p.r} × ${G_ACC} × tan ${p.th}°) = ${fmt(sig(v, 3))} m s⁻¹.`),
          pickOne("b", "(b)", "What provides the centripetal force at this speed?", "The horizontal component of the normal contact force from the track", [["The vertical component of the normal contact force", "That balances the weight."], ["The car's weight", "Weight is vertical, so it has no component towards the centre."]], "On a banked track, the normal force tilts towards the centre: its horizontal component is the centripetal force.")
        ])
      };
    }
    // minimum speed at the top of a vertical circle: mg = mv²/r
    const r = p.r / 100;
    const v = Math.sqrt(G_ACC * r);
    return {
      stem: `A bucket of water is swung in a vertical circle of radius ${fmt(r)} m.`,
      parts: lettered([
        calc("a", "(a)", "Calculate the minimum speed at the top of the circle for the water to stay in the bucket.", { label: "Speed:", answer: qty(v, MS, { sf: 2 }), errors: errors(v, MS, [[G_ACC * r, "Take the square root: v = √(gr)."], [Math.sqrt(2 * G_ACC * r), "At the minimum speed, the weight alone provides mv²/r: v = √(gr)."]]) }, 2, ["M1 mg = mv²/r", `A1 ${pr(v, 2)} m s⁻¹`], `At the minimum speed the weight alone gives the centripetal force: v = √(${G_ACC} × ${fmt(r)}) = ${fmt(sig(v, 3))} m s⁻¹.`),
        pickOne("b", "(b)", "Why does the water fall out if the bucket is swung more slowly than this at the top?", "Its weight is more than the centripetal force needed, so it accelerates downwards faster than the bucket's circular path", [["The centrifugal force on the water becomes too small", "There is no outward force: the water's weight is more than enough to keep it moving in the circle, so it falls inside the circle."], ["The water's weight decreases at low speed", "The weight doesn't change with speed."]], "At low speed mv²/r < mg, so gravity pulls the water into a tighter path than the bucket follows: it leaves the bucket.")
      ])
    };
  }
};
