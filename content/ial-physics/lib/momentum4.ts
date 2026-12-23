// Impulse and collisions in one and two dimensions (pattern catalogue: content/ial-physics/analysis/patterns/momentum-and-collisions.md). Unit 4, spec 4A.
import type { QuestionContent } from "@/features/content/template";
import { calc, cosd, deg, errors, fmt, lettered, pickOne, pr, qty, sig, sind, type Pattern } from "./common";

const NS = ["N s", "kg m s⁻¹", "kg m/s"];
const MS = ["m s⁻¹", "m/s"];
const J = ["J"];

// ---------------------------------------------------------------------------
// MC1 · Impulse and Newton's second law
// ---------------------------------------------------------------------------

const BOUNCERS = [
  { what: "A tennis ball", m: [55, 60], unit: "g", v: [15, 40] },
  { what: "A football", m: [410, 450], unit: "g", v: [8, 25] },
  { what: "A squash ball", m: [23, 25], unit: "g", v: [20, 45] },
  { what: "A hockey ball", m: [156, 163], unit: "g", v: [10, 30] }
];

type MC1 = { b: number; m: number; v: number; e: number; t: number; F: number; dt: number };

export const mc1: Pattern<MC1> = {
  pick(rng) {
    const b = rng.int(0, BOUNCERS.length - 1);
    const B = BOUNCERS[b];
    return { b, m: rng.int(B.m[0], B.m[1]), v: rng.int(B.v[0], B.v[1]), e: rng.int(50, 85), t: rng.int(4, 30), F: rng.int(30, 90) * 100, dt: rng.int(3, 8) / 10 };
  },
  build(p, difficulty): QuestionContent {
    const B = BOUNCERS[p.b];
    const m = p.m / 1000;
    if (difficulty === "easy") {
      const I = (p.F * p.dt) / 1000;
      return {
        stem: `A golf club exerts a mean force of ${p.F} N on a golf ball for ${fmt(p.dt)} ms.`,
        parts: lettered([
          calc("a", "(a)", "Calculate the impulse on the ball.", { label: "Impulse:", answer: qty(I, NS, { sf: 2 }), errors: errors(I, NS, [[p.F * p.dt, "Change ms to s."]]) }, 2, ["M1 impulse = FΔt", `A1 ${pr(I, 2)} N s`], `Impulse = ${p.F} × ${fmt(p.dt / 1000)} = ${fmt(sig(I, 3))} N s.`),
          calc("b", "(b)", "The ball has a mass of 46 g and starts at rest. Calculate its speed as it leaves the club.", { label: "Speed:", answer: qty(I / 0.046, MS, { sf: 2 }), errors: errors(I / 0.046, MS, [[I / 46, "Change the mass to kg."]]) }, 2, ["M1 impulse = Δp = mv", `A1 ${pr(I / 0.046, 2)} m s⁻¹`], `v = ${fmt(sig(I, 3))} ÷ 0.046 = ${fmt(sig(I / 0.046, 3))} m s⁻¹.`)
        ])
      };
    }
    if (difficulty === "medium") {
      const F = (m * p.v) / (p.t / 1000);
      return {
        stem: `${B.what} of mass ${p.m} g travelling at ${p.v} m s⁻¹ is caught and brought to rest in ${p.t} ms.`,
        parts: lettered([
          calc("a", "(a)", "Calculate the mean force on the ball.", { label: "Force:", answer: qty(F, ["N"], { sf: 2 }), errors: errors(F, ["N"], [[(p.m * p.v) / (p.t / 1000), "Change grams to kg."], [m * p.v * (p.t / 1000), "F = Δp ÷ Δt: divide by the time."]]) }, 3, ["M1 Δp = mv", "M1 F = Δp/Δt", `A1 ${pr(F, 2)} N`], `Δp = ${m} × ${p.v} = ${fmt(sig(m * p.v, 3))} N s. F = ${fmt(sig(m * p.v, 3))} ÷ ${p.t / 1000} = ${fmt(sig(F, 3))} N.`),
          pickOne("b", "(b)", "Why does a catcher pull their hands back while catching the ball?", "It makes the stopping time longer, so the force is smaller for the same change in momentum", [["It makes the change in momentum smaller", "The ball still goes from the same speed to rest: the same Δp."], ["It makes the ball slow down faster", "Pulling back makes it slow down more gently, over a longer time."]], "F = Δp/Δt: the same Δp over a longer time needs a smaller force.")
        ])
      };
    }
    const v2 = sig((p.v * p.e) / 100, 2);
    const dp = m * (p.v + v2);
    const F = dp / (p.t / 1000);
    return {
      stem: `${B.what} of mass ${p.m} g hits a wall at right angles at ${p.v} m s⁻¹ and rebounds along the same line at ${fmt(v2)} m s⁻¹. It is in contact with the wall for ${p.t} ms.`,
      parts: lettered([
        calc("a", "(a)", "Calculate the magnitude of the change in momentum of the ball.", { label: "Change in momentum:", answer: qty(dp, NS, { sf: 2 }), errors: errors(dp, NS, [[m * (p.v - v2), "The velocity reverses: Δp = m(v + u) in magnitude, not m(v − u)."]]) }, 2, ["M1 velocities with opposite signs", `A1 ${pr(dp, 2)} N s`], `Taking the rebound direction as positive: Δp = ${m} × (${fmt(v2)} − (−${p.v})) = ${fmt(sig(dp, 3))} N s.`),
        calc("b", "(b)", "Calculate the mean force of the wall on the ball.", { label: "Force:", answer: qty(F, ["N"], { sf: 2 }), errors: errors(F, ["N"], [[(m * (p.v - v2)) / (p.t / 1000), "Use the full change in momentum, including the reversal."]]) }, 2, ["M1 F = Δp/Δt", `A1 ${pr(F, 2)} N`], `F = ${fmt(sig(dp, 3))} ÷ ${p.t / 1000} = ${fmt(sig(F, 3))} N.`),
        pickOne("c", "(c)", "What is the force of the ball on the wall?", "The same size, in the opposite direction", [["Smaller, because the wall doesn't move", "Newton's third law: the forces are equal and opposite whatever moves."], ["Zero, because the wall is fixed", "The ball pushes on the wall as hard as the wall pushes on the ball."]], "Newton's third law: equal and opposite.")
      ])
    };
  }
};

// ---------------------------------------------------------------------------
// MC2 · Collisions in two dimensions
// ---------------------------------------------------------------------------

const PAIRS = [
  { a: "A puck", b: "a second, identical puck", unit: "kg", m: [0.16, 0.17] },
  { a: "A snooker ball", b: "a stationary snooker ball of the same mass", unit: "kg", m: [0.15, 0.17] },
  { a: "A trolley on an air track table", b: "a second trolley", unit: "kg", m: [0.4, 0.8] }
];

type MC2 = { k: number; m1: number; m2: number; u1: number; u2: number; th: number };

export const mc2: Pattern<MC2> = {
  pick(rng) {
    return { k: rng.int(0, PAIRS.length - 1), m1: rng.int(30, 90), m2: rng.int(30, 90), u1: rng.int(15, 60) / 10, u2: rng.int(10, 50) / 10, th: rng.int(4, 14) * 5 };
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      // one object at rest: after the collision, ball A moves at angle th; find B's perpendicular component
      const m = 0.16;
      const vA = sig(p.u1 * 0.6, 2);
      const vAy = vA * sind(p.th);
      const vBy = vAy;
      return {
        stem: `A puck of mass ${m} kg moving at ${fmt(p.u1)} m s⁻¹ along the x-direction hits an identical puck at rest. Afterwards the first puck moves at ${fmt(vA)} m s⁻¹ at ${p.th}° to the x-direction.`,
        parts: lettered([
          calc("a", "(a)", "Calculate the y-component of the first puck's momentum after the collision.", { label: "Momentum:", answer: qty(m * vAy, NS, { sf: 2 }), errors: errors(m * vAy, NS, [[m * vA * cosd(p.th), "The y-component uses sin of the angle to the x-direction."]]) }, 2, ["M1 p sin θ", `A1 ${pr(m * vAy, 2)} N s`], `p_y = ${m} × ${fmt(vA)} × sin ${p.th}° = ${fmt(sig(m * vAy, 3))} N s.`),
          calc("b", "(b)", "Calculate the y-component of the second puck's velocity after the collision.", { label: "Velocity component:", answer: qty(vBy, MS, { sf: 2 }), errors: [] }, 2, ["M1 total y-momentum after = 0", `A1 ${pr(vBy, 2)} m s⁻¹ (in the −y direction)`], `There was no y-momentum before, so the second puck's y-momentum is ${fmt(sig(m * vAy, 3))} N s the other way: v_y = ${fmt(sig(vBy, 3))} m s⁻¹ in the −y direction.`)
        ])
      };
    }
    // two objects collide at right angles and stick together
    const m1 = p.m1 / 100;
    const m2 = p.m2 / 100;
    const px = m1 * p.u1;
    const py = m2 * p.u2;
    const v = Math.hypot(px, py) / (m1 + m2);
    const ang = deg(Math.atan2(py, px));
    const stem = `Two ice skaters collide at right angles and move off together. Skater A (mass ${p.m1} kg) was moving at ${fmt(p.u1)} m s⁻¹ along the x-direction; skater B (mass ${p.m2} kg) was moving at ${fmt(p.u2)} m s⁻¹ along the y-direction. Friction is negligible.`;
    const speed = calc("a", "(a)", "Calculate their speed after the collision.", { label: "Speed:", answer: qty(v, MS, { sf: 2 }), errors: errors(v, MS, [[(px + py) / (m1 + m2), "Momentum is a vector: combine the perpendicular components by Pythagoras."], [Math.hypot(p.u1, p.u2) / 2, "Use momenta (mass × velocity), not velocities."]]) }, 3, ["M1 both momenta", "M1 Pythagoras for the resultant momentum", `A1 ${pr(v, 2)} m s⁻¹`], `p_x = ${fmt(sig(px * 100, 3))} N s, p_y = ${fmt(sig(py * 100, 3))} N s. p = ${fmt(sig(Math.hypot(px, py) * 100, 3))} N s; v = p ÷ ${p.m1 + p.m2} kg = ${fmt(sig(v, 3))} m s⁻¹.`);
    const angle = calc("b", "(b)", "Calculate the angle between their direction of motion and the x-direction.", { label: "Angle (degrees):", answer: qty(ang, ["°"], { sf: 2 }), errors: errors(ang, ["°"], [[90 - ang, "tan θ = p_y ÷ p_x, measured from the x-direction."], [deg(Math.atan2(p.u2, p.u1)), "Use the momentum components, not the velocities."]]) }, 2, ["M1 tan θ = p_y/p_x", `A1 ${pr(ang, 2)}°`], `tan θ = ${fmt(sig(py * 100, 3))} ÷ ${fmt(sig(px * 100, 3))}, θ = ${fmt(sig(ang, 3))}°.`);
    if (difficulty === "medium") return { stem, parts: lettered([speed, angle]) };
    const ke0 = 0.5 * p.m1 * p.u1 ** 2 + 0.5 * p.m2 * p.u2 ** 2;
    const ke1 = 0.5 * (p.m1 + p.m2) * v ** 2;
    return {
      stem,
      parts: lettered([
        speed,
        angle,
        calc("c", "(c)", "Calculate the kinetic energy lost in the collision.", { label: "Energy lost:", answer: qty(ke0 - ke1, J, { sf: 2 }), errors: errors(ke0 - ke1, J, [[ke0, "Subtract the kinetic energy after the collision."]]) }, 3, ["M1 Ek before (both skaters)", "M1 Ek after", `A1 ${pr(ke0 - ke1, 2)} J`], `Before: ${fmt(sig(ke0, 3))} J. After: ½ × ${p.m1 + p.m2} × ${fmt(sig(v, 3))}² = ${fmt(sig(ke1, 3))} J. Lost: ${fmt(sig(ke0 - ke1, 3))} J.`)
      ])
    };
  }
};

// ---------------------------------------------------------------------------
// MC3 · Elastic and inelastic collisions, Ek = p²/2m
// ---------------------------------------------------------------------------

type MC3 = { m: number; v: number; m2: number; el: number; p: number };

export const mc3: Pattern<MC3> = {
  pick(rng) {
    return { m: rng.int(10, 60) / 10, v: rng.int(10, 60) / 10, m2: rng.int(10, 60) / 10, el: rng.int(0, 1), p: rng.int(10, 90) / 10 };
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const Ek = (p.p ** 2) / (2 * p.m);
      return {
        stem: `A trolley of mass ${fmt(p.m)} kg has a momentum of ${fmt(p.p)} kg m s⁻¹.`,
        parts: lettered([
          calc("a", "(a)", "Calculate its kinetic energy using Ek = p²/2m.", { label: "Kinetic energy:", answer: qty(Ek, J, { sf: 2 }), errors: errors(Ek, J, [[p.p / (2 * p.m), "Square the momentum."], [(p.p ** 2) / p.m, "Ek = p² ÷ 2m: include the 2."]]) }, 2, ["M1 Ek = p²/2m", `A1 ${pr(Ek, 2)} J`], `Ek = ${fmt(p.p)}² ÷ (2 × ${fmt(p.m)}) = ${fmt(sig(Ek, 3))} J.`),
          pickOne("b", "(b)", "Its momentum is doubled. What happens to its kinetic energy?", "It becomes four times as large", [["It doubles", "Ek = p²/2m: Ek is proportional to p²."], ["It stays the same", "A larger momentum at the same mass means a larger speed."]], "Ek ∝ p², so doubling p multiplies Ek by 4.")
        ])
      };
    }
    // trolley A (m, v) hits B (m2) at rest. Elastic: standard results; inelastic: they stick.
    const elastic = p.el === 1 && difficulty === "hard";
    const vA = elastic ? ((p.m - p.m2) / (p.m + p.m2)) * p.v : (p.m * p.v) / (p.m + p.m2);
    const vB = elastic ? ((2 * p.m) / (p.m + p.m2)) * p.v : vA;
    const a = sig(vA, 3);
    const b = sig(vB, 3);
    const before = 0.5 * p.m * p.v ** 2;
    const after = 0.5 * p.m * a ** 2 + 0.5 * p.m2 * b ** 2;
    const isEl = Math.abs(before - after) / before < 0.02;
    const stem = elastic || difficulty === "hard"
      ? `Trolley A (mass ${fmt(p.m)} kg) moving at ${fmt(p.v)} m s⁻¹ hits trolley B (mass ${fmt(p.m2)} kg), which is at rest. Afterwards A moves at ${fmt(a)} m s⁻¹ and B at ${fmt(b)} m s⁻¹, both along A's original line (a negative value means backwards).`
      : `Trolley A (mass ${fmt(p.m)} kg) moving at ${fmt(p.v)} m s⁻¹ hits trolley B (mass ${fmt(p.m2)} kg), which is at rest. They stick together.`;
    if (difficulty === "medium") {
      return {
        stem,
        parts: lettered([
          calc("a", "(a)", "Calculate their velocity after the collision.", { label: "Velocity:", answer: qty(vA, MS, { sf: 2 }), errors: errors(vA, MS, [[p.v / 2, "Use conservation of momentum with both masses."], [(p.m * p.v) / p.m2, "After sticking, the total mass moves together."]]) }, 2, ["M1 m_A u = (m_A + m_B) v", `A1 ${pr(vA, 2)} m s⁻¹`], `v = ${fmt(p.m)} × ${fmt(p.v)} ÷ ${fmt(sig(p.m + p.m2, 3))} = ${fmt(sig(vA, 3))} m s⁻¹.`),
          calc("b", "(b)", "Calculate the kinetic energy lost.", { label: "Energy lost:", answer: qty(before - 0.5 * (p.m + p.m2) * vA ** 2, J, { sf: 2 }), errors: errors(before - 0.5 * (p.m + p.m2) * vA ** 2, J, [[before, "Subtract the kinetic energy after the collision."]]) }, 2, ["M1 Ek before and after", `A1 ${pr(before - 0.5 * (p.m + p.m2) * vA ** 2, 2)} J`], `Before: ${fmt(sig(before, 3))} J. After: ${fmt(sig(0.5 * (p.m + p.m2) * vA ** 2, 3))} J. Lost: ${fmt(sig(before - 0.5 * (p.m + p.m2) * vA ** 2, 3))} J.`)
        ])
      };
    }
    return {
      stem,
      parts: lettered([
        calc("a", "(a)", "Calculate the total kinetic energy before the collision.", { label: "Kinetic energy:", answer: qty(before, J, { sf: 3 }) }, 1, [`B1 ${pr(before, 3)} J`], `½ × ${fmt(p.m)} × ${fmt(p.v)}² = ${fmt(sig(before, 3))} J.`),
        calc("b", "(b)", "Calculate the total kinetic energy after the collision.", { label: "Kinetic energy:", answer: qty(after, J, { sf: 3 }), errors: errors(after, J, [[0.5 * p.m2 * b ** 2, "Include both trolleys."]]) }, 2, ["M1 ½mv² for each trolley", `A1 ${pr(after, 3)} J`], `½ × ${fmt(p.m)} × ${fmt(a)}² + ½ × ${fmt(p.m2)} × ${fmt(b)}² = ${fmt(sig(after, 3))} J.`),
        pickOne("c", "(c)", "Is the collision elastic?", isEl ? "Yes, because the total kinetic energy is the same before and after" : "No, because kinetic energy is lost", [[isEl ? "No, because kinetic energy is lost" : "Yes, because the total kinetic energy is the same before and after", `Compare ${fmt(sig(before, 3))} J with ${fmt(sig(after, 3))} J.`], ["Yes, because momentum is conserved", "Momentum is conserved in every collision; elastic means kinetic energy is conserved too."]], isEl ? "Kinetic energy is conserved (to rounding), so it's elastic." : "Kinetic energy decreases, so it's inelastic.")
      ])
    };
  }
};
