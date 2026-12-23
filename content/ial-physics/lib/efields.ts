// Electric fields and capacitors (pattern catalogues: content/ial-physics/analysis/patterns/electric-fields.md, capacitors.md). Unit 4, spec 4C and 4D.
import type { QuestionContent } from "@/features/content/template";
import { An, E_CHARGE, K_COULOMB, M_E, an, calc, errors, fmt, lettered, pickOne, pr, qty, sf, sig, type Pattern } from "./common";

const NC = ["N C⁻¹", "V m⁻¹", "N/C", "V/m"];
const CONSTS = `k = ${sf(K_COULOMB, 3)} N m² C⁻²; e = ${sf(E_CHARGE, 3)} C.`;

// ---------------------------------------------------------------------------
// EF1 · Coulomb's law and radial fields
// ---------------------------------------------------------------------------

const NUCLEI = [
  { name: "gold", Z: 79 },
  { name: "silver", Z: 47 },
  { name: "lead", Z: 82 },
  { name: "tin", Z: 50 }
];

type EF1 = { q: number; r: number; q2: number; n: number; E: number };

export const ef1: Pattern<EF1> = {
  pick(rng) {
    return { q: rng.int(10, 90) / 10, r: rng.int(5, 50), q2: rng.int(10, 90) / 10, n: rng.int(0, NUCLEI.length - 1), E: rng.int(30, 80) / 10 };
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const Q = p.q * 1e-9;
      const r = p.r / 100;
      const E = (K_COULOMB * Q) / r ** 2;
      return {
        stem: `A small sphere carries a charge of +${fmt(p.q)} nC. ${CONSTS}`,
        parts: lettered([
          calc("a", "(a)", `Calculate the electric field strength ${p.r} cm from the centre of the sphere.`, { label: "Field strength:", answer: qty(E, NC, { sf: 2 }), errors: errors(E, NC, [[(K_COULOMB * Q) / r, "Square the distance: E = kQ/r²."], [(K_COULOMB * Q) / p.r ** 2, "Change cm to m."]]) }, 2, ["M1 E = kQ/r²", `A1 ${pr(E, 2)} N C⁻¹`], `E = ${sf(K_COULOMB, 3)} × ${sf(Q, 2)} ÷ ${fmt(r)}² = ${fmt(sig(E, 3))} N C⁻¹.`),
          pickOne("b", "(b)", "The distance from the sphere is doubled. What happens to the field strength?", "It becomes a quarter", [["It halves", "E = kQ/r²: an inverse-square law."], ["It doubles", "The field gets weaker further away."]], "E ∝ 1/r²: twice the distance, a quarter of the field.")
        ])
      };
    }
    if (difficulty === "medium") {
      const Q1 = p.q * 1e-9;
      const Q2 = -p.q2 * 1e-9;
      const r = p.r / 100;
      const F = (K_COULOMB * Q1 * Math.abs(Q2)) / r ** 2;
      return {
        stem: `Two small charged spheres are ${p.r} cm apart, centre to centre. One has a charge of +${fmt(p.q)} nC and the other −${fmt(p.q2)} nC. ${CONSTS}`,
        parts: lettered([
          calc("a", "(a)", "Calculate the size of the force between them.", { label: "Force:", answer: qty(F, ["N"], { sf: 2 }), errors: errors(F, ["N"], [[(K_COULOMB * Q1 * Math.abs(Q2)) / r, "Square the separation."], [(K_COULOMB * p.q * p.q2) / r ** 2, "Change nC to C (× 10⁻⁹)."]]) }, 2, ["M1 F = kQ₁Q₂/r²", `A1 ${pr(F, 2)} N`], `F = ${sf(K_COULOMB, 3)} × ${sf(Q1, 2)} × ${sf(Math.abs(Q2), 2)} ÷ ${fmt(r)}² = ${sf(F, 3)} N.`),
          pickOne("b", "(b)", "Is the force attractive or repulsive?", "Attractive", [["Repulsive", "The charges are opposite, so they attract."], ["Neither: the forces cancel", "Each sphere feels a force towards the other."]], "Opposite charges attract.")
        ])
      };
    }
    // closest approach of an alpha particle: Ek = kQq/r
    const N = NUCLEI[p.n];
    const Ek = p.E * 1.6e-13;
    const r = (K_COULOMB * 2 * E_CHARGE * N.Z * E_CHARGE) / Ek;
    return {
      stem: `An alpha particle with kinetic energy ${fmt(p.E)} MeV travels directly towards a ${N.name} nucleus (proton number ${N.Z}). 1 MeV = 1.60 × 10⁻¹³ J. ${CONSTS}`,
      parts: lettered([
        calc("a", "(a)", "Calculate the distance of closest approach.", { label: "Distance:", answer: qty(r, ["m"], { sf: 2 }), errors: errors(r, ["m"], [[r / 2, "The alpha particle's charge is +2e."], [(K_COULOMB * 2 * E_CHARGE * N.Z * E_CHARGE) / (p.E * 1e6), "Change MeV to J."]]) }, 3, ["M1 charges 2e and Ze", "M1 Ek = kQq/r", `A1 ${sf(r, 2)} m`], `At closest approach all the kinetic energy has become electric potential energy: r = k(2e)(${N.Z}e)/Ek = ${sf(r, 3)} m.`),
        pickOne("b", "(b)", "Why is this distance an upper limit for the radius of the nucleus?", "The alpha particle doesn't touch the nucleus, so the nucleus must be smaller than this", [["The alpha particle passes through the nucleus", "It is turned back by the repulsion before reaching it."], ["The nucleus attracts the alpha particle", "Both are positive, so they repel."]], "The alpha particle stops before reaching the nucleus, so the nuclear radius is less than the closest approach.")
      ])
    };
  }
};

// ---------------------------------------------------------------------------
// EF2 · Uniform fields between plates
// ---------------------------------------------------------------------------

type EF2 = { V: number; d: number; L: number; u: number };

export const ef2: Pattern<EF2> = {
  pick(rng) {
    return { V: rng.int(10, 200) * 10, d: rng.int(10, 60), L: rng.int(3, 8), u: rng.int(15, 60) };
  },
  accept(p, difficulty) {
    if (difficulty !== "hard") return true;
    // The electron must clear the plates: deflection at most 80% of half the gap.
    const d = p.d / 1000;
    const a = (p.V / d) * E_CHARGE / M_E;
    const t = p.L / 100 / (p.u * 1e6);
    return 0.5 * a * t ** 2 <= 0.8 * (d / 2);
  },
  build(p, difficulty): QuestionContent {
    const d = p.d / 1000;
    const E = p.V / d;
    const field = calc("a", "(a)", "Calculate the electric field strength between the plates.", { label: "Field strength:", answer: qty(E, NC, { sf: 2 }), errors: errors(E, NC, [[p.V / p.d, "Change mm to m."], [p.V * d, "E = V/d."]]) }, 2, ["M1 E = V/d", `A1 ${pr(E, 2)} V m⁻¹`], `E = ${p.V} ÷ ${fmt(d)} = ${fmt(sig(E, 3))} V m⁻¹.`);
    const stem = `Two parallel plates ${p.d} mm apart have a p.d. of ${p.V} V between them. e = ${sf(E_CHARGE, 3)} C; electron mass = ${sf(M_E, 3)} kg.`;
    if (difficulty === "easy") return { stem, parts: lettered([field, pickOne("b", "(b)", "How does the field strength vary between the plates (away from the edges)?", "It is the same everywhere", [["It is strongest next to the positive plate", "Between parallel plates the field is uniform."], ["It is strongest in the middle", "The field lines are evenly spaced: uniform."]], "The field between parallel plates is uniform (evenly spaced, parallel lines).")]) };
    const a = (E * E_CHARGE) / M_E;
    const acc = calc("b", "(b)", "Calculate the acceleration of an electron between the plates.", { label: "Acceleration:", answer: qty(a, ["m s⁻²", "m/s²", "m/s^2"], { sf: 2 }), errors: errors(a, ["m s⁻²", "m/s²", "m/s^2"], [[(p.V * E_CHARGE) / M_E, "Use E = V/d, not V."]]) }, 2, ["M1 F = EQ, a = F/m", `A1 ${sf(a, 2)} m s⁻²`], `F = ${fmt(sig(E, 3))} × ${sf(E_CHARGE, 3)} = ${sf(E * E_CHARGE, 3)} N. a = F ÷ m = ${sf(a, 3)} m s⁻².`);
    if (difficulty === "medium") return { stem, parts: lettered([field, acc]) };
    const u = p.u * 1e6;
    const L = p.L / 100;
    const t = L / u;
    const y = 0.5 * a * t ** 2;
    return {
      stem: `${stem} An electron enters midway between the plates at ${sf(u, 2)} m s⁻¹, parallel to them. The plates are ${p.L} cm long.`,
      parts: lettered([
        field,
        acc,
        calc("c", "(c)", "Calculate the vertical deflection of the electron as it leaves the plates.", { label: "Deflection:", answer: qty(y, ["m"], { sf: 2 }), errors: errors(y, ["m"], [[a * t ** 2, "s = ½at²."], [0.5 * a * (d / u) ** 2, "The time between the plates uses their length, not their separation."]]) }, 3, ["M1 t = L/u", "M1 y = ½at²", `A1 ${sf(y, 2)} m`], `t = ${fmt(L)} ÷ ${sf(u, 2)} = ${sf(t, 3)} s. y = ½ × ${sf(a, 3)} × (${sf(t, 3)})² = ${sf(y, 3)} m.`)
      ])
    };
  }
};

// ---------------------------------------------------------------------------
// EF3 · Field lines, equipotentials and potential
// ---------------------------------------------------------------------------

type EF3 = { k: number; V: number; d: number; x: number };

export const ef3: Pattern<EF3> = {
  pick(rng) {
    return { k: rng.int(0, 2), V: rng.int(2, 24) * 50, d: rng.int(2, 12), x: rng.int(1, 9) };
  },
  build(p, difficulty): QuestionContent {
    const pattern = [
      ["an isolated positive point charge", "Straight lines pointing radially outwards from the charge"],
      ["an isolated negative point charge", "Straight lines pointing radially inwards towards the charge"],
      ["two parallel plates, the top one positive", "Parallel, evenly spaced lines from the top plate to the bottom plate"]
    ][p.k];
    const shape = pickOne("a", "(a)", `Which describes the field lines of ${pattern[0]}?`, pattern[1], [["Straight lines pointing radially outwards from the charge", "That is the field of a positive point charge."], ["Straight lines pointing radially inwards towards the charge", "That is the field of a negative point charge."], ["Parallel, evenly spaced lines from the top plate to the bottom plate", "That is the uniform field between plates."], ["Circles around the charge", "Electric field lines start and end on charges; they don't form circles."]].filter(([t]) => t !== pattern[1]) as Array<[string, string]>, `${pattern[1]}: field lines show the direction of the force on a positive charge.`);
    const define = pickOne("b", "(b)", "What is meant by the electric field strength at a point?", "The force per unit positive charge placed at that point", [["The force on any charge at that point", "It's the force per unit charge (F/Q)."], ["The energy per unit charge at that point", "That is the electric potential."], ["The number of field lines at that point", "Line spacing shows strength, but the definition is F/Q."]], "E = F/Q: force per unit positive charge.");
    if (difficulty === "easy") return { stem: "Electric fields can be shown by field lines.", parts: lettered([shape, define]) };
    const d = p.d / 100;
    const x = (p.x / 10) * d;
    const Vx = p.V * (1 - p.x / 10);
    const pot = calc("c", "(c)", `Plates ${p.d} cm apart have the top plate at ${p.V} V and the bottom plate at 0 V. Calculate the potential at a point ${fmt(sig(x * 100, 3))} cm below the top plate.`, { label: "Potential:", answer: qty(Vx, ["V"], { sf: 2 }), errors: errors(Vx, ["V"], [[p.V - Vx, "Measure from the correct plate: the potential falls steadily from the top plate."]]) }, 2, ["M1 V changes uniformly with distance", `A1 ${pr(Vx, 2)} V`], `The potential falls by ${p.V} V over ${p.d} cm, so ${fmt(sig(x * 100, 3))} cm down it is ${p.V} × ${fmt(1 - p.x / 10)} = ${fmt(sig(Vx, 3))} V.`);
    if (difficulty === "medium") return { stem: "Electric fields can be shown by field lines and equipotentials.", parts: lettered([define, pot]) };
    return {
      stem: "Electric fields can be shown by field lines and equipotentials.",
      parts: lettered([
        define,
        pot,
        pickOne("c", "(c)", "A probe connected to a voltmeter is moved between the plates so that the reading doesn't change. How must it move?", "Parallel to the plates, at right angles to the field lines", [["Along a field line, from one plate towards the other", "Moving along the field the potential changes steadily."], ["In a circle around the centre of the plates", "Equipotentials between parallel plates are flat planes parallel to the plates."]], "Equipotentials are perpendicular to the field lines: between plates, planes parallel to the plates."),
        pickOne("d", "(d)", "Is electric potential a scalar or a vector?", "A scalar", [["A vector, in the direction of the field", "Potential has size only: energy per unit charge."], ["A vector, against the field", "Field strength is the vector; potential is a scalar."]], "Potential is energy per unit charge: a scalar.")
      ])
    };
  }
};

// ---------------------------------------------------------------------------
// CA1 · Capacitance and energy stored
// ---------------------------------------------------------------------------

const DEVICES = [
  { what: "A camera flash capacitor", C: [100, 470], unit: "μF", V: [200, 330] },
  { what: "A defibrillator capacitor", C: [30, 70], unit: "μF", V: [3000, 5000] },
  { what: "A memory back-up capacitor", C: [0.1, 1], unit: "F", V: [3, 5.5] }
];

type CA1 = { k: number; C: number; V: number; f: number };

export const ca1: Pattern<CA1> = {
  pick(rng) {
    const k = rng.int(0, DEVICES.length - 1);
    const D = DEVICES[k];
    const C = D.unit === "F" ? rng.int(D.C[0] * 10, D.C[1] * 10) / 10 : rng.int(D.C[0], D.C[1]);
    const V = D.V[1] < 10 ? rng.int(D.V[0] * 10, D.V[1] * 10) / 10 : rng.int(D.V[0] / 10, D.V[1] / 10) * 10;
    return { k, C, V, f: rng.int(30, 80) };
  },
  build(p, difficulty): QuestionContent {
    const D = DEVICES[p.k];
    const C = D.unit === "F" ? p.C : p.C * 1e-6;
    const Q = C * p.V;
    const W = 0.5 * C * p.V ** 2;
    const stem = `${D.what} of ${fmt(p.C)} ${D.unit} is charged to ${fmt(p.V)} V.`;
    const charge = calc("a", "(a)", "Calculate the charge stored.", { label: "Charge:", answer: qty(Q, ["C"], { sf: 2 }), errors: errors(Q, ["C"], [[C / p.V, "Q = CV."]]) }, 1, [`B1 ${pr(Q, 2)} C`], `Q = ${sf(C, 3)} × ${fmt(p.V)} = ${sf(Q, 3)} C.`);
    const energy = calc("b", "(b)", "Calculate the energy stored.", { label: "Energy:", answer: qty(W, ["J"], { sf: 2 }), errors: errors(W, ["J"], [[C * p.V ** 2, "W = ½CV²: include the ½."], [0.5 * C * p.V, "Square the p.d."]]) }, 2, ["M1 W = ½CV²", `A1 ${pr(W, 2)} J`], `W = ½ × ${sf(C, 3)} × ${fmt(p.V)}² = ${fmt(sig(W, 3))} J.`);
    if (difficulty === "easy") return { stem, parts: lettered([charge, pickOne("b", "(b)", "What is the unit of capacitance, the farad, equal to?", "One coulomb per volt", [["One volt per coulomb", "C = Q/V, so 1 F = 1 C V⁻¹."], ["One joule per coulomb", "That is the volt."]], "C = Q/V: 1 F = 1 C V⁻¹.")]) };
    if (difficulty === "medium") return { stem, parts: lettered([charge, energy]) };
    const V2 = (p.V * p.f) / 100;
    const W2 = 0.5 * C * V2 ** 2;
    return {
      stem,
      parts: lettered([
        energy,
        calc("b", "(b)", `The capacitor partly discharges until its p.d. is ${fmt(sig(V2, 3))} V. Calculate the energy released.`, { label: "Energy released:", answer: qty(W - W2, ["J"], { sf: 2 }), errors: errors(W - W2, ["J"], [[0.5 * C * (p.V - V2) ** 2, "Work out each energy and subtract: ½C(V₁² − V₂²), not ½C(V₁ − V₂)²."], [W2, "That is the energy left; subtract it from the starting energy."]]) }, 3, ["M1 energy at each p.d.", "M1 subtract", `A1 ${pr(W - W2, 2)} J`], `Left: ½ × ${sf(C, 3)} × ${fmt(sig(V2, 3))}² = ${fmt(sig(W2, 3))} J. Released: ${fmt(sig(W, 3))} − ${fmt(sig(W2, 3))} = ${fmt(sig(W - W2, 3))} J.`),
        pickOne("c", "(c)", "What fraction of the energy is released when the p.d. halves?", "Three quarters", [["One half", "W ∝ V²: at half the p.d. a quarter of the energy is left, so three quarters is released."], ["One quarter", "One quarter is left; three quarters is released."]], "W ∝ V²: half the p.d. leaves ¼ of the energy, so ¾ is released.")
      ])
    };
  }
};

// ---------------------------------------------------------------------------
// CA2 · Charging and discharging
// ---------------------------------------------------------------------------

type CA2 = { C: number; R: number; V: number; t: number; frac: number };

export const ca2: Pattern<CA2> = {
  pick(rng) {
    return { C: [100, 220, 470, 1000, 2200][rng.int(0, 4)], R: [10, 22, 47, 68, 100][rng.int(0, 4)], V: rng.int(3, 12), t: rng.int(2, 30), frac: [10, 20, 25, 50][rng.int(0, 3)] };
  },
  build(p, difficulty): QuestionContent {
    const C = p.C * 1e-6;
    const R = p.R * 1000;
    const RC = R * C;
    const stem = `${An(p.C)} ${p.C} μF capacitor is charged to ${p.V} V and then discharged through ${an(p.R)} ${p.R} kΩ resistor.`;
    const tc = calc("a", "(a)", "Calculate the time constant.", { label: "Time constant:", answer: qty(RC, ["s"], { sf: 2 }), errors: errors(RC, ["s"], [[p.R * p.C, "Change kΩ and μF to Ω and F."]]) }, 1, [`B1 ${pr(RC, 2)} s`], `RC = ${fmt(R)} × ${sf(C, 3)} = ${fmt(sig(RC, 3))} s.`);
    if (difficulty === "easy") return { stem, parts: lettered([tc, pickOne("b", "(b)", "What fraction of the starting charge is left after one time constant?", "About 37% (1/e)", [["Half", "That takes ln 2 × RC, about 0.69 RC."], ["None", "The charge falls exponentially: it never quite reaches zero."]], "After t = RC, Q = Q₀e⁻¹ ≈ 0.37 Q₀.")]) };
    const t = sig((p.t / 10) * RC, 2);
    const V = p.V * Math.exp(-t / RC);
    const after = calc("b", "(b)", `Calculate the p.d. across the capacitor ${fmt(t)} s after the discharge starts.`, { label: "p.d.:", answer: qty(V, ["V"], { sf: 2 }), errors: errors(V, ["V"], [[p.V * (1 - Math.exp(-t / RC)), "For a discharge V = \\(V_0 e^{-t/RC}\\)."], [p.V * Math.pow(10, -t / RC), "Use e, not 10, as the base."]]) }, 2, ["M1 V = \\(V_0 e^{-t/RC}\\)", `A1 ${pr(V, 2)} V`], `V = ${p.V} × \\(e^{-${fmt(t)}/${fmt(sig(RC, 3))}}\\) = ${fmt(sig(V, 3))} V.`);
    if (difficulty === "medium") return { stem, parts: lettered([tc, after]) };
    const T = -RC * Math.log(p.frac / 100);
    return {
      stem,
      parts: lettered([
        tc,
        calc("b", "(b)", `Calculate the time for the p.d. to fall to ${p.frac}% of its starting value.`, { label: "Time:", answer: qty(T, ["s"], { sf: 2 }), errors: errors(T, ["s"], [[-RC * Math.log10(p.frac / 100), "Use natural logs (ln)."], [RC * (1 - p.frac / 100), "Use t = −RC ln(V/V₀)."]]) }, 3, ["M1 V/V₀ = \\(e^{-t/RC}\\)", "M1 t = −RC ln(V/V₀)", `A1 ${pr(T, 2)} s`], `${p.frac / 100} = \\(e^{-t/RC}\\), so t = −${fmt(sig(RC, 3))} × ln ${p.frac / 100} = ${fmt(sig(T, 3))} s.`),
        pickOne("c", "(c)", "A graph of ln V against t is plotted for the discharge. What is its gradient?", "−1/RC", [["−RC", "ln V = ln V₀ − t/RC: the gradient is −1/RC."], ["V₀", "ln V₀ is the intercept."]], "ln V = ln V₀ − t/RC, a straight line of gradient −1/RC.")
      ])
    };
  }
};
