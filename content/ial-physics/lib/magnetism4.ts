// Magnetic forces and electromagnetic induction (pattern catalogue: content/ial-physics/analysis/patterns/magnetic-fields-and-induction.md). Unit 4, spec 4E.
import type { QuestionContent } from "@/features/content/template";
import { E_CHARGE, calc, errors, explain, fmt, lettered, pickOne, pr, qty, sf, sig, sind, tied, type Pattern, type Point } from "./common";

const T = ["T"];
const WB = ["Wb"];

// ---------------------------------------------------------------------------
// MI1 · Force on moving charges
// ---------------------------------------------------------------------------

type MI1 = { B: number; v: number; th: number; d: number; dir: number; vel?: number };

// x to the right, y towards the top of the page, z out of the page.
type Vec = [number, number, number];
export const DIRECTIONS: Array<[string, Vec]> = [
  ["to the right", [1, 0, 0]],
  ["to the left", [-1, 0, 0]],
  ["towards the top of the page", [0, 1, 0]],
  ["towards the bottom of the page", [0, -1, 0]],
  ["out of the page", [0, 0, 1]],
  ["into the page", [0, 0, -1]]
];
const vec = (name: string): Vec => DIRECTIONS.find(([n]) => n === name)![1];
const named = (v: Vec): string => DIRECTIONS.find(([, d]) => d.every((x, i) => x === v[i]))![0];
/** The direction of the magnetic force F = qv × B on a charge of sign q (+1 or −1). */
export function forceDirection(q: 1 | -1, velocity: string, field: string): string {
  const [a, b] = [vec(velocity), vec(field)];
  return named([q * (a[1] * b[2] - a[2] * b[1]), q * (a[2] * b[0] - a[0] * b[2]), q * (a[0] * b[1] - a[1] * b[0])] as Vec);
}
const FIELDS = ["into the page", "out of the page"];
const VELOCITIES = ["to the right", "to the left", "towards the top of the page", "towards the bottom of the page"];
const opposite = (d: string) => named(vec(d).map((x) => -x || 0) as Vec);

export const mi1: Pattern<MI1> = {
  pick(rng) {
    return { B: rng.int(5, 80), v: rng.int(10, 90) / 10, th: rng.int(3, 9) * 10, d: rng.int(20, 90), dir: rng.int(0, 1), vel: rng.int(0, 3) };
  },
  build(p, difficulty): QuestionContent {
    const B = p.B / 1000;
    const v = p.v * 1e6;
    if (difficulty === "easy") {
      const F = B * E_CHARGE * v;
      return {
        stem: `A proton moves at ${fmt(p.v)} × 10⁶ m s⁻¹ at right angles to a magnetic field of flux density ${p.B} mT. e = ${sf(E_CHARGE, 3)} C.`,
        parts: lettered([
          calc("a", "(a)", "Calculate the magnetic force on the proton.", { label: "Force:", answer: qty(F, ["N"], { sf: 2 }), errors: errors(F, ["N"], [[p.B * E_CHARGE * v, "Change mT to T."]]) }, 2, ["M1 F = Bqv", `A1 ${sf(F, 2)} N`], `F = ${fmt(B)} × ${sf(E_CHARGE, 3)} × ${sf(v, 2)} = ${sf(F, 3)} N.`),
          pickOne("b", "(b)", "Why does the magnetic force not change the proton's speed?", "The force is always at right angles to the velocity, so it does no work", [["The force is too small", "Even a large magnetic force wouldn't change the speed."], ["The force is parallel to the velocity", "It is perpendicular to the velocity."]], "F ⊥ v, so no work is done: the speed is constant and the path is a circle.")
        ])
      };
    }
    if (difficulty === "medium") {
      const F = B * E_CHARGE * v * sind(p.th);
      const field = FIELDS[p.dir];
      const velocity = VELOCITIES[p.vel ?? 0];
      const force = forceDirection(-1, velocity, field);
      const wrongWay = opposite(force);
      return {
        stem: `An electron moves at ${fmt(p.v)} × 10⁶ m s⁻¹ in a magnetic field of ${p.B} mT, at ${p.th}° to the field lines. e = ${sf(E_CHARGE, 3)} C.`,
        parts: lettered([
          calc("a", "(a)", "Calculate the magnetic force on the electron.", { label: "Force:", answer: qty(F, ["N"], { sf: 2 }), errors: errors(F, ["N"], [[B * E_CHARGE * v, "Include sin θ: F = Bqv sin θ."], [B * E_CHARGE * v * Math.cos((p.th * Math.PI) / 180), "Use the sine of the angle between v and B."]]) }, 2, ["M1 F = Bqv sin θ", `A1 ${sf(F, 2)} N`], `F = ${fmt(B)} × ${sf(E_CHARGE, 3)} × ${sf(v, 2)} × sin ${p.th}° = ${sf(F, 3)} N.`),
          pickOne("b", "(b)", `In another field directed ${field}, an electron moves ${velocity}. Which way is the force on it?`, cap(force), [[cap(wrongWay), `That is the force on a positive charge. An electron moving ${velocity} is a conventional current the other way, so the force is reversed.`], [cap(velocity), "The force is perpendicular to both the field and the velocity."]], `Fleming's left-hand rule uses conventional current, which is opposite to the electron's motion. With the field ${field}, the force on the electron is ${force}.`)
        ])
      };
    }
    // Hall effect: charge carriers moving at drift velocity v: e(V/d) = Bev, so v = V/(Bd)
    const VH = p.d / 100; // mV
    const dd = 2; // mm
    const vd = (VH * 1e-3) / (B * dd * 1e-3);
    return {
      stem: `A Hall probe has a semiconductor slice ${dd} mm wide. In a field of ${p.B} mT at right angles to the slice, the Hall voltage across its width is ${fmt(VH)} mV.`,
      parts: lettered([
        calc("a", "(a)", "Calculate the drift velocity of the charge carriers.", { label: "Drift velocity:", answer: qty(vd, ["m s⁻¹", "m/s"], { sf: 2 }), errors: errors(vd, ["m s⁻¹", "m/s"], [[(VH * 1e-3) / B, "The electric field is V_H ÷ width: v = V_H/(Bd)."], [(VH * 1e-3 * dd * 1e-3) / B, "Divide by the width: E = V_H/d."]]) }, 3, ["M1 eE = Bev", "M1 E = V_H/d", `A1 ${pr(vd, 2)} m s⁻¹`], `The electric and magnetic forces balance: e(V_H/d) = Bev, so v = V_H/(Bd) = ${sf(VH * 1e-3, 2)} ÷ (${fmt(B)} × ${dd / 1000}) = ${fmt(sig(vd, 3))} m s⁻¹.`),
        pickOne("b", "(b)", "Why is a semiconductor used rather than a metal?", "It has fewer charge carriers, so they drift faster and the Hall voltage is larger", [["It has more charge carriers, so the Hall voltage is larger", "A semiconductor has far fewer carriers per m³."], ["Metals are not affected by magnetic fields", "The force acts on moving charges in any conductor."]], "Fewer carriers means a larger drift velocity for the same current, so a larger Hall voltage.")
      ])
    };
  }
};

const cap = (t: string) => t[0].toUpperCase() + t.slice(1);

// ---------------------------------------------------------------------------
// MI2 · Force on a current
// ---------------------------------------------------------------------------

type MI2 = { B: number; I: number; L: number; th: number; m: number };

export const mi2: Pattern<MI2> = {
  pick(rng) {
    return { B: rng.int(5, 90), I: rng.int(10, 80) / 10, L: rng.int(5, 30), th: rng.int(3, 8) * 10, m: rng.int(5, 40) };
  },
  build(p, difficulty): QuestionContent {
    const B = p.B / 1000;
    const L = p.L / 100;
    const F = B * p.I * L;
    if (difficulty === "easy") {
      return {
        stem: `A wire of length ${p.L} cm carries a current of ${fmt(p.I)} A at right angles to a magnetic field of ${p.B} mT.`,
        parts: lettered([
          calc("a", "(a)", "Calculate the force on the wire.", { label: "Force:", answer: qty(F, ["N"], { sf: 2 }), errors: errors(F, ["N"], [[p.B * p.I * L, "Change mT to T."], [B * p.I * p.L, "Change cm to m."]]) }, 2, ["M1 F = BIl", `A1 ${pr(F, 2)} N`], `F = ${fmt(B)} × ${fmt(p.I)} × ${fmt(L)} = ${fmt(sig(F, 3))} N.`),
          pickOne("b", "(b)", "The wire is turned so that it lies along the field lines. What is the force now?", "Zero", [["The same", "F = BIl sin θ: with θ = 0 there's no force."], ["Twice as large", "Parallel to the field, sin θ = 0."]], "F = BIl sin θ, and sin 0° = 0.")
        ])
      };
    }
    if (difficulty === "medium") {
      const Fm = sig(B * p.I * L * sind(p.th), 2);
      const Bf = Fm / (p.I * L * sind(p.th));
      return {
        stem: `A wire of length ${p.L} cm carrying ${fmt(p.I)} A is at ${p.th}° to a uniform magnetic field. The force on it is ${sf(Fm, 2)} N.`,
        parts: lettered([
          calc("a", "(a)", "Calculate the magnetic flux density.", { label: "Flux density:", answer: qty(Bf, T, { sf: 2 }), errors: errors(Bf, T, [[Fm / (p.I * L), "Include sin θ: F = BIl sin θ."], [Fm / (p.I * p.L * sind(p.th)), "Change cm to m."]]) }, 2, ["M1 B = F/(Il sin θ)", `A1 ${sf(Bf, 2)} T`], `B = ${sf(Fm, 2)} ÷ (${fmt(p.I)} × ${fmt(L)} × sin ${p.th}°) = ${sf(Bf, 3)} T.`),
          pickOne("b", "(b)", "What is the tesla equal to?", "One newton per ampere per metre", [["One newton ampere metre", "B = F/(Il), so 1 T = 1 N ÷ (A × m)."], ["One weber metre", "1 T = 1 Wb m⁻²: a weber per square metre."]], "B = F/(Il): 1 T = 1 N A⁻¹ m⁻¹.")
        ])
      };
    }
    // a rod of mass m g on rails: acceleration
    const m = p.m / 1000;
    const a = F / m;
    return {
      stem: `A metal rod of mass ${p.m} g lies across two horizontal rails ${p.L} cm apart, in a vertical magnetic field of ${p.B} mT. A current of ${fmt(p.I)} A flows through the rod. Friction is negligible.`,
      parts: lettered([
        calc("a", "(a)", "Calculate the initial acceleration of the rod.", { label: "Acceleration:", answer: qty(a, ["m s⁻²", "m/s²", "m/s^2"], { sf: 2 }), errors: errors(a, ["m s⁻²", "m/s²", "m/s^2"], [[F / p.m, "Change the mass to kg."]]) }, 3, ["M1 F = BIl", "M1 a = F/m", `A1 ${pr(a, 2)} m s⁻²`], `F = ${fmt(B)} × ${fmt(p.I)} × ${fmt(L)} = ${sf(F, 3)} N. a = ${sf(F, 3)} ÷ ${m} = ${fmt(sig(a, 3))} m s⁻².`),
        pickOne("b", "(b)", "As the rod speeds up, an e.m.f. is induced in it. How does this affect the current?", "It opposes the supply, so the current falls", [["It adds to the supply, so the current rises", "Lenz's law: the induced e.m.f. opposes the change producing it."], ["It has no effect on the current", "The induced e.m.f. acts against the supply p.d."]], "By Lenz's law the induced e.m.f. opposes the supply, so the current and the force fall as the rod speeds up.")
      ])
    };
  }
};

// ---------------------------------------------------------------------------
// MI3 · Electromagnetic induction
// ---------------------------------------------------------------------------

const FLUX_NOUNS = ["flux", "flux linkage", "magnetic flux", "field through the coil"];

export const LENZ: Point[] = [
  { id: "change", text: "As the magnet moves into the coil, the flux linking the coil changes, so an e.m.f. is induced (Faraday's law)", accept: [[`${tied(FLUX_NOUNS, "up")}|flux linking the coil changes|flux through the coil changes|linking the coil changes|flux changes|change in flux|change of flux|changing flux|flux linkage changes|rate of change of flux|cuts the field|cutting field lines|cuts field lines|field lines are cut`]] },
  { id: "oppose", text: "By Lenz's law the induced current flows so as to oppose the change that causes it", accept: [["oppos*|against|resist*", "change|motion|magnet|movement|cause*"]], reject: [["helps the change|adds to the change|in the same direction as the change|attracts the magnet in|pulls the magnet in"]] },
  { id: "pole", text: "So the near end of the coil becomes a north pole, repelling the approaching magnet's north pole", accept: [["becomes a north pole|becomes north|end is a north pole|end is north|end is a n pole|north pole is induced|north pole forms|induced north pole|forms a north pole|makes a north pole|north pole at the near end|north pole at the end|north pole facing|like poles repel|same poles repel|like poles|two north poles|north poles repel|north pole repels"]], reject: [["south pole is induced at the near end|near end becomes a south pole|end becomes south|attract* the magnet|attract* the north"]] }
];

type MI3 = { B: number; A: number; N: number; t: number; f: number };

export const mi3: Pattern<MI3> = {
  pick(rng) {
    return { B: rng.int(10, 90), A: rng.int(4, 40), N: rng.int(5, 50) * 10, t: rng.int(5, 50), f: rng.int(10, 60) };
  },
  build(p, difficulty): QuestionContent {
    const B = p.B / 1000;
    const A = p.A / 10000;
    const phi = B * A;
    const flux = calc("a", "(a)", `A coil of area ${p.A} cm² is at right angles to a field of ${p.B} mT. Calculate the magnetic flux through it.`, { label: "Flux:", answer: qty(phi, WB, { sf: 2 }), errors: errors(phi, WB, [[B * p.A, "Change cm² to m²: × 10⁻⁴."], [p.B * A, "Change mT to T."]]) }, 2, ["M1 Φ = BA", `A1 ${sf(phi, 2)} Wb`], `Φ = ${fmt(B)} × ${sf(A, 2)} = ${sf(phi, 3)} Wb.`);
    if (difficulty === "easy") return { stem: "Coils in magnetic fields have flux linking them.", parts: lettered([flux, pickOne("b", "(b)", "The coil has N turns. What is its flux linkage?", "The number of turns times the flux (NΦ)", [["The flux divided by the number of turns", "Flux linkage = number of turns × flux through each turn."], ["Just the flux, whatever the number of turns", "Each turn links the flux, so multiply by N."]], "Flux linkage = NΦ (Wb-turns).")]) };
    const emf = (p.N * phi) / (p.t / 100);
    const avg = calc("b", "(b)", `The coil has ${p.N} turns. The field is reduced to zero in ${fmt(p.t / 100)} s. Calculate the average e.m.f. induced.`, { label: "E.m.f.:", answer: qty(emf, ["V"], { sf: 2 }), errors: errors(emf, ["V"], [[phi / (p.t / 100), "Multiply by the number of turns: ε = NΔΦ/Δt."], [p.N * phi * (p.t / 100), "Divide by the time."]]) }, 2, ["M1 ε = Δ(NΦ)/Δt", `A1 ${pr(emf, 2)} V`], `ε = ${p.N} × ${sf(phi, 3)} ÷ ${fmt(p.t / 100)} = ${fmt(sig(emf, 3))} V.`);
    if (difficulty === "medium") return { stem: "Coils in magnetic fields have flux linking them.", parts: lettered([flux, avg]) };
    const w = 2 * Math.PI * p.f;
    const peak = p.N * phi * w;
    return {
      stem: "A bar magnet is pushed, north pole first, into a coil connected to a sensitive ammeter.",
      parts: lettered([
        explain("a", "(a)", "Explain why a current flows and why the coil pushes back on the magnet.", LENZ, 3, "As the magnet moves in, the flux linking the coil changes, so an e.m.f. is induced and a current flows. By Lenz's law the current opposes the change causing it, so the near end of the coil becomes a north pole and repels the magnet's north pole."),
        { ...flux, id: "b", label: "(b)" },
        calc("c", "(c)", `The coil has ${p.N} turns and is rotated at ${p.f} revolutions per second in the field. Calculate the peak e.m.f. (ε₀ = BANω).`, { label: "Peak e.m.f.:", answer: qty(peak, ["V"], { sf: 2 }), errors: errors(peak, ["V"], [[p.N * phi * p.f, "ω = 2πf."]]) }, 2, ["M1 ω = 2πf", `A1 ${pr(peak, 2)} V`], `ω = 2π × ${p.f} = ${fmt(sig(w, 3))} rad s⁻¹. ε₀ = ${p.N} × ${sf(phi, 3)} × ${fmt(sig(w, 3))} = ${fmt(sig(peak, 3))} V.`)
      ])
    };
  }
};
