// Fluids: density, upthrust, Stokes' law and viscosity (pattern catalogue: content/ial-physics/analysis/patterns/fluids.md). Unit 1, spec 1F.
import type { QuestionContent } from "@/features/content/template";
import { G_ACC, an, calc, errors, explain, fmt, pickOne, plain, pr, qty, sig, tied, type Pattern, type Point } from "./common";

const MS = ["m s⁻¹", "m/s"];
const DENSITY = ["kg m⁻³", "kg/m^3"];
const VISC = ["Pa s", "N s m⁻²", "kg m⁻¹ s⁻¹"];
const vSphere = (r: number) => (4 / 3) * Math.PI * r ** 3;

// ---------------------------------------------------------------------------
// FL1 · Density and upthrust
// ---------------------------------------------------------------------------

const SEA = 1030;
const WRECKS = ["an old anchor", "a cannon", "a ship's engine block"];

type FL1 = { m: number; d: number; h: number; r: number; rho: number; M: number; Vo: number; Vb: number; w: number };

export const fl1: Pattern<FL1> = {
  pick(rng) {
    return { m: rng.int(150, 900), d: rng.int(20, 60) / 10, h: rng.int(30, 120) / 10, r: rng.int(5, 30) / 100, rho: rng.int(0, 1), M: rng.int(8, 40) * 100, Vo: rng.int(10, 40) / 100, Vb: rng.int(5, 20) / 10, w: rng.int(0, WRECKS.length - 1) };
  },
  // medium: the sphere clearly rises or sinks; hard: the object needs at least two bags
  accept: (p) => Math.abs(0.5 + p.m / 900 - 1) > 0.06 && p.M - SEA * p.Vo > SEA * p.Vb * 1.2,
  build(p, difficulty): QuestionContent {
    const rho = p.rho === 0 ? 1000 : SEA;
    const fluid = p.rho === 0 ? "fresh water" : "sea water";
    if (difficulty === "easy") {
      const V = Math.PI * (p.d / 200) ** 2 * (p.h / 100);
      const dens = p.m / 1000 / V;
      return {
        stem: `A solid metal cylinder has a mass of ${p.m} g, a diameter of ${fmt(p.d)} cm and a length of ${fmt(p.h)} cm.`,
        parts: [
          calc("a", "(a)", "Calculate the density of the metal in kg m⁻³.", { label: "Density:", answer: qty(dens, DENSITY, { sf: 2 }), errors: errors(dens, DENSITY, [[p.m / 1000 / (Math.PI * (p.d / 100) ** 2 * (p.h / 100)), "Use the radius (half the diameter) in V = πr²h."]]) }, 3, ["M1 V = πr²h with r = d/2", "M1 ρ = m/V in consistent units", `A1 ${pr(dens, 2)} kg m⁻³`], `V = π × ${fmt(p.d / 200)}² × ${fmt(p.h / 100)} = ${fmt(sig(V, 3))} m³. ρ = ${fmt(p.m / 1000)} ÷ ${fmt(sig(V, 3))} = ${fmt(sig(dens, 3))} kg m⁻³.`),
          pickOne("b", "(b)", "The cylinder is fully submerged in water. What is the upthrust on it equal to?", "The weight of the water it displaces.", [["The weight of the cylinder.", "That is true only for a floating object. Upthrust equals the weight of fluid displaced."], ["The mass of the water it displaces.", "Upthrust is a force: it equals the weight (not the mass) of the fluid displaced."]], "Archimedes' principle: the upthrust equals the weight of the fluid displaced.")
        ]
      };
    }
    if (difficulty === "medium") {
      const V = vSphere(p.r);
      const U = rho * V * G_ACC;
      const W = U * (0.5 + p.m / 900);
      return {
        stem: `A sealed hollow sphere of radius ${fmt(p.r * 100)} cm and weight ${pr(W, 3)} N is held completely under ${fluid} (density ${rho} kg m⁻³). g = ${G_ACC} m s⁻².`,
        parts: [
          calc("a", "(a)", "Calculate the upthrust on the sphere.", { label: "Upthrust:", answer: qty(U, ["N"], { sf: 2 }), errors: errors(U, ["N"], [[rho * V, "Upthrust is the weight of fluid displaced: multiply the mass by g."], [rho * (4 / 3) * Math.PI * (2 * p.r) ** 3 * G_ACC, "Use the radius, not the diameter, in V = 4/3 πr³."]]) }, 3, ["M1 V = 4/3 πr³", "M1 mass of fluid displaced = ρV", `A1 ${pr(U, 2)} N`], `V = 4/3 π × ${fmt(p.r)}³ = ${fmt(sig(V, 3))} m³. Upthrust = ${rho} × ${fmt(sig(V, 3))} × ${G_ACC} = ${fmt(sig(U, 3))} N.`),
          pickOne("b", "(b)", "The sphere is released. What happens?", U > W ? "It rises, because the upthrust is greater than its weight." : "It sinks, because its weight is greater than the upthrust.", [[U > W ? "It sinks, because its weight is greater than the upthrust." : "It rises, because the upthrust is greater than its weight.", "Compare the upthrust with the weight."], ["It stays where it is, because it is fully submerged.", "It stays put only if the upthrust equals the weight."]], `Upthrust ${fmt(sig(U, 3))} N, weight ${pr(W, 3)} N: the resultant force is ${U > W ? "upwards" : "downwards"}.`)
        ]
      };
    }
    // hard: lifting bags
    const wreck = WRECKS[p.w];
    const need = p.M * G_ACC - SEA * p.Vo * G_ACC;
    const perBag = SEA * p.Vb * G_ACC;
    const n = Math.ceil(need / perBag);
    return {
      stem: `Divers want to raise ${wreck} of mass ${fmt(p.M)} kg and volume ${fmt(p.Vo)} m³ from the sea bed using lifting bags. Each bag, when filled with air, has a volume of ${fmt(p.Vb)} m³. The mass of each bag and its air is negligible. Density of sea water = ${SEA} kg m⁻³; g = ${G_ACC} m s⁻².`,
      parts: [
        calc("a", "(a)", `Calculate the resultant force on the ${wreck.replace(/^an? /, "")} with no bags attached.`, { label: "Force:", answer: qty(need, ["N"], { sf: 2 }), errors: errors(need, ["N"], [[p.M * G_ACC, "The water gives an upthrust on the object too: subtract it from the weight."]]) }, 3, ["M1 weight = mg", "M1 upthrust = ρVg", `A1 ${pr(need, 2)} N (downwards)`], `Weight = ${fmt(p.M)} × ${G_ACC} = ${fmt(sig(p.M * G_ACC, 4))} N. Upthrust = ${SEA} × ${fmt(p.Vo)} × ${G_ACC} = ${fmt(sig(SEA * p.Vo * G_ACC, 4))} N. Resultant = ${fmt(sig(need, 3))} N downwards.`),
        calc("b", "(b)", "Calculate the smallest number of bags needed to lift it off the sea bed.", { label: "Number of bags:", answer: plain(n), errors: [{ match: plain(Math.ceil((p.M * G_ACC) / perBag)), feedback: "Remember the upthrust on the object itself." }, ...(Math.floor(need / perBag) !== n && Math.floor(need / perBag) !== Math.ceil((p.M * G_ACC) / perBag) ? [{ match: plain(Math.floor(need / perBag)), feedback: "Round up: with fewer bags the upthrust is not enough." }] : [])].filter((e) => e.match.value !== n) }, 2, ["M1 upthrust from one bag = ρVg", `A1 ${n} (rounded up)`], `One bag gives ${SEA} × ${fmt(p.Vb)} × ${G_ACC} = ${fmt(sig(perBag, 4))} N. ${fmt(sig(need, 4))} ÷ ${fmt(sig(perBag, 4))} = ${fmt(sig(need / perBag, 3))}, so ${n} bags are needed.`)
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// FL2 · Stokes' law and terminal velocity
// ---------------------------------------------------------------------------

const DRAG_NOUNS = ["drag", "drag force", "viscous drag", "viscous force", "resistance", "resistive force", "frictional force", "friction"];
const WEIGHT_GROWS = "weight increases|weight becomes greater|weight gets greater|weight gets bigger|weight becomes bigger|weight grows|weight is increasing|greater and greater|bigger and bigger";

export const TERMINAL: Point[] = [
  { id: "accelerates", text: "At first the weight is greater than the upthrust plus the drag, so the ball accelerates downwards", accept: [["weight", "greater than|bigger than|larger than|more than|exceeds", "drag|upthrust|resistance|upward|resistive|other forces"], ["resultant force|net force|unbalanced force", "down*"], ["at first|initially|to begin with|at the start", "accelerat*|speeds up"]], reject: [[`drag is greater than the weight|drag is bigger than the weight|upthrust is greater than the weight|weight is less|weight is smaller|${WEIGHT_GROWS}|${tied(DRAG_NOUNS, "down")}`]] },
  { id: "drag", text: "As the speed increases, the viscous drag increases", accept: [[tied(DRAG_NOUNS, "up")]], reject: [[`${tied(DRAG_NOUNS, "down")}|drag stays|drag is constant|constant drag|${WEIGHT_GROWS}`]] },
  { id: "balance", text: "until the weight equals the upthrust plus the drag, the resultant force is zero and the speed is constant (terminal velocity)", accept: [["equal*|balance*|same as|= ", "weight|forces|upthrust|drag"], ["resultant|net|unbalanced", "zero|0|no"], ["no resultant|no net|zero resultant|zero net"]], reject: [["drag equals the weight and the upthrust|weight equals the drag and the upthrust is"]] }
];

const OILS = [
  { name: "glycerol", rho: 1260, eta: [0.8, 1.4] },
  { name: "a light oil", rho: 880, eta: [0.08, 0.3] },
  { name: "golden syrup", rho: 1400, eta: [20, 80] }
];

type FL2 = { o: number; eta: number; r: number; v: number; rhoS: number };

export const fl2: Pattern<FL2> = {
  pick(rng, difficulty) {
    const o = difficulty === "easy" ? rng.int(0, 2) : rng.int(0, 1);
    const e = OILS[o].eta;
    return { o, eta: sig(e[0] + (e[1] - e[0]) * rng.next(), 2), r: rng.int(10, 40) / 10, v: rng.int(5, 60) / 1000, rhoS: rng.int(0, 1) === 0 ? 7800 : 2700 };
  },
  accept: (p) => p.eta > 0,
  build(p, difficulty): QuestionContent {
    const o = OILS[p.o];
    const r = p.r / 1000;
    if (difficulty === "easy") {
      const F = 6 * Math.PI * p.eta * r * p.v;
      return {
        stem: `A small sphere of radius ${fmt(p.r)} mm moves at ${fmt(p.v * 100)} cm s⁻¹ through ${o.name}, which has a viscosity of ${fmt(p.eta)} Pa s.`,
        parts: [
          calc("a", "(a)", "Calculate the viscous drag on the sphere.", { label: "Drag:", answer: qty(F, ["N"], { sf: 2 }), errors: errors(F, ["N"], [[6 * Math.PI * p.eta * 2 * r * p.v, "Use the radius, not the diameter, in F = 6πηrv."]]) }, 2, ["M1 F = 6πηrv with r and v in m and m s⁻¹", `A1 ${pr(F, 2)} N`], `F = 6π × ${fmt(p.eta)} × ${fmt(r)} × ${fmt(p.v)} = ${fmt(sig(F, 3))} N.`),
          pickOne("b", "(b)", "Stokes' law applies only when the fluid flow around the sphere is", "laminar.", [["turbulent.", "Stokes' law needs laminar (streamlined) flow: small spheres at low speeds."], ["fast.", "Stokes' law applies at low speeds, where the flow is laminar."]], "F = 6πηrv applies to small spheres moving slowly, with laminar flow around them.")
        ]
      };
    }
    // terminal velocity: W = U + 6πηrv
    const V = vSphere(r);
    const W = p.rhoS * V * G_ACC;
    const U = o.rho * V * G_ACC;
    const vt = (W - U) / (6 * Math.PI * p.eta * r);
    const metal = p.rhoS === 7800 ? "steel" : "aluminium";
    const tv = calc("a", "(a)", "Calculate the terminal velocity of the ball.", { label: "Terminal velocity:", answer: qty(vt, MS, { sf: 2 }), errors: errors(vt, MS, [[W / (6 * Math.PI * p.eta * r), "At terminal velocity the weight is balanced by the drag AND the upthrust."], [(W - U) / (6 * Math.PI * p.eta * 2 * r), "Use the radius, not the diameter."]]) }, 4, ["M1 weight = ρ(sphere)Vg", "M1 upthrust = ρ(liquid)Vg", "M1 W = U + 6πηrv", `A1 ${pr(vt, 2)} m s⁻¹`], `V = 4/3 π × ${fmt(r)}³ = ${fmt(sig(V, 3))} m³. W = ${fmt(sig(W, 3))} N, U = ${fmt(sig(U, 3))} N. v = (W − U) ÷ 6πηr = ${fmt(sig(vt, 3))} m s⁻¹.`);
    const stem = `${an(metal) === "an" ? "An" : "A"} ${metal} ball (density ${p.rhoS} kg m⁻³) of radius ${fmt(p.r)} mm is released in a tall tube of ${o.name} (density ${o.rho} kg m⁻³, viscosity ${fmt(p.eta)} Pa s). g = ${G_ACC} m s⁻².`;
    if (difficulty === "medium") {
      return {
        stem,
        parts: [
          tv,
          pickOne("b", "(b)", "The liquid is warmed, so its viscosity decreases. What happens to the terminal velocity?", "It increases.", [["It decreases.", "Lower viscosity means less drag at a given speed, so the ball must go faster for the forces to balance."], ["It stays the same.", "v = (W − U) ÷ 6πηr: a smaller η gives a larger v."]], "With a smaller viscosity the drag at each speed is smaller, so the ball reaches a higher speed before the forces balance.")
        ]
      };
    }
    return {
      stem,
      parts: [tv, explain("b", "(b)", "Explain why the ball reaches a terminal velocity.", TERMINAL, 3, "At first the weight is greater than the upthrust plus the drag, so there is a resultant force downwards and the ball accelerates. As its speed increases the viscous drag increases. Eventually the weight equals the upthrust plus the drag, the resultant force is zero, and the ball moves at a constant (terminal) velocity.")]
    };
  }
};

// ---------------------------------------------------------------------------
// FL3 · Falling-ball viscosity (core practical 2)
// ---------------------------------------------------------------------------

const WRONG_ORDER = "accelerates once it passes|accelerates after it passes|accelerates after the mark|accelerates after passing|accelerates below the mark|terminal velocity near the top|terminal velocity at the top|terminal velocity near the surface|terminal velocity at the surface|terminal velocity straight away|terminal velocity immediately|terminal velocity as soon as it enters";

export const FIRST_MARK: Point[] = [
  { id: "accel", text: "Near the surface the ball is still accelerating: it speeds up after it enters the liquid", accept: [["accelerat*|speeds up|speeding up|gaining speed|gains speed|getting faster|not constant|still changing", "first|initially|enters|entering|surface|start|begin*|still|top"]], reject: [[`decelerat*|slows down|slowing down|${WRONG_ORDER}`]] },
  { id: "terminal", text: "so the timing starts only once the ball has reached terminal velocity (a constant speed) by the upper mark", accept: [["terminal|constant speed|constant velocity|steady speed|steady velocity|uniform speed|uniform velocity", "mark*|timing|timed|time|measur*|between|by the|reached|reaches|reach"]], reject: [[`before it reaches terminal|before terminal|before reaching terminal|${WRONG_ORDER}`]] }
];

type FL3 = { o: number; eta: number; r: number; d: number; rhoS: number };

export const fl3: Pattern<FL3> = {
  pick(rng) {
    const o = rng.int(0, 1);
    const e = OILS[o].eta;
    return { o, eta: sig(e[0] + (e[1] - e[0]) * rng.next(), 2), r: rng.int(10, 30) / 10, d: rng.int(20, 60) * 10, rhoS: 7800 };
  },
  accept: (p) => {
    const r = p.r / 1000;
    const vt = ((p.rhoS - OILS[p.o].rho) * vSphere(r) * G_ACC) / (6 * Math.PI * p.eta * r);
    const t = p.d / 1000 / vt;
    return t > 1.2 && t < 40;
  },
  build(p, difficulty): QuestionContent {
    const o = OILS[p.o];
    const r = p.r / 1000;
    const V = vSphere(r);
    const vt = ((p.rhoS - o.rho) * V * G_ACC) / (6 * Math.PI * p.eta * r);
    const t = sig((p.d / 1000) / vt, 3);
    const v = p.d / 1000 / t;
    const eta = ((p.rhoS - o.rho) * V * G_ACC) / (6 * Math.PI * r * v);
    const stem = `A student measures the viscosity of ${o.name} by timing a steel ball falling between two marks on a tall tube of the liquid. The marks are ${p.d} mm apart, and the upper mark is well below the surface.`;
    const speed = calc("a", "(a)", `The ball takes ${fmt(t)} s to fall between the marks. Calculate its terminal velocity.`, { label: "Terminal velocity:", answer: qty(v, MS, { sf: 3 }), errors: errors(v, MS, [[p.d / t, "Change the distance from mm to m."]]) }, 1, [`B1 ${pr(v, 3)} m s⁻¹`], `v = ${fmt(p.d / 1000)} ÷ ${fmt(t)} = ${fmt(sig(v, 3))} m s⁻¹.`);
    if (difficulty === "easy") {
      return {
        stem,
        parts: [
          speed,
          pickOne("b", "(b)", "Why is the upper mark well below the surface of the liquid?", "So that the ball has reached terminal velocity before timing starts.", [["So that the ball is moving as fast as possible when timing starts.", "The aim is a constant speed, so the speed between the marks is the terminal velocity."], ["To reduce the upthrust on the ball.", "The upthrust is the same anywhere below the surface."]], "The ball accelerates after entering the liquid; the timing should start only once it moves at its terminal (constant) velocity."),
          pickOne("c", "(c)", "Which instrument should be used to measure the diameter of the ball?", "A micrometer screw gauge", [["A metre rule", "A metre rule's resolution (1 mm) is far too coarse for a ball a few millimetres across."], ["Vernier callipers reading to 1 mm", "Callipers read to 0.1 mm or better; a micrometer (0.01 mm) gives the smallest uncertainty."]], "A micrometer screw gauge reads to 0.01 mm, giving a small percentage uncertainty in the diameter.")
        ]
      };
    }
    const visc = calc("b", "(b)", `The ball has radius ${fmt(p.r)} mm and density ${p.rhoS} kg m⁻³. The density of the liquid is ${o.rho} kg m⁻³. Calculate the viscosity of the liquid. g = ${G_ACC} m s⁻².`, { label: "Viscosity:", answer: qty(eta, VISC, { sf: 2 }), errors: errors(eta, VISC, [[(p.rhoS * V * G_ACC) / (6 * Math.PI * r * v), "Include the upthrust: W − U = 6πηrv."], [((p.rhoS - o.rho) * V * G_ACC) / (6 * Math.PI * (2 * r) * v), "Use the radius in 6πηrv."]]) }, 4, ["M1 W and U from ρVg", "M1 W = U + 6πηrv", "M1 rearranged for η", `A1 ${pr(eta, 2)} Pa s`], `V = 4/3 π × ${fmt(r)}³ = ${fmt(sig(V, 3))} m³. W − U = (${p.rhoS} − ${o.rho}) × ${fmt(sig(V, 3))} × ${G_ACC} = ${fmt(sig((p.rhoS - o.rho) * V * G_ACC, 3))} N. η = ${fmt(sig((p.rhoS - o.rho) * V * G_ACC, 3))} ÷ (6π × ${fmt(r)} × ${fmt(sig(v, 3))}) = ${fmt(sig(eta, 3))} Pa s.`);
    if (difficulty === "medium") return { stem, parts: [speed, visc] };
    return { stem, parts: [speed, visc, explain("c", "(c)", "Explain why the upper mark is placed well below the surface of the liquid.", FIRST_MARK, 2, "After it enters the liquid the ball accelerates for a while. The upper mark is low enough that the ball has reached terminal velocity, so the speed measured between the marks is constant.")] };
  }
};
