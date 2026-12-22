// Vectors and projectiles (pattern catalogue: content/ial-physics/analysis/patterns/vectors-and-projectiles.md). Unit 1, spec 1B.
// Scale drawings are marked as calculated values in a range; drawing a path needs M-9 (not asked).
import type { QuestionContent } from "@/features/content/template";
import { G_ACC, calc, cosd, deg, errors, explain, fmt, lettered, pickOne, pr, qty, sig, sind, type Pattern, type Point } from "./common";
import { slug } from "./common";
import type { QuestionPart } from "@/features/content/template";
import type { SelectSpec } from "@/features/marking/types";

const MS = ["m s⁻¹", "m/s"];

// ---------------------------------------------------------------------------
// VP1 · Scalars and vectors (select the vectors)
// ---------------------------------------------------------------------------

const VECTORS = ["displacement", "velocity", "acceleration", "force", "momentum", "weight", "impulse", "tension"];
const SCALARS = ["distance", "speed", "mass", "energy", "power", "time", "work done", "density", "temperature", "kinetic energy"];

type VP1 = { v: number[]; s: number[] };

export const vp1: Pattern<VP1> = {
  pick(rng, difficulty) {
    const nv = difficulty === "easy" ? 2 : 3;
    const ns = difficulty === "hard" ? 4 : 3;
    return { v: rng.shuffle([...VECTORS.keys()]).slice(0, nv), s: rng.shuffle([...SCALARS.keys()]).slice(0, ns) };
  },
  build(p, difficulty): QuestionContent {
    const items = [...p.v.map((i) => VECTORS[i]), ...p.s.map((i) => SCALARS[i])].sort();
    const right = p.v.map((i) => VECTORS[i]);
    const spec: SelectSpec = { type: "select", options: items.map((t) => ({ id: slug(t), text: t })), answers: right.map(slug) };
    const marks = difficulty === "easy" ? 2 : 3;
    const part: QuestionPart = {
      id: "a",
      label: "(a)",
      stem: "Tick every quantity in the list that is a vector.",
      boxes: [{ id: "s", label: "Vectors:", answer: spec }],
      rule: { kind: "regions", box: "s", marks, partial: Array.from({ length: marks - 1 }, (_, i) => ({ minCorrect: right.length - 1 - i, marks: marks - 1 - i })).filter((x) => x.minCorrect > 0) },
      markScheme: [`${marks} marks: ${right.join(", ")} (a mark is lost for each wrong tick)`],
      explanation: `A vector has a direction as well as a size. Vectors here: ${right.join(", ")}. The others (${p.s.map((i) => SCALARS[i]).join(", ")}) have size only.`
    };
    const parts: QuestionPart[] = [part];
    if (difficulty !== "easy") {
      parts.push(
        explain("b", "(b)", `Explain why ${right[0]} is a vector quantity but ${SCALARS[p.s[0]]} is not.`, [
          { id: "dir", text: `${right[0]} has both magnitude and direction`, accept: [[right[0].split(" ")[0], "direction"], ["magnitude and direction|size and direction|direction and magnitude|direction and size|direction as well"]], reject: [[`${SCALARS[p.s[0]]} has direction|${SCALARS[p.s[0]]} has a direction|${SCALARS[p.s[0]]} has magnitude and direction|${SCALARS[p.s[0]]} has both|${SCALARS[p.s[0]]} has size and direction|${right[0]} has magnitude only|${right[0]} has only|${right[0]} only has|${right[0]} has no direction|${right[0]} does not have|${right[0]} doesn't have|${right[0]} is a scalar|${SCALARS[p.s[0]]} is a vector`]] },
          { id: "sc", text: `${SCALARS[p.s[0]]} has magnitude only (no direction)`, accept: [[SCALARS[p.s[0]].split(" ")[0], "only|no direction|without direction|not have a direction|doesn't have a direction|does not have direction|just magnitude|just size"]], reject: [[`${right[0]} has magnitude only|${right[0]} has only|${right[0]} only has|${right[0]} has no direction|${right[0]} does not have|${right[0]} doesn't have|${SCALARS[p.s[0]]} has magnitude and direction|${SCALARS[p.s[0]]} has both|${SCALARS[p.s[0]]} has direction|${SCALARS[p.s[0]]} has a direction|${SCALARS[p.s[0]]} is a vector|${right[0]} is a scalar`]] }
        ], 2, `A vector has magnitude and direction: ${right[0]} acts in a particular direction. ${SCALARS[p.s[0]]} has magnitude only.`)
      );
    }
    if (difficulty === "hard") {
      parts.push(pickOne("c", "(c)", "Which of these units can only be the unit of a vector quantity?", "N", [["J", "The joule is the unit of energy and work, which are scalars."], ["W", "The watt is the unit of power, a scalar."], ["kg", "The kilogram is the unit of mass, a scalar."]], "The newton is the unit of force (and weight, tension, drag), and every force is a vector. J, W and kg are units of scalars."));
    }
    return { stem: "Physical quantities are either scalars or vectors.", parts };
  }
};

// ---------------------------------------------------------------------------
// VP2 · Resolving and adding vectors
// ---------------------------------------------------------------------------

const PAIRS = [
  { what: "A boat", a: "the wind", b: "the water", unit: "N" },
  { what: "A crate being dragged", a: "rope A", b: "rope B", unit: "N" },
  { what: "A sledge on flat ice", a: "the first dog", b: "the second dog", unit: "N" },
  { what: "A barge pulled along a canal", a: "the first tow rope", b: "the second tow rope", unit: "N" }
];

type VP2 = { w: number; F1: number; F2: number; angle: number; k: number };

export const vp2: Pattern<VP2> = {
  pick(rng, difficulty) {
    const F1 = rng.int(12, 60) * 10;
    const F2 = rng.int(12, 60) * 10;
    const angle = difficulty === "easy" ? 90 : difficulty === "medium" ? rng.int(5, 16) * 5 : rng.int(19, 30) * 5;
    return { w: rng.int(0, PAIRS.length - 1), F1, F2, angle, k: rng.int(0, 1) };
  },
  accept: (p) => p.F1 !== p.F2,
  build(p, difficulty): QuestionContent {
    const c = PAIRS[p.w];
    if (difficulty === "easy") {
      const R = Math.hypot(p.F1, p.F2);
      const th = deg(Math.atan(p.F2 / p.F1));
      return {
        stem: `${c.what} has two horizontal forces on it at right angles: ${p.F1} N from ${c.a} towards the north and ${p.F2} N from ${c.b} towards the east.`,
        parts: [
          calc("a", "(a)", "Calculate the magnitude of the resultant force.", { label: "Resultant:", answer: qty(R, ["N"], { sf: 3 }), errors: errors(R, ["N"], [[p.F1 + p.F2, "The forces are at right angles: use Pythagoras, not addition."], [Math.abs(p.F1 - p.F2), "The forces are at right angles: use Pythagoras."]]) }, 2, ["M1 use of Pythagoras", `A1 ${pr(R, 3)} N`], `R = √(${p.F1}² + ${p.F2}²) = ${fmt(sig(R, 4))} N.`),
          calc("b", "(b)", "Calculate the angle between the resultant and north.", { label: "Angle (degrees):", answer: qty(th, ["°"], { sf: 2 }), errors: errors(th, ["°"], [[90 - th, "This is the angle to east: measure from north."]]) }, 2, ["M1 tan θ = east component ÷ north component", `A1 ${pr(th, 2)}° (east of north)`], `tan θ = ${p.F2} ÷ ${p.F1}, so θ = ${fmt(sig(th, 3))}° east of north.`)
        ]
      };
    }
    // the second force acts at `angle` to the first (both horizontal); cosine rule / components
    const R = Math.sqrt(p.F1 ** 2 + p.F2 ** 2 + 2 * p.F1 * p.F2 * cosd(p.angle));
    const comp = p.F2 * cosd(p.angle);
    const th = deg(Math.atan2(p.F2 * sind(p.angle), p.F1 + comp));
    const first = calc("a", "(a)", `Calculate the component of the force from ${c.b} in the direction of the force from ${c.a}.`, { label: "Component:", answer: qty(comp, ["N"], { sf: 3 }), errors: errors(Math.abs(comp), ["N"], [[Math.abs(p.F2 * sind(p.angle)), "The component along a direction uses cos of the angle between the force and that direction."]]) }, 2, ["M1 F cos θ", `A1 ${pr(comp, 3)} N`], `Component = ${p.F2} × cos ${p.angle}° = ${fmt(sig(comp, 4))} N${comp < 0 ? " (negative: it acts partly against the first force)" : ""}.`);
    const res = calc("b", "(b)", "Calculate the magnitude of the resultant force.", { label: "Resultant:", answer: qty(R, ["N"], { sf: 3 }), errors: errors(R, ["N"], [[Math.hypot(p.F1, p.F2), "The forces are not at right angles: resolve them into components, or use the cosine rule."], [p.F1 + p.F2, "Forces at an angle can't be added as numbers."]]) }, 3, ["M1 components of both forces in two perpendicular directions (or cosine rule)", "M1 Pythagoras on the totals", `A1 ${pr(R, 3)} N (accept from a scale drawing within ± 3%)`], `Along the first force: ${p.F1} + ${fmt(sig(comp, 4))} = ${fmt(sig(p.F1 + comp, 4))} N. Across it: ${p.F2} × sin ${p.angle}° = ${fmt(sig(p.F2 * sind(p.angle), 4))} N. R = √(${fmt(sig(p.F1 + comp, 4))}² + ${fmt(sig(p.F2 * sind(p.angle), 4))}²) = ${fmt(sig(R, 4))} N.`);
    const dir = calc("c", "(c)", `Calculate the angle between the resultant and the force from ${c.a}.`, { label: "Angle (degrees):", answer: qty(th, ["°"], { sf: 2 }) }, 2, ["M1 tan θ = perpendicular total ÷ parallel total (or sine rule)", `A1 ${pr(th, 2)}°`], `tan θ = ${fmt(sig(p.F2 * sind(p.angle), 4))} ÷ ${fmt(sig(p.F1 + comp, 4))}, so θ = ${fmt(sig(th, 3))}°.`);
    return {
      stem: `${c.what} has two horizontal forces on it: ${p.F1} N from ${c.a}, and ${p.F2} N from ${c.b} at an angle of ${p.angle}° to the force from ${c.a}.`,
      parts: difficulty === "medium" ? [first, res] : lettered([res, dir])
    };
  }
};

// ---------------------------------------------------------------------------
// VP3 · Projectiles
// ---------------------------------------------------------------------------

export const NO_HORIZONTAL: Point[] = [
            { id: "noforce", text: "There is no horizontal force on it (air resistance is negligible)", accept: [["no|zero|not|negligible", "horizontal", "force|resistance|drag"], ["only force|only the weight|weight is the only|gravity is the only"]], reject: [["horizontal force acts on|a horizontal force on|forward force"]] },
            { id: "noacc", text: "So there is no horizontal acceleration", accept: [["no|zero|not", "horizontal", "accelerat*"]], reject: [["horizontal acceleration is constant|accelerates horizontally"]] }
          ];

const PROJECTILES = [
  { thing: "a ball", from: "the top of a cliff", land: "the sea" },
  { thing: "a stone", from: "a bridge", land: "the water" },
  { thing: "a parcel", from: "the flat roof of a building", land: "the ground" },
  { thing: "a ball", from: "a balcony", land: "a lawn" }
];

type VP3 = { w: number; u: number; ang: number; h: number; k: number };

export const vp3: Pattern<VP3> = {
  pick(rng, difficulty) {
    return { w: rng.int(0, PROJECTILES.length - 1), u: rng.int(30, 160) / 10, ang: difficulty === "easy" ? 0 : rng.int(5, 14) * 5, h: rng.int(5, 40), k: rng.int(0, 1) };
  },
  build(p, difficulty): QuestionContent {
    const c = PROJECTILES[p.w];
    const g = G_ACC;
    const noun = c.thing.split(" ")[1];
    if (difficulty === "easy") {
      const t = Math.sqrt((2 * p.h) / g);
      const x = p.u * t;
      return {
        stem: `A student throws ${c.thing} horizontally at ${fmt(p.u)} m s⁻¹ from ${c.from} ${p.h} m above ${c.land}. Air resistance is negligible. g = ${g} m s⁻².`,
        parts: [
          calc("a", "(a)", `Calculate the time for the ${noun} to reach ${c.land.replace(/^a /, "the ")}.`, { label: "Time:", answer: qty(t, ["s"], { sf: 2 }), errors: errors(t, ["s"], [[p.h / p.u, "The vertical motion starts from zero vertical velocity: use s = ½gt²."], [(2 * p.h) / g, "s = ½gt², so t = √(2s/g): take the square root."]]) }, 2, ["M1 s = ut + ½at² with u = 0 vertically", `A1 ${pr(t, 2)} s`], `Vertically, u = 0: ${p.h} = ½ × ${g} × t², so t = ${fmt(sig(t, 3))} s.`),
          calc("b", "(b)", "Calculate the horizontal distance it travels.", { label: "Distance:", answer: qty(x, ["m"], { sf: 2 }), errors: errors(x, ["m"], [[p.u * Math.sqrt(p.h / g), "Find the time from the vertical motion first: t = √(2h/g)."]]) }, 2, ["M1 horizontal distance = horizontal velocity × time", `A1 ${pr(x, 2)} m`], `The horizontal velocity is constant: x = ${fmt(p.u)} × ${fmt(sig(t, 3))} = ${fmt(sig(x, 3))} m.`),
          explain("c", "(c)", "Explain why the horizontal velocity stays constant during the flight.", NO_HORIZONTAL, 2, "The only force on the object is its weight, which acts vertically. There is no horizontal force (air resistance is negligible), so there is no horizontal acceleration and the horizontal velocity stays the same.")
        ]
      };
    }
    const uh = p.u * cosd(p.ang);
    const uv = p.u * sind(p.ang);
    const tTop = uv / g;
    const H = (uv * uv) / (2 * g);
    const comps: QuestionPart = {
      id: "a",
      label: "(a)",
      stem: "Calculate the horizontal and vertical components of the initial velocity.",
      boxes: [
        { id: "h", label: "Horizontal component:", answer: qty(uh, MS, { sf: 2 }) },
        { id: "u", label: "Vertical component:", answer: qty(uv, MS, { sf: 2 }), commonErrors: errors(uv, MS, [[uh, "The vertical component is u sin θ, with θ measured from the horizontal."]]) }
      ],
      rule: { kind: "each", marks: { h: 1, u: 1 } },
      markScheme: [`B1 horizontal u cos θ = ${pr(uh, 2)} m s⁻¹`, `B1 vertical u sin θ = ${pr(uv, 2)} m s⁻¹`],
      explanation: `Horizontal: ${fmt(p.u)} cos ${p.ang}° = ${fmt(sig(uh, 3))} m s⁻¹. Vertical: ${fmt(p.u)} sin ${p.ang}° = ${fmt(sig(uv, 3))} m s⁻¹.`
    };
    if (difficulty === "medium") {
      return {
        stem: `A player kicks a ball from level ground at ${fmt(p.u)} m s⁻¹ at ${p.ang}° above the horizontal. Air resistance is negligible. g = ${g} m s⁻².`,
        parts: [
          comps,
          calc("b", "(b)", "Calculate the maximum height reached.", { label: "Height:", answer: qty(H, ["m"], { sf: 2 }), errors: errors(H, ["m"], [[(p.u * p.u) / (2 * g), "Only the vertical component of the velocity decides the height."]]) }, 2, ["M1 v² = u² + 2as with the vertical component", `A1 ${pr(H, 2)} m`], `At the top the vertical velocity is zero: 0 = ${fmt(sig(uv, 3))}² − 2 × ${g} × H, so H = ${fmt(sig(H, 3))} m.`),
          calc("c", "(c)", "Calculate the horizontal distance travelled before it lands.", { label: "Range:", answer: qty(uh * 2 * tTop, ["m"], { sf: 2 }), errors: errors(uh * 2 * tTop, ["m"], [[uh * tTop, "That is the time to the top only: the flight lasts twice as long."], [p.u * 2 * tTop, "Use the horizontal component for the horizontal distance."]]) }, 3, ["M1 time to top from v = u + at", "M1 total time = 2 × time to top", `A1 ${pr(uh * 2 * tTop, 2)} m`], `Time to the top = ${fmt(sig(uv, 3))} ÷ ${g} = ${fmt(sig(tTop, 3))} s; flight time = ${fmt(sig(2 * tTop, 3))} s. Range = ${fmt(sig(uh, 3))} × ${fmt(sig(2 * tTop, 3))} = ${fmt(sig(uh * 2 * tTop, 3))} m.`)
        ]
      };
    }
    // hard: launched upwards at an angle from a height h; find time to land, landing speed and angle.
    const tLand = (uv + Math.sqrt(uv * uv + 2 * g * p.h)) / g;
    const vv = Math.sqrt(uv * uv + 2 * g * p.h);
    const v = Math.hypot(uh, vv);
    const below = deg(Math.atan(vv / uh));
    return {
      stem: `A student throws ${c.thing} from ${c.from} ${p.h} m above ${c.land}. It leaves her hand at ${fmt(p.u)} m s⁻¹ at ${p.ang}° above the horizontal. Air resistance is negligible. g = ${g} m s⁻².`,
      parts: [
        comps,
        calc("b", "(b)", `Calculate the time taken for the ${noun} to reach ${c.land.replace(/^a /, "the ")}.`, { label: "Time:", answer: qty(tLand, ["s"], { sf: 2 }), errors: errors(tLand, ["s"], [[Math.sqrt((2 * p.h) / g), "It starts with an upward vertical velocity: include it in s = ut + ½at²."], [2 * tTop, "That is the time to come back to the launch height, not to the ground below."]]) }, 3, ["M1 s = ut + ½at² vertically with u upwards and s downwards (opposite signs)", "M1 solving the quadratic", `A1 ${pr(tLand, 2)} s`], `Taking up as positive: −${p.h} = ${fmt(sig(uv, 3))}t − ½ × ${g} × t². Solving, t = ${fmt(sig(tLand, 3))} s.`),
        calc("c", "(c)", `Calculate the speed at which the ${noun} reaches ${c.land.replace(/^a /, "the ")}.`, { label: "Speed:", answer: qty(v, MS, { sf: 2 }), errors: errors(v, MS, [[vv, "That is only the vertical component: combine it with the horizontal component."], [Math.sqrt(2 * g * p.h), "Include both initial components."]]) }, 3, ["M1 final vertical velocity from v² = u² + 2as", "M1 Pythagoras with the horizontal component", `A1 ${pr(v, 2)} m s⁻¹`], `Vertical: v² = ${fmt(sig(uv, 3))}² + 2 × ${g} × ${p.h}, so vᵥ = ${fmt(sig(vv, 3))} m s⁻¹ downwards. Speed = √(${fmt(sig(uh, 3))}² + ${fmt(sig(vv, 3))}²) = ${fmt(sig(v, 3))} m s⁻¹.`),
        calc("d", "(d)", "Calculate the angle below the horizontal at which it lands.", { label: "Angle (degrees):", answer: qty(below, ["°"], { sf: 2 }), errors: errors(below, ["°"], [[90 - below, "Measure the angle from the horizontal: tan θ = vertical ÷ horizontal."]]) }, 1, [`B1 ${pr(below, 2)}°`], `tan θ = ${fmt(sig(vv, 3))} ÷ ${fmt(sig(uh, 3))}, so θ = ${fmt(sig(below, 3))}° below the horizontal.`)
      ]
    };
  }
};
