// Refraction, total internal reflection and polarisation (pattern catalogue: content/ial-physics/analysis/patterns/refraction-and-polarisation.md). Unit 2, spec 2C.
import type { QuestionContent } from "@/features/content/template";
import { C_LIGHT, calc, deg, errors, explain, fmt, lettered, pickOne, plain, pr, qty, sf, sig, sind, type Pattern, type Point } from "./common";

const MS = ["m s⁻¹", "m/s"];
const DEG = ["°"];

const MEDIA = [
  { name: "glass", n: 1.5 },
  { name: "water", n: 1.33 },
  { name: "Perspex", n: 1.49 },
  { name: "diamond", n: 2.42 },
  { name: "a plastic", n: 1.58 }
];

// ---------------------------------------------------------------------------
// RP1 · Refractive index and Snell's law
// ---------------------------------------------------------------------------

type RP1 = { m: number; n: number; i: number; liq: number };

const LIQUIDS = [
  { name: "water", n: 1.33 },
  { name: "ethanol", n: 1.36 },
  { name: "glycerol", n: 1.47 },
  { name: "cinnamon oil", n: 1.6 }
];

export const rp1: Pattern<RP1> = {
  pick(rng) {
    return { m: rng.int(0, MEDIA.length - 1), n: rng.int(130, 170) / 100, i: rng.int(5, 15) * 5, liq: rng.int(0, LIQUIDS.length - 1) };
  },
  build(p, difficulty): QuestionContent {
    if (difficulty === "easy") {
      const m = MEDIA[p.m];
      const v = C_LIGHT / m.n;
      return {
        stem: `The refractive index of ${m.name} is ${m.n}. The speed of light in a vacuum is ${sf(C_LIGHT, 3)} m s⁻¹.`,
        parts: [
          calc("a", "(a)", `Calculate the speed of light in ${m.name}.`, { label: "Speed:", answer: qty(v, MS, { sf: 2 }), errors: errors(v, MS, [[C_LIGHT * m.n, "n = c/v, so v = c ÷ n: light is slower in the material."]]) }, 2, ["M1 n = c/v", `A1 ${sf(v, 2)} m s⁻¹`], `v = c ÷ n = ${sf(C_LIGHT, 3)} ÷ ${m.n} = ${sf(v, 3)} m s⁻¹.`),
          pickOne("b", "(b)", `Light passes from air into ${m.name} at an angle to the normal. Which way does it bend?`, "Towards the normal", [["Away from the normal", "Going into a material with a higher refractive index, light slows down and bends towards the normal."], ["It does not bend", "It bends unless it travels along the normal."]], "Into a higher refractive index: slower, so it bends towards the normal.")
        ]
      };
    }
    if (difficulty === "medium") {
      const r = deg(Math.asin(sind(p.i) / p.n));
      return {
        stem: `A ray of light in air strikes the surface of a transparent block at an angle of incidence of ${p.i}°. The refractive index of the block is ${fmt(p.n)}.`,
        parts: [
          calc("a", "(a)", "Calculate the angle of refraction.", { label: "Angle (degrees):", answer: qty(r, DEG, { sf: 2 }), errors: errors(r, DEG, [[deg(Math.asin(Math.min(1, sind(p.i) * p.n))), "n₁ sin θ₁ = n₂ sin θ₂ with n = 1 for air: sin r = sin i ÷ n."], [p.i / p.n, "Divide the sines, not the angles."]]) }, 2, ["M1 n₁ sin θ₁ = n₂ sin θ₂", `A1 ${pr(r, 2)}°`], `sin r = sin ${p.i}° ÷ ${fmt(p.n)} = ${fmt(sig(sind(p.i) / p.n, 3))}, so r = ${fmt(sig(r, 3))}°.`),
          pickOne("b", "(b)", "Angles of incidence and refraction are measured from which line?", "The normal to the surface", [["The surface itself", "Angles are always measured from the normal (the line at 90° to the surface)."], ["The direction of the incident ray", "The angles are both measured from the normal."]], "Both angles are measured from the normal.")
        ]
      };
    }
    // hard: a glass block (n = 1.5) under a liquid; the ray refracts from glass into the liquid
    const L = LIQUIDS[p.liq];
    const i = 40;
    const r = deg(Math.asin((1.5 * sind(i)) / L.n));
    const rr = sig(r, 3);
    const nCalc = (1.5 * sind(i)) / sind(rr);
    return {
      stem: `A ray of light travels in glass (refractive index 1.50) and meets a boundary with a liquid at an angle of incidence of ${i}°. The angle of refraction in the liquid is ${fmt(rr)}°. The refractive indices of some liquids are: ${LIQUIDS.map((x) => `${x.name} ${x.n.toFixed(2)}`).join("; ")}.`,
      parts: [
        calc("a", "(a)", "Calculate the refractive index of the liquid.", { label: "Refractive index:", answer: plain(nCalc, 3), errors: [{ match: plain(sind(rr) / (1.5 * sind(i)), 3), feedback: "n₁ sin θ₁ = n₂ sin θ₂: the glass side is n₁ = 1.50 with θ₁ = 40°." }] }, 2, ["M1 n₁ sin θ₁ = n₂ sin θ₂", `A1 ${pr(nCalc, 3)}`], `n₂ = 1.50 × sin ${i}° ÷ sin ${fmt(rr)}° = ${fmt(sig(nCalc, 3))}.`),
        pickOne("b", "(b)", "Which liquid is it?", L.name[0].toUpperCase() + L.name.slice(1), LIQUIDS.filter((x) => x !== L).map((x) => [x.name[0].toUpperCase() + x.name.slice(1), `Its refractive index (${x.n.toFixed(2)}) doesn't match ${fmt(sig(nCalc, 3))}.`] as [string, string]), `n = ${fmt(sig(nCalc, 3))}, closest to ${L.name} (${L.n.toFixed(2)}).`)
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// RP2 · Critical angle and total internal reflection
// ---------------------------------------------------------------------------

export const TIR: Point[] = [
  { id: "denser", text: "The light must travel from the medium with the higher refractive index towards the one with the lower refractive index", accept: [["higher refractive index|larger refractive index|greater refractive index|more dense|denser|optically denser|slower medium|higher n|bigger refractive index", "lower|smaller|less dense|less|air|faster|into|to"]], reject: [["from a lower refractive index|from the lower refractive index|from a less dense|from the less dense|from less dense|lower refractive index to a higher|lower refractive index to higher|less dense to more dense|less dense to denser|less dense to a denser|from air into|from air to|lower to higher"]] },
  { id: "angle", text: "The angle of incidence must be greater than the critical angle", accept: [["angle of incidence|incident angle|angle", "greater than|bigger than|larger than|more than|exceed*|above|over", "critical"]], reject: [["less than the critical|smaller than the critical|below the critical|lower than the critical|equal to the critical angle only|critical angle is greater|critical angle is bigger|critical angle is larger|critical angle must be greater|critical angle must be bigger|critical angle must be larger|critical angle should be greater|critical angle should be bigger|critical angle has to be greater"]] }
];

type RP2 = { a: number; b: number; i: number };

export const rp2: Pattern<RP2> = {
  pick(rng) {
    return { a: rng.int(0, MEDIA.length - 1), b: rng.int(0, MEDIA.length - 1), i: rng.int(6, 16) * 5 };
  },
  // medium: the second medium is less dense; hard: the angle isn't within 2° of the critical angle
  accept: (p) => MEDIA[p.a].n > MEDIA[p.b].n + 0.05 && Math.abs(p.i - deg(Math.asin(1 / MEDIA[p.a].n))) > 2,
  build(p, difficulty): QuestionContent {
    const A = MEDIA[p.a];
    const B = MEDIA[p.b];
    const C1 = deg(Math.asin(1 / A.n));
    if (difficulty === "easy") {
      return {
        stem: `The refractive index of ${A.name} is ${A.n}.`,
        parts: [
          calc("a", "(a)", `Calculate the critical angle for light travelling from ${A.name} into air.`, { label: "Critical angle (degrees):", answer: qty(C1, DEG, { sf: 2 }), errors: errors(C1, DEG, [[90 - C1, "The critical angle is measured from the normal, like every angle of incidence."]]) }, 2, ["M1 sin C = 1/n", `A1 ${pr(C1, 2)}°`], `sin C = 1 ÷ ${A.n} = ${fmt(sig(1 / A.n, 3))}, so C = ${fmt(sig(C1, 3))}°.`),
          pickOne("b", "(b)", `A ray in the ${A.name} meets the boundary with air at an angle of incidence greater than the critical angle. What happens?`, "All of the light is reflected back into the material.", [["All of the light refracts out into the air.", "Above the critical angle there is no refracted ray: total internal reflection."], ["The light travels along the boundary.", "That happens only at exactly the critical angle."]], "Above the critical angle, the light is totally internally reflected.")
        ]
      };
    }
    const C2 = deg(Math.asin(B.n / A.n));
    const crit = calc("a", "(a)", `Calculate the critical angle for light travelling from ${A.name} (n = ${A.n}) into ${B.name} (n = ${B.n}).`, { label: "Critical angle (degrees):", answer: qty(C2, DEG, { sf: 2 }), errors: errors(C2, DEG, [[C1, `The second medium is ${B.name}, not air: sin C = n₂/n₁.`]]) }, 2, ["M1 sin C = n₂/n₁", `A1 ${pr(C2, 2)}°`], `sin C = ${B.n} ÷ ${A.n} = ${fmt(sig(B.n / A.n, 3))}, so C = ${fmt(sig(C2, 3))}°.`);
    if (difficulty === "medium") {
      return { stem: `Light travels in ${A.name} towards a boundary with ${B.name}.`, parts: [crit, pickOne("b", "(b)", `Could light travelling from ${B.name} into ${A.name} be totally internally reflected at this boundary?`, `No, because ${A.name} has the higher refractive index.`, [[`Yes, if the angle of incidence is above the critical angle.`, "Total internal reflection needs the light to be going from the higher to the lower refractive index."], [`Yes, at any angle of incidence.`, "Going into a higher refractive index, the light always refracts (towards the normal)."]], "TIR only happens when light goes from a higher to a lower refractive index.")] };
    }
    const tir = p.i > C1;
    return {
      stem: `A ray of light travels in ${A.name} (n = ${A.n}) and meets the boundary with air at an angle of incidence of ${p.i}°.`,
      parts: lettered([
        calc("a", "(a)", "Calculate the critical angle for the boundary.", { label: "Critical angle (degrees):", answer: qty(C1, DEG, { sf: 2 }) }, 2, ["M1 sin C = 1/n", `A1 ${pr(C1, 2)}°`], `sin C = 1 ÷ ${A.n}, so C = ${fmt(sig(C1, 3))}°.`),
        pickOne("b", "(b)", "What happens to the ray at the boundary?", tir ? "It is totally internally reflected." : "Most of it refracts into the air, bending away from the normal.", [[tir ? "Most of it refracts into the air, bending away from the normal." : "It is totally internally reflected.", `Compare the angle of incidence, ${p.i}°, with the critical angle, ${fmt(sig(C1, 3))}°.`], ["It passes straight through without bending.", "It bends unless it is along the normal."]], `${p.i}° is ${tir ? "greater" : "less"} than the critical angle ${fmt(sig(C1, 3))}°.`),
        explain("c", "(c)", "State the two conditions needed for total internal reflection.", TIR, 2, "The light must be travelling from a material with a higher refractive index towards one with a lower refractive index, and the angle of incidence must be greater than the critical angle.")
      ])
    };
  }
};

// ---------------------------------------------------------------------------
// RP3 · Polarisation
// ---------------------------------------------------------------------------

export const CROSSED: Point[] = [
  { id: "first", text: "The first filter lets through only oscillations in one plane, so the light is plane polarised", accept: [["one plane|single plane|one direction|single direction|plane polarised|plane-polarised|polarised"]], reject: [["all planes pass|every plane passes|oscillations in all planes pass|lets through all planes|lets all planes through"]] },
  { id: "second", text: "The second filter's transmission plane is now perpendicular to that plane, so it absorbs the light and none passes", accept: [["perpendicular|right angles|90|crossed|at 90", "absorb*|block*|stop*|no light|none|zero|doesn't let|does not let|can't pass|cannot pass|dark"]], reject: [["parallel to the plane of|same plane as|lets the light through|all the light passes|light still passes"]] }
];

type RP3 = { k: number };

export const rp3: Pattern<RP3> = {
  pick(rng) {
    return { k: rng.int(0, 2) };
  },
  build(p, difficulty): QuestionContent {
    const define = pickOne("a", "(a)", "What is meant by plane-polarised light?", "Light whose oscillations are in one plane only", [["Light whose oscillations are in all planes perpendicular to its direction", "That describes unpolarised light."], ["Light of a single wavelength", "That is monochromatic light."], ["Light that has been reflected", "Reflection can partly polarise light, but that's not what the term means."]], "Plane-polarised: the oscillations (of the electric field) are confined to one plane.");
    const rotate = pickOne("b", "(b)", "Unpolarised light passes through two polarising filters whose transmission axes are parallel. The second filter is slowly rotated through 180°. What happens to the light that gets through?", "It falls to zero at 90° and returns to the maximum at 180°.", [["It stays the same.", "The second filter only passes the part of the oscillation along its own axis."], ["It falls to zero at 180°.", "At 180° the axes are parallel again, so the intensity is back to the maximum."], ["It falls to zero at 45° and at 135°.", "The intensity is zero when the axes are perpendicular: at 90°."]], "The intensity is greatest when the axes are parallel (0° and 180°) and zero when they are crossed (90°).");
    if (difficulty === "easy") return { stem: "Light can be polarised with a polarising filter.", parts: [define, rotate] };
    const radio = pickOne("c", "(c)", ["A TV aerial receives a signal from a transmitter whose aerial is vertical. The aerial is turned to be horizontal.", "A radio receiver's rod aerial is lined up with a vertical transmitter aerial, then turned horizontal.", "A microwave receiver is lined up with a vertical transmitter, then rotated through 90°."][p.k] + " What happens to the signal?", "It drops to (nearly) zero, because the waves are plane polarised.", [["It is unchanged, because radio waves are longitudinal.", "Radio waves and microwaves are transverse electromagnetic waves."], ["It becomes stronger, because the receiver is now perpendicular.", "The signal is strongest when the receiver is lined up with the plane of polarisation."]], "The transmitted waves are plane polarised (vertical); a receiver at 90° to that plane picks up almost nothing.");
    if (difficulty === "medium") return { stem: "Light and radio waves can be polarised.", parts: lettered([define, rotate, radio]) };
    return {
      stem: "Unpolarised light passes through two polarising filters. When their transmission axes are at 90° to each other, no light gets through.",
      parts: lettered([define, explain("b", "(b)", "Explain why no light gets through the two filters.", CROSSED, 2, "The first filter lets through only the oscillations in one plane, so the light leaving it is plane polarised. The second filter only transmits oscillations along its own axis, which is perpendicular to that plane, so it absorbs all the light."), radio])
    };
  }
};
