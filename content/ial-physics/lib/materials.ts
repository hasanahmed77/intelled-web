// Materials: Hooke's law, stress, strain, Young modulus, elastic strain energy (pattern catalogue: content/ial-physics/analysis/patterns/materials.md). Unit 1, spec 1G.
// Graph points are asked as named points described in words (graph drawing: M-9).
import type { QuestionContent } from "@/features/content/template";
import { G_ACC, calc, errors, explain, fmt, lettered, pickOne, pr, qty, sf, sig, type Pattern, type Point } from "./common";

const NM = ["N m⁻¹", "N/m"];
const PA = ["Pa", "N m⁻²"];
const J = ["J"];

// ---------------------------------------------------------------------------
// MA1 · Hooke's law and stiffness
// ---------------------------------------------------------------------------

type MA1 = { m: number; x: number; L0: number; k: number; series: number };

export const ma1: Pattern<MA1> = {
  pick(rng) {
    return { m: rng.int(10, 60) * 10, x: rng.int(15, 90) / 10, L0: rng.int(80, 200) / 10, k: rng.int(20, 90) * 5, series: rng.int(0, 1) };
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const F = (p.m / 1000) * G_ACC;
      const k = F / (p.x / 100);
      return {
        stem: `A mass of ${p.m} g hangs from a spring, which extends by ${fmt(p.x)} cm. The spring obeys Hooke's law. g = ${G_ACC} m s⁻².`,
        parts: [
          calc("a", "(a)", "Calculate the stiffness of the spring.", { label: "Stiffness:", answer: qty(k, NM, { sf: 2 }), errors: errors(k, NM, [[(p.m / 1000) / (p.x / 100), "The force is the weight, mg, not the mass."], [p.m / p.x, "Change the mass to kg and the extension to m, and use the weight."]]) }, 3, ["M1 F = mg", "M1 k = ΔF ÷ Δx with Δx in m", `A1 ${pr(k, 2)} N m⁻¹`], `F = ${fmt(p.m / 1000)} × ${G_ACC} = ${fmt(sig(F, 3))} N. k = ${fmt(sig(F, 3))} ÷ ${fmt(p.x / 100)} = ${fmt(sig(k, 3))} N m⁻¹.`),
          pickOne("b", "(b)", "Hooke's law states that the extension of a spring is", "proportional to the force applied, up to the limit of proportionality.", [["proportional to the force applied, whatever the force.", "Beyond the limit of proportionality the extension is no longer proportional to the force."], ["inversely proportional to the force applied.", "A larger force gives a larger extension."]], "Up to the limit of proportionality, ΔF = kΔx: the extension is proportional to the force.")
        ]
      };
    }
    if (difficulty === "medium") {
      const W = (p.m / 100) * 1; // N
      const Lnew = p.L0 + (W / p.k) * 100;
      return {
        stem: `A spring of stiffness ${p.k} N m⁻¹ has an unstretched length of ${fmt(p.L0)} cm. A load of weight ${fmt(W)} N is hung from it. The spring obeys Hooke's law.`,
        parts: [
          calc("a", "(a)", "Calculate the stretched length of the spring in cm.", { label: "Length:", answer: qty(Lnew, ["cm"], { sf: 3 }), errors: errors(Lnew, ["cm"], [[(W / p.k) * 100, "That is the extension: add the unstretched length."], [p.L0 + W / p.k, "Δx = F/k is in metres: change it to cm before adding."]]) }, 3, ["M1 Δx = ΔF ÷ k", "M1 length = original length + extension (same units)", `A1 ${pr(Lnew, 3)} cm`], `Δx = ${fmt(W)} ÷ ${p.k} = ${fmt(sig(W / p.k, 3))} m = ${fmt(sig((W / p.k) * 100, 3))} cm. Length = ${fmt(p.L0)} + ${fmt(sig((W / p.k) * 100, 3))} = ${fmt(sig(Lnew, 3))} cm.`),
          calc("b", "(b)", `The load is replaced by an unknown weight, and the spring's length becomes ${fmt(sig(p.L0 + (W / p.k) * 100 * 1.5, 3))} cm. Calculate the unknown weight.`, { label: "Weight:", answer: qty(p.k * (sig(p.L0 + (W / p.k) * 150, 3) - p.L0) / 100, ["N"], { sf: 2 }), errors: errors(p.k * (sig(p.L0 + (W / p.k) * 150, 3) - p.L0) / 100, ["N"], [[(p.k * sig(p.L0 + (W / p.k) * 150, 3)) / 100, "Use the extension (new length − original length), not the stretched length."]]) }, 2, ["M1 extension = new length − original length", `A1 ${pr((p.k * (sig(p.L0 + (W / p.k) * 150, 3) - p.L0)) / 100, 2)} N`], `Extension = ${fmt(sig(p.L0 + (W / p.k) * 150, 3))} − ${fmt(p.L0)} = ${fmt(sig(sig(p.L0 + (W / p.k) * 150, 3) - p.L0, 3))} cm. F = ${p.k} × ${fmt(sig((sig(p.L0 + (W / p.k) * 150, 3) - p.L0) / 100, 3))} = ${fmt(sig((p.k * (sig(p.L0 + (W / p.k) * 150, 3) - p.L0)) / 100, 3))} N.`)
        ]
      };
    }
    // hard: two identical springs share a load
    const F = (p.m / 100) * 1.5;
    const series = p.series === 1;
    const x = series ? (2 * F) / p.k : F / (2 * p.k);
    return {
      stem: `Two identical springs, each of stiffness ${p.k} N m⁻¹, are joined ${series ? "end to end (in series)" : "side by side (in parallel), sharing the load equally"}. A load of weight ${fmt(F)} N hangs from the arrangement.`,
      parts: [
        calc("a", "(a)", "Calculate the total extension of the arrangement in cm.", { label: "Extension:", answer: qty(x * 100, ["cm"], { sf: 2 }), errors: errors(x * 100, ["cm"], [[(F / p.k) * 100, series ? "In series each spring carries the whole load and stretches, so the extensions add." : "In parallel each spring carries half the load."], [series ? (F / (2 * p.k)) * 100 : ((2 * F) / p.k) * 100, series ? "In series each spring carries the full load, not half of it." : "In parallel the springs share the load, so the extension is smaller than for one spring."]]) }, 3, [series ? "M1 each spring has tension equal to the load" : "M1 each spring carries half the load", series ? "M1 total extension = sum of the extensions" : "M1 extension of each spring = (F/2) ÷ k", `A1 ${pr(x * 100, 2)} cm`], series ? `Each spring carries ${fmt(F)} N and stretches ${fmt(F)} ÷ ${p.k} = ${fmt(sig(F / p.k, 3))} m. Total = ${fmt(sig(x, 3))} m = ${fmt(sig(x * 100, 3))} cm.` : `Each spring carries ${fmt(F / 2)} N and stretches ${fmt(F / 2)} ÷ ${p.k} = ${fmt(sig(x, 3))} m = ${fmt(sig(x * 100, 3))} cm.`),
        calc("b", "(b)", "Calculate the stiffness of the arrangement as a whole.", { label: "Stiffness:", answer: qty(F / x, NM, { sf: 2 }), errors: errors(F / x, NM, [[p.k, "The arrangement stretches differently from one spring: k = F ÷ total extension."], [series ? 2 * p.k : p.k / 2, series ? "Springs in series are less stiff than one spring." : "Springs in parallel are stiffer than one spring."]]) }, 2, ["M1 k = F ÷ total extension", `A1 ${pr(F / x, 2)} N m⁻¹`], `k = ${fmt(F)} ÷ ${fmt(sig(x, 3))} = ${fmt(sig(F / x, 3))} N m⁻¹ (${series ? "half" : "twice"} the stiffness of one spring).`)
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// MA2 · Stress, strain and the Young modulus
// ---------------------------------------------------------------------------

const WIRES = [
  { name: "copper", E: 1.2e11 },
  { name: "steel", E: 2.0e11 },
  { name: "brass", E: 1.0e11 },
  { name: "aluminium", E: 7.0e10 }
];

type MA2 = { w: number; F: number; d: number; L: number; k: number };

export const ma2: Pattern<MA2> = {
  pick(rng) {
    return { w: rng.int(0, WIRES.length - 1), F: rng.int(10, 80) * 5, d: rng.int(50, 160) / 100, L: rng.int(15, 35) / 10, k: rng.int(0, 1) };
  },
  // a realistic stress for a metal wire within its limit of proportionality (40-300 MPa)
  accept: (p) => {
    const stress = p.F / (Math.PI * (p.d / 2000) ** 2);
    return stress > 4e7 && stress < 3e8;
  },
  build(p, difficulty): QuestionContent {
    const A = Math.PI * (p.d / 2000) ** 2;
    const stress = p.F / A;
    const wire = WIRES[p.w];
    const s = calc("a", "(a)", "Calculate the tensile stress in the wire.", { label: "Stress:", answer: qty(stress, PA, { sf: 2 }), errors: errors(stress, PA, [[p.F / (Math.PI * (p.d / 1000) ** 2), "Use the radius (half the diameter) to find the cross-sectional area."], [p.F / (Math.PI * (p.d / 2) ** 2), "Change the diameter from mm to m before finding the area."]]) }, 3, ["M1 A = πd²/4 with d in m", "M1 σ = F/A", `A1 ${sf(stress, 2)} Pa`], `A = π × (${fmt(p.d / 1000)} ÷ 2)² = ${fmt(sig(A, 3))} m². σ = ${p.F} ÷ ${fmt(sig(A, 3))} = ${fmt(sig(stress, 3))} Pa.`);
    if (difficulty === "easy") {
      return {
        stem: `${/^[aeiou]/.test(wire.name) ? "An" : "A"} ${wire.name} wire of diameter ${fmt(p.d)} mm supports a load of ${p.F} N.`,
        parts: [s, pickOne("b", "(b)", "Which property of a material does the Young modulus measure?", "Its stiffness", [["Its strength", "Strength is the stress needed to break it (the ultimate tensile stress)."], ["Its toughness", "Toughness is about the energy it can absorb before breaking."], ["Its ductility", "Ductility is how far it can be drawn out plastically."]], "The Young modulus = stress ÷ strain: a large value means a stiff material.")]
      };
    }
    const dL = (stress / wire.E) * p.L;
    const dLmm = sig(dL * 1000, 2);
    const E = stress / (dLmm / 1000 / p.L);
    if (difficulty === "medium") {
      return {
        stem: `A wire of length ${fmt(p.L)} m and diameter ${fmt(p.d)} mm supports a load of ${p.F} N. Its extension is ${fmt(dLmm)} mm.`,
        parts: [
          s,
          calc("b", "(b)", "Calculate the Young modulus of the material of the wire.", { label: "Young modulus:", answer: qty(E, PA, { sf: 2 }), errors: errors(E, PA, [[stress / (dLmm / p.L), "Change the extension to m before finding the strain."], [stress * (dLmm / 1000 / p.L), "E = stress ÷ strain."]]) }, 3, ["M1 strain = Δx/x", "M1 E = stress ÷ strain", `A1 ${sf(E, 2)} Pa`], `Strain = ${fmt(dLmm / 1000)} ÷ ${fmt(p.L)} = ${fmt(sig(dLmm / 1000 / p.L, 3))}. E = ${fmt(sig(stress, 3))} ÷ ${fmt(sig(dLmm / 1000 / p.L, 3))} = ${fmt(sig(E, 3))} Pa.`)
        ]
      };
    }
    // hard: identify the metal, then a new length
    const others = WIRES.filter((x) => x.name !== wire.name);
    return {
      stem: `A wire of length ${fmt(p.L)} m and diameter ${fmt(p.d)} mm extends by ${fmt(dLmm)} mm when it supports a load of ${p.F} N. The Young moduli of some metals are: ${WIRES.map((x) => `${x.name} ${sf(x.E, 2)} Pa`).join("; ")}.`,
      parts: lettered([
        s,
        pickOne("b", "(b)", "Which metal is the wire most likely made of?", cap1(wire.name), others.map((x) => [cap1(x.name), `Work out E = stress ÷ strain = ${sf(E, 2)} Pa and compare.`] as [string, string]), `E = ${fmt(sig(stress, 3))} ÷ (${fmt(dLmm / 1000)} ÷ ${fmt(p.L)}) = ${sf(E, 2)} Pa, closest to ${wire.name}.`),
        calc("c", "(c)", `The load is doubled and the wire still obeys Hooke's law. Calculate the new length of the wire.`, { label: "Length:", answer: qty(p.L + (2 * dLmm) / 1000, ["m"], { sf: 4 }), errors: errors(p.L + (2 * dLmm) / 1000, ["m"], [[p.L + dLmm / 1000, "Double the load doubles the extension."]]) }, 2, ["M1 extension doubles", `A1 ${pr(p.L + (2 * dLmm) / 1000, 4)} m`], `The extension is proportional to the load: ${fmt(2 * dLmm)} mm. New length = ${fmt(p.L)} + ${fmt((2 * dLmm) / 1000)} = ${fmt(sig(p.L + (2 * dLmm) / 1000, 5))} m.`)
      ])
    };
  }
};

const cap1 = (s: string) => s[0].toUpperCase() + s.slice(1);

// ---------------------------------------------------------------------------
// MA3 · Elastic strain energy
// ---------------------------------------------------------------------------

type MA3 = { F: number; x: number; k: number; w: number; L: number; d: number };

export const ma3: Pattern<MA3> = {
  pick(rng) {
    return { F: rng.int(10, 90), x: rng.int(20, 120) / 10, k: rng.int(20, 120) * 10, w: rng.int(0, WIRES.length - 1), L: rng.int(10, 30) / 10, d: rng.int(50, 120) / 100 };
  },
  // hard: a realistic stress (40-300 MPa) for the wire
  accept: (p) => {
    const stress = (p.F * 4) / (Math.PI * (p.d / 2000) ** 2);
    return stress > 4e7 && stress < 3e8;
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const E = 0.5 * p.F * (p.x / 100);
      return {
        stem: `A spring obeys Hooke's law. A force of ${p.F} N stretches it by ${fmt(p.x)} cm.`,
        parts: [
          calc("a", "(a)", "Calculate the elastic strain energy stored.", { label: "Energy:", answer: qty(E, J, { sf: 2 }), errors: errors(E, J, [[p.F * (p.x / 100), "The force rises from zero, so the energy is ½FΔx (the area of the triangle)."], [0.5 * p.F * p.x, "Change the extension to m."]]) }, 2, ["M1 ΔEel = ½FΔx", `A1 ${pr(E, 2)} J`], `E = ½ × ${p.F} × ${fmt(p.x / 100)} = ${fmt(sig(E, 3))} J.`),
          pickOne("b", "(b)", "On a force–extension graph, what does the area under the line represent?", "The work done in stretching (the elastic strain energy stored, while the deformation is elastic).", [["The stiffness of the spring.", "The stiffness is the gradient of a force–extension graph."], ["The Young modulus.", "The Young modulus is the gradient of a stress–strain graph."]], "Area under a force–extension graph = work done = energy stored (if elastic).")
        ]
      };
    }
    if (difficulty === "medium") {
      const x = p.F / p.k;
      const E = (p.F ** 2) / (2 * p.k);
      return {
        stem: `A spring of stiffness ${p.k} N m⁻¹ obeys Hooke's law. It is stretched by a force of ${p.F} N.`,
        parts: [
          calc("a", "(a)", "Calculate the elastic strain energy stored.", { label: "Energy:", answer: qty(E, J, { sf: 2 }), errors: errors(E, J, [[p.F ** 2 / p.k, "E = ½FΔx = F²/2k: don't forget the ½."], [p.F * x, "Use ½FΔx: the force rises from zero."]]) }, 3, ["M1 Δx = F/k", "M1 E = ½FΔx", `A1 ${pr(E, 2)} J`], `Δx = ${p.F} ÷ ${p.k} = ${fmt(sig(x, 3))} m. E = ½ × ${p.F} × ${fmt(sig(x, 3))} = ${fmt(sig(E, 3))} J.`),
          pickOne("b", "(b)", "The force is doubled and the spring still obeys Hooke's law. What happens to the energy stored?", "It becomes four times as large.", [["It doubles.", "The extension doubles too, so ½FΔx goes up by 2 × 2."], ["It stays the same.", "Both F and Δx increase."]], "E = F²/2k, so doubling F multiplies E by 4.")
        ]
      };
    }
    const wire = WIRES[p.w];
    const A = Math.PI * (p.d / 2000) ** 2;
    const F = p.F * 4;
    const dL = (F * p.L) / (A * wire.E);
    const E = 0.5 * F * dL;
    return {
      stem: `${/^[aeiou]/.test(wire.name) ? "An" : "A"} ${wire.name} wire of length ${fmt(p.L)} m and diameter ${fmt(p.d)} mm is stretched by a force of ${F} N, within its limit of proportionality. The Young modulus of ${wire.name} is ${sf(wire.E, 2)} Pa.`,
      parts: [
        calc("a", "(a)", "Calculate the extension of the wire in mm.", { label: "Extension:", answer: qty(dL * 1000, ["mm"], { sf: 2 }), errors: errors(dL * 1000, ["mm"], [[((F * p.L) / (Math.PI * (p.d / 1000) ** 2 * wire.E)) * 1000, "Use the radius (half the diameter) for the area."]]) }, 3, ["M1 A = πd²/4", "M1 Δx = Fx ÷ AE", `A1 ${pr(dL * 1000, 2)} mm`], `A = ${fmt(sig(A, 3))} m². Δx = ${F} × ${fmt(p.L)} ÷ (${fmt(sig(A, 3))} × ${sf(wire.E, 2)}) = ${fmt(sig(dL, 3))} m = ${fmt(sig(dL * 1000, 3))} mm.`),
        calc("b", "(b)", "Calculate the elastic strain energy stored in the wire.", { label: "Energy:", answer: qty(E, J, { sf: 2 }), errors: errors(E, J, [[F * dL, "E = ½FΔx."]]) }, 2, ["M1 E = ½FΔx with Δx in m", `A1 ${pr(E, 2)} J`], `E = ½ × ${F} × ${fmt(sig(dL, 3))} = ${fmt(sig(E, 3))} J.`)
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// MA4 · Stress–strain and force–extension graphs
// ---------------------------------------------------------------------------

// a swap anywhere in the answer (elastic said to be permanent, or plastic said to return) fails both points
const SWAPPED = "elastic deformation is permanent|elastic deformation is when it stays|elastic deformation stays|elastic is permanent|elastic is when it stays|elastic deformation does not return|elastic deformation doesn't return|elastic, it stays|elastic it stays|plastic deformation is when it goes back|plastic deformation is when it returns|plastic deformation goes back|plastic deformation returns|plastic deformation is temporary|plastic is when it goes back|plastic is when it returns|plastic, it returns|plastic it returns|plastic it goes back";

export const ELASTIC_PLASTIC: Point[] = [
  { id: "elastic", text: "Elastic deformation: the material returns to its original length (shape) when the force is removed", accept: [["elastic", "original|returns|goes back|back to|recovers|springs back|no permanent"]], reject: [[SWAPPED]] },
  { id: "plastic", text: "Plastic deformation: the extension is permanent, so the material stays deformed when the force is removed", accept: [["plastic", "permanent*|doesn't return|does not return|not return|stays|remains|won't return|will not return|can't return|cannot return|deformed"]], reject: [[SWAPPED]] }
];

const POINTS = [
  { name: "the limit of proportionality", say: "the point beyond which stress is no longer proportional to strain" },
  { name: "the elastic limit", say: "the point beyond which the material no longer returns to its original length when the force is removed" },
  { name: "the yield point", say: "the point where the material starts to extend a lot for little or no increase in stress" },
  { name: "the ultimate tensile stress", say: "the maximum stress the material can withstand" },
  { name: "the breaking stress", say: "the stress at which the material breaks" }
];

type MA4 = { a: number; b: number };

export const ma4: Pattern<MA4> = {
  pick(rng) {
    const [a, b] = rng.shuffle([0, 1, 2, 3, 4]);
    return { a, b };
  },
  build(p, difficulty): QuestionContent {
    const A = POINTS[p.a];
    const B = POINTS[p.b];
    const nameIt = (id: string, label: string, X: typeof A) =>
      pickOne(id, label, `On a stress–strain graph for a metal wire, which term describes ${X.say}?`, cap1(X.name), POINTS.filter((x) => x !== X).slice(0, 3).map((x) => [cap1(x.name), `That is ${x.say}.`] as [string, string]), `${cap1(X.name)} is ${X.say}.`);
    const gradient = pickOne("c", "(c)", "What does the gradient of the straight part of a stress–strain graph give?", "The Young modulus", [["The stiffness of the wire", "Stiffness (k) is the gradient of a force–extension graph; a stress–strain graph gives the Young modulus."], ["The elastic strain energy per unit volume", "That is the area under a stress–strain graph."], ["The ultimate tensile stress", "That is the highest point of the graph."]], "Young modulus = stress ÷ strain = the gradient of the straight (proportional) part.");
    if (difficulty === "easy") return { stem: "Metal wires are tested by stretching them until they break.", parts: lettered([nameIt("a", "(a)", A), gradient]) };
    if (difficulty === "medium") return { stem: "Metal wires are tested by stretching them until they break.", parts: lettered([nameIt("a", "(a)", A), nameIt("b", "(b)", B), gradient]) };
    return {
      stem: "Metal wires are tested by stretching them until they break.",
      parts: lettered([nameIt("a", "(a)", A), explain("b", "(b)", "Explain the difference between elastic deformation and plastic deformation.", ELASTIC_PLASTIC, 2, "In elastic deformation the material returns to its original length when the force is removed. In plastic deformation it does not: some of the extension is permanent."), gradient])
    };
  }
};
