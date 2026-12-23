// Work, energy and power (pattern catalogue: content/ial-physics/analysis/patterns/work-energy-and-power.md). Unit 1, spec 1E.
import type { QuestionContent } from "@/features/content/template";
import { G_ACC, tied, calc, cosd, errors, explain, fmt, lettered, pickOne, plain, pr, qty, sig, sind, type Pattern, type Point } from "./common";

const MS = ["m s⁻¹", "m/s"];
const J = ["J"];

// ---------------------------------------------------------------------------
// WE1 · Work done by a force
// ---------------------------------------------------------------------------

const PULLS = [
  { who: "A child pulls a sledge", along: "across flat snow", by: "a rope", obj: "sledge" },
  { who: "A worker pulls a crate", along: "along a level floor", by: "a strap", obj: "crate" },
  { who: "A student pulls a suitcase", along: "along a level platform", by: "a strap", obj: "suitcase" }
];

type WE1 = { w: number; F: number; s: number; ang: number; m: number; h: number; u: number; v: number; L: number };

export const we1: Pattern<WE1> = {
  pick(rng) {
    return { w: rng.int(0, PULLS.length - 1), F: rng.int(20, 90), s: rng.int(5, 40), ang: rng.int(4, 12) * 5, m: rng.int(55, 95), h: rng.int(8, 40), u: rng.int(2, 6), v: rng.int(8, 16), L: rng.int(10, 30) * 10 };
  },
  // hard: some energy must go into work against resistance
  accept: (p) => G_ACC * p.h + 0.5 * p.u ** 2 > 0.5 * p.v ** 2 * 1.15 && Math.min(0.5 * p.u ** 2, p.u * (p.v - p.u)) > 0.08 * (G_ACC * p.h + 0.5 * p.u ** 2 - 0.5 * p.v ** 2),
  build(p, difficulty): QuestionContent {
    const c = PULLS[p.w];
    if (difficulty === "easy") {
      const W = p.F * p.s;
      return {
        stem: `${c.who} ${c.along} with a horizontal force of ${p.F} N, moving it ${p.s} m in the direction of the force.`,
        parts: [
          calc("a", "(a)", "Calculate the work done by the force.", { label: "Work done:", answer: qty(W, J, { sf: 3 }), errors: errors(W, J, [[p.F / p.s, "Work done = force × distance moved in the direction of the force."]]) }, 2, ["M1 W = FΔs", `A1 ${pr(W, 3)} J`], `W = ${p.F} × ${p.s} = ${fmt(W)} J.`),
          pickOne("b", "(b)", "Which of these is equivalent to the joule?", "newton metre (N m)", [["newton per metre (N m⁻¹)", "Work = force × distance, so the unit is newton × metre."], ["kg m s⁻²", "That is the newton (mass × acceleration)."], ["watt per second (W s⁻¹)", "A watt is a joule per second, so a joule is a watt × second."]], "W = FΔs, so 1 J = 1 N × 1 m = 1 N m (also kg m² s⁻²).")
        ]
      };
    }
    if (difficulty === "medium") {
      const W = p.F * p.s * cosd(p.ang);
      return {
        stem: `${c.who} ${c.along} ${p.s} m, pulling with ${c.by} at ${p.ang}° above the horizontal. The tension in the ${c.by.slice(2)} is ${p.F} N.`,
        parts: [
          calc("a", "(a)", "Calculate the work done by the pull.", { label: "Work done:", answer: qty(W, J, { sf: 3 }), errors: errors(W, J, [[p.F * p.s, "Only the component of the force along the motion does work: use F cos θ."], [p.F * p.s * sind(p.ang), "The component along the motion is F cos θ, where θ is the angle between the force and the motion."]]) }, 2, ["M1 W = FΔs cos θ", `A1 ${pr(W, 3)} J`], `The horizontal component of the pull is ${p.F} cos ${p.ang}° = ${fmt(sig(p.F * cosd(p.ang), 3))} N. W = ${fmt(sig(p.F * cosd(p.ang), 4))} × ${p.s} = ${fmt(sig(W, 4))} J.`),
          pickOne("b", "(b)", `How much work does the weight of the ${c.obj} do during this motion?`, "None, because the weight is perpendicular to the motion.", [["mg × the distance moved, because the weight always does work.", "Work needs a component of the force along the motion; the weight acts at right angles to it."], ["The same as the pull, because the load moves at constant speed.", "The pull's work goes into overcoming friction; the weight does no work on a level surface."]], "The weight acts vertically and the motion is horizontal, so the weight has no component along the motion and does no work.")
        ]
      };
    }
    // hard: cyclist freewheeling down a hill, work against resistance
    const m = p.m;
    const before = m * G_ACC * p.h + 0.5 * m * p.u ** 2;
    const after = 0.5 * m * p.v ** 2;
    const Wr = before - after;
    const Fr = Wr / p.L;
    return {
      stem: `A cyclist and bicycle of total mass ${m} kg freewheel down a road. The road drops ${p.h} m vertically over a length of ${p.L} m. The speed increases from ${p.u} m s⁻¹ to ${p.v} m s⁻¹. g = ${G_ACC} m s⁻².`,
      parts: [
        calc("a", "(a)", "Calculate the gravitational potential energy lost.", { label: "Energy:", answer: qty(m * G_ACC * p.h, J, { sf: 3 }), errors: errors(m * G_ACC * p.h, J, [[m * G_ACC * p.L, "Use the vertical drop, not the length of the road."]]) }, 2, ["M1 ΔEgrav = mgΔh", `A1 ${pr(m * G_ACC * p.h, 3)} J`], `ΔEgrav = ${m} × ${G_ACC} × ${p.h} = ${fmt(sig(m * G_ACC * p.h, 4))} J.`),
        calc("b", "(b)", "Calculate the work done against resistive forces.", { label: "Work done:", answer: qty(Wr, J, { sf: 2 }), errors: errors(Wr, J, [[m * G_ACC * p.h - 0.5 * m * (p.v - p.u) ** 2, "Find each kinetic energy separately: ½m(v² − u²), not ½m(v − u)²."], [m * G_ACC * p.h - after, "Include the kinetic energy at the start."]]) }, 3, ["M1 Ek = ½mv² at the start and the end", "M1 work against resistance = ΔEgrav − ΔEk", `A1 ${pr(Wr, 2)} J`], `ΔEk = ½ × ${m} × (${p.v}² − ${p.u}²) = ${fmt(sig(after - 0.5 * m * p.u ** 2, 4))} J. Work against resistance = ${fmt(sig(m * G_ACC * p.h, 4))} − ${fmt(sig(after - 0.5 * m * p.u ** 2, 4))} = ${fmt(sig(Wr, 3))} J.`),
        calc("c", "(c)", "Calculate the average resistive force.", { label: "Force:", answer: qty(Fr, ["N"], { sf: 2 }), errors: errors(Fr, ["N"], [[Wr / p.h, "The resistive force acts along the road: divide by the length of the road."]]) }, 2, ["M1 F = W ÷ distance along the road", `A1 ${pr(Fr, 2)} N`], `F = ${fmt(sig(Wr, 3))} ÷ ${p.L} = ${fmt(sig(Fr, 3))} N.`)
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// WE2 · Kinetic and gravitational potential energy
// ---------------------------------------------------------------------------

const SLIDES = [
  { what: "A child on a playground slide", top: "the top of the slide" },
  { what: "A box", top: "the top of a ramp" },
  { what: "A skateboarder", top: "the top of a ramp" }
];

type WE2 = { w: number; m: number; v: number; h: number; L: number; F: number };

export const we2: Pattern<WE2> = {
  pick(rng) {
    return { w: rng.int(0, SLIDES.length - 1), m: rng.int(20, 70), v: rng.int(20, 90) / 10, h: rng.int(15, 50) / 10, L: rng.int(30, 90) / 10, F: rng.int(15, 60) };
  },
  accept: (p) => p.L > p.h * 1.4 && p.m * G_ACC * p.h > p.F * p.L * 1.3,
  build(p, difficulty): QuestionContent {
    const c = SLIDES[p.w];
    if (difficulty === "easy") {
      const Ek = 0.5 * p.m * p.v ** 2;
      const Eg = p.m * G_ACC * p.h;
      return {
        stem: `${c.what} has a total mass of ${p.m} kg. g = ${G_ACC} m s⁻².`,
        parts: [
          calc("a", "(a)", `Calculate the kinetic energy when the speed is ${fmt(p.v)} m s⁻¹.`, { label: "Kinetic energy:", answer: qty(Ek, J, { sf: 3 }), errors: errors(Ek, J, [[p.m * p.v ** 2, "Ek = ½mv²: don't forget the ½."], [0.5 * p.m * p.v, "Ek = ½mv²: square the speed."]]) }, 2, ["M1 Ek = ½mv²", `A1 ${pr(Ek, 3)} J`], `Ek = ½ × ${p.m} × ${fmt(p.v)}² = ${fmt(sig(Ek, 4))} J.`),
          calc("b", "(b)", `Calculate the gain in gravitational potential energy when the mass is lifted through ${fmt(p.h)} m.`, { label: "Energy:", answer: qty(Eg, J, { sf: 3 }), errors: errors(Eg, J, [[p.m * p.h, "ΔEgrav = mgΔh: include g."]]) }, 2, ["M1 ΔEgrav = mgΔh", `A1 ${pr(Eg, 3)} J`], `ΔEgrav = ${p.m} × ${G_ACC} × ${fmt(p.h)} = ${fmt(sig(Eg, 4))} J.`)
        ]
      };
    }
    const vNo = Math.sqrt(2 * G_ACC * p.h);
    if (difficulty === "medium") {
      return {
        stem: `${c.what} starts from rest at ${c.top}, ${fmt(p.h)} m above the ground. Friction and air resistance are negligible. g = ${G_ACC} m s⁻².`,
        parts: [
          calc("a", "(a)", "Calculate the speed at the bottom.", { label: "Speed:", answer: qty(vNo, MS, { sf: 2 }), errors: errors(vNo, MS, [[G_ACC * p.h, "Equate mgh to ½mv², then take the square root: v = √(2gh)."], [Math.sqrt(G_ACC * p.h), "mgh = ½mv² gives v² = 2gh."]]) }, 3, ["M1 ΔEgrav = mgΔh", "M1 equate to ½mv²", `A1 ${pr(vNo, 2)} m s⁻¹`], `mgh = ½mv², so v = √(2 × ${G_ACC} × ${fmt(p.h)}) = ${fmt(sig(vNo, 3))} m s⁻¹. The mass cancels.`),
          pickOne("b", "(b)", "A second object with twice the mass starts from the same place. How does its speed at the bottom compare?", "It is the same.", [["It is twice as large.", "Both energies are proportional to the mass, so the mass cancels."], ["It is √2 times as large.", "The mass cancels: v = √(2gh) does not depend on m."]], "mgh = ½mv² gives v = √(2gh): the mass cancels, so the speed is the same.")
        ]
      };
    }
    // hard: friction along the slope
    const Wf = p.F * p.L;
    const v = Math.sqrt((2 * (p.m * G_ACC * p.h - Wf)) / p.m);
    return {
      stem: `${c.what} (total mass ${p.m} kg) starts from rest at ${c.top} and slides ${fmt(p.L)} m down it, dropping ${fmt(p.h)} m vertically. A constant frictional force of ${p.F} N acts along the slope. g = ${G_ACC} m s⁻².`,
      parts: [
        calc("a", "(a)", "Calculate the speed at the bottom.", { label: "Speed:", answer: qty(v, MS, { sf: 2 }), errors: errors(v, MS, [[vNo, "Friction does work as it slides: subtract the work done against friction."], [Math.sqrt((2 * (p.m * G_ACC * p.h - p.F * p.h)) / p.m), "Friction acts along the slope: multiply it by the length of the slope."]]) }, 4, ["M1 ΔEgrav = mgΔh", "M1 work against friction = F × length of slope", "M1 ½mv² = ΔEgrav − work against friction", `A1 ${pr(v, 2)} m s⁻¹`], `ΔEgrav = ${p.m} × ${G_ACC} × ${fmt(p.h)} = ${fmt(sig(p.m * G_ACC * p.h, 4))} J. Work against friction = ${p.F} × ${fmt(p.L)} = ${fmt(sig(Wf, 4))} J. ½ × ${p.m} × v² = ${fmt(sig(p.m * G_ACC * p.h - Wf, 4))}, so v = ${fmt(sig(v, 3))} m s⁻¹.`),
        pickOne("b", "(b)", "What happens to the energy transferred by the work done against friction?", "It is dissipated, heating the object and the surface.", [["It is destroyed.", "Energy is conserved: it is transferred, not destroyed."], ["It is stored as gravitational potential energy.", "Friction transfers energy to the thermal store of the object and the surroundings."]], "The work done against friction transfers energy to the thermal energy of the object and the slope: it is dissipated.")
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// WE3 · Power and efficiency
// ---------------------------------------------------------------------------

const AIR_DRAG = ["drag", "drag force", "air resistance", "resistive force", "resistive forces", "resistance", "air resistance force"];

export const DRAG_POWER: Point[] = [
  { id: "drag", text: "At a higher speed the drag (air resistance) is greater", accept: [[tied(AIR_DRAG, "up")]], reject: [[`${tied(AIR_DRAG, "down")}|drag stays|drag is the same|air resistance stays|air resistance is the same`]] },
  { id: "pfv", text: "and the power needed is force × velocity (P = Fv), so with a larger force and a larger speed the power increases (more than in proportion to speed)", accept: [["P = Fv|P=Fv|P = F v|force × velocity|force x velocity|force times velocity|force multiplied by velocity|force times speed|force × speed|force multiplied by speed"], ["work", "per second|each second|more distance|further|greater distance|more quickly|faster"]], reject: [["power decreas*|less power|power stays|power is the same"]] }
];

const CRANES = [
  { who: "A crane", load: "a load" },
  { who: "A lift motor", load: "a lift car and its passengers" },
  { who: "An electric winch", load: "a boat" }
];

type WE3 = { w: number; m: number; h: number; t: number; eff: number; F: number; v: number };

export const we3: Pattern<WE3> = {
  pick(rng) {
    return { w: rng.int(0, CRANES.length - 1), m: rng.int(20, 90) * 10, h: rng.int(5, 30), t: rng.int(8, 40), eff: rng.int(40, 85), F: rng.int(30, 90) * 10, v: rng.int(15, 35) };
  },
  build(p, difficulty): QuestionContent {
    const c = CRANES[p.w];
    const E = p.m * G_ACC * p.h;
    const P = E / p.t;
    const stem = `${c.who} lifts ${c.load} of total mass ${p.m} kg through a height of ${p.h} m at a steady speed in ${p.t} s. g = ${G_ACC} m s⁻².`;
    const power = calc("a", "(a)", "Calculate the useful power output.", { label: "Power:", answer: qty(P, ["W"], { sf: 2 }), errors: errors(P, ["W"], [[(p.m * p.h) / p.t, "The work done is the gain in gravitational potential energy, mgΔh: include g."], [E * p.t, "Power = work done ÷ time."]]) }, 3, ["M1 work done = mgΔh", "M1 P = W/t", `A1 ${pr(P, 2)} W`], `Work done = ${p.m} × ${G_ACC} × ${p.h} = ${fmt(sig(E, 4))} J. P = ${fmt(sig(E, 4))} ÷ ${p.t} = ${fmt(sig(P, 3))} W.`);
    if (difficulty === "easy") {
      return { stem, parts: [power, pickOne("b", "(b)", "Which of these is equivalent to the watt?", "joule per second (J s⁻¹)", [["joule second (J s)", "Power is energy per unit time: joules ÷ seconds."], ["newton metre (N m)", "That is the joule (or the unit of a moment)."], ["newton second (N s)", "That is the unit of impulse (momentum)."]], "Power = energy ÷ time, so 1 W = 1 J s⁻¹.")] };
    }
    const Pin = P / (p.eff / 100);
    if (difficulty === "medium") {
      return {
        stem,
        parts: [
          power,
          (() => {
            const e = (P / sig(Pin, 3)) * 100;
            return calc("b", "(b)", `The input power is ${pr(Pin, 3)} W. Calculate the efficiency.`, { label: "Efficiency (%):", answer: { ...plain(e, 2), alternatives: [e / 100] }, errors: [{ match: plain((sig(Pin, 3) / P) * 100, 2), feedback: "Efficiency = useful output ÷ total input: the output goes on top." }] }, 2, ["M1 efficiency = useful power output ÷ total power input", `A1 ${pr(e, 2)}% (or ${pr(e / 100, 2)})`], `Efficiency = ${fmt(sig(P, 3))} ÷ ${pr(Pin, 3)} × 100 = ${fmt(sig(e, 3))}%.`);
          })()
        ]
      };
    }
    // hard: time from efficiency and input, then a car's power against drag
    const PinR = sig(Pin, 2);
    const t = E / ((p.eff / 100) * PinR);
    const Pd = p.F * p.v;
    return {
      stem: `${c.who} with an efficiency of ${p.eff}% lifts ${c.load} of total mass ${p.m} kg through a height of ${p.h} m at a steady speed. Its input power is ${fmt(PinR)} W. g = ${G_ACC} m s⁻².`,
      parts: lettered([
        calc("a", "(a)", "Calculate the time taken to raise it.", { label: "Time:", answer: qty(t, ["s"], { sf: 2 }), errors: errors(t, ["s"], [[E / PinR, "Only the useful part of the input power raises the load: multiply by the efficiency."], [(E * (p.eff / 100)) / PinR, "The useful power is efficiency × input power; divide the energy by that."]]) }, 3, ["M1 useful power = efficiency × input power", "M1 t = mgΔh ÷ useful power", `A1 ${pr(t, 2)} s`], `Useful power = ${p.eff / 100} × ${fmt(PinR)} = ${fmt(sig((p.eff / 100) * PinR, 4))} W. t = ${fmt(sig(E, 4))} ÷ ${fmt(sig((p.eff / 100) * PinR, 4))} = ${fmt(sig(t, 3))} s.`),
        calc("b", "(b)", `A car travels at a steady ${p.v} m s⁻¹ against a total resistive force of ${p.F} N. Calculate the power the engine must deliver to the wheels.`, { label: "Power:", answer: qty(Pd, ["W"], { sf: 2 }), errors: errors(Pd, ["W"], [[p.F / p.v, "Power = force × velocity."]]) }, 2, ["M1 P = Fv", `A1 ${pr(Pd, 2)} W`], `At a steady speed the driving force equals the resistive force: P = ${p.F} × ${p.v} = ${fmt(Pd)} W.`),
        explain("c", "(c)", "Explain why the car needs much more than twice the power to travel at twice the speed.", DRAG_POWER, 2, "Drag increases with speed, so at twice the speed the resistive force is much larger. The power is P = Fv, so it increases both because the force is larger and because the speed is larger.")
      ])
    };
  }
};
