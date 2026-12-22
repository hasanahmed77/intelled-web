// Reflection, refraction and total internal reflection (pattern catalogue:
// content/physics/analysis/patterns/light.md). Spec 3E; both papers.
// Not asked: drawing rays and normals (LI1, LI2, LI5: M-9), measuring angles on a diagram
// (LI3: C-6) and plotting (LI6: M-18). Angles are given as numbers and ray paths are described.
import type { QuestionContent } from "@/features/content/template";
import { fmt, formulaPart, plain, qty, sig, type Pattern, type Point } from "./common";
import { calc, errors, explain, pickOne, tickOne } from "./parts";

const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;
const MATS = [["glass", 1.5], ["water", 1.33], ["perspex", 1.49], ["diamond", 2.42], ["crown glass", 1.52], ["flint glass", 1.62]] as const;

// ---------------------------------------------------------------------------
// LI1 · Law of reflection
// ---------------------------------------------------------------------------

type LI1 = { a: number; surf: boolean; m: number };

export const li1: Pattern<LI1> = {
  pick(rng) {
    return { a: rng.int(12, 78), surf: rng.bool(), m: rng.int(0, 3) };
  },
  accept: (p) => !(p.surf && p.a === 45),
  build(p, difficulty): QuestionContent {
    const where = ["a plane mirror", "a flat polished metal sheet", "the still surface of a pond", "a shop window acting as a mirror"][p.m];
    const i = p.surf ? 90 - p.a : p.a;
    const given = p.surf ? `The ray makes an angle of ${p.a}° with the surface.` : `The angle of incidence is ${p.a}°.`;
    const angle = calc("a", "(a)", "What is the angle of reflection?", { label: "Angle of reflection:", answer: qty(i, ["°"], { pot: false }), errors: p.surf ? [{ match: qty(p.a, ["°"], { pot: false }), feedback: "Angles are measured from the normal, not from the surface." }] : [] }, p.surf ? 2 : 1, p.surf ? [`M1 for angle of incidence = 90° − ${p.a}° = ${i}°`, `A1 for ${i}°`] : [`B1 for ${i}°`], p.surf ? `Angles are measured from the normal: i = 90° − ${p.a}° = ${i}°, and the angle of reflection equals the angle of incidence.` : "The angle of reflection equals the angle of incidence.");
    const stem = `A ray of light hits ${where}. ${given}`;
    if (difficulty === "easy") {
      return {
        stem,
        parts: [
          angle,
          pickOne("b", "(b)", "Which instrument is used to measure the angles?", "a protractor", [["a ruler", "A ruler measures lengths."], ["a compass", "A compass draws circles or finds north."], ["a newton meter", "That measures force."]], "Angles are measured from the normal with a protractor."),
          pickOne("c", "(c)", "What is the normal?", "a line at right angles to the surface where the ray hits it", [["the surface of the mirror", "The normal is perpendicular to the surface."], ["the reflected ray", "The reflected ray is measured from the normal."], ["a line parallel to the surface", "The normal is at 90° to the surface."]], "The normal is the line at 90° to the surface at the point of incidence.")
        ]
      };
    }
    const total = 2 * i;
    return {
      stem,
      parts: [
        angle,
        calc("b", "(b)", "Calculate the angle between the incident ray and the reflected ray.", { label: "Angle:", answer: qty(total, ["°"], { pot: false }), errors: total !== i ? [{ match: qty(i, ["°"], { pot: false }), feedback: "Add the angle of incidence and the angle of reflection." }] : [] }, 2, [`M1 for ${i}° + ${i}°`, `A1 for ${total}°`], `The two rays are each ${i}° from the normal, so ${total}° apart.`),
        pickOne("c", "(c)", "The ray is moved so that it hits the surface along the normal. What happens?", "it reflects straight back along its path", [["it passes through without reflecting", `${where[0].toUpperCase()}${where.slice(1)} reflects light at every angle.`], ["it reflects along the surface", "The angle of reflection would be 90°, not 0°."]], "Along the normal, i = 0°, so the angle of reflection is 0°: straight back.")
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// LI2 · Refraction: which way a ray bends
// ---------------------------------------------------------------------------

type LI2 = { m: number; rows: number[]; col: number };

const BENDS: Array<[string, string]> = [
  ["a ray going from air into glass at an angle", "towards the normal"],
  ["a ray going from glass into air at an angle", "away from the normal"],
  ["a ray going from air into water at an angle", "towards the normal"],
  ["a ray going from water into air at an angle", "away from the normal"],
  ["a ray going into a glass block along the normal", "does not bend"],
  ["a ray going from water into glass at an angle", "towards the normal"],
  ["a ray leaving a glass block along the normal", "does not bend"]
];

export const li2: Pattern<LI2> = {
  pick(rng) {
    return { m: rng.int(0, 2), rows: rng.shuffle([rng.pick([4, 6]), ...rng.shuffle([0, 1, 2, 3, 5]).slice(0, 3)]), col: rng.int(0, 2) };
  },
  build(p, difficulty): QuestionContent {
    const table = tickOne("a", "(a)", "How does each ray bend as it crosses the boundary? Tick one box in each row.", ["towards the normal", "away from the normal", "does not bend"], p.rows.map((i) => BENDS[i]), 3, "Light slows down going into a denser material and bends towards the normal; it speeds up coming out and bends away. Along the normal it doesn't change direction.");
    const block = ["a rectangular glass block", "a rectangular perspex block", "a glass tank of water"][p.m];
    if (difficulty === "easy") {
      return {
        stem: `A student shines a ray of light into ${block}.`,
        parts: [
          table,
          pickOne("b", "(b)", "What is the change of direction at the boundary called?", "refraction", [["reflection", "Reflection is light bouncing off a surface."], ["dispersion", "Dispersion is splitting white light into colours."], ["diffraction", "Diffraction is spreading through a gap."]], "Refraction happens because light changes speed at the boundary.")
        ]
      };
    }
    const why: Point[] = [
      { id: "slow", text: "The light slows down as it enters the denser material", accept: [["slow*|speed|velocity|faster", "decrease*|down|slow*|less|lower|change*|chang*"]], reject: [["speeds up as it enters|speeds up when it enters|faster in glass|faster in the block|faster in water|speed increases as it enters"]] },
      { id: "towards", text: "so it bends towards the normal", accept: [["towards the normal|toward the normal|to the normal"]], reject: [["away from the normal as it enters|bends away when it enters|bends away from the normal entering"]] },
      { id: "parallel", text: "It speeds up and bends away from the normal as it leaves, so the ray comes out parallel to the incoming ray", accept: [["parallel|same direction as|same angle as"], ["leav*|out|exit*|emerg*", "away"]] }
    ];
    if (difficulty === "medium") {
      return {
        stem: `A ray of light enters one side of ${block} at an angle and leaves through the opposite side.`,
        parts: [explain("a", "(a)", "Describe and explain what happens to the ray.", why, 3, "It slows down entering, bending towards the normal; it speeds up leaving, bending away from the normal, and comes out parallel to the incident ray."), { ...table, id: "b", label: "(b)" }]
      };
    }
    const [c1, c2] = [["red", "blue"], ["red", "violet"], ["orange", "blue"]][p.col];
    return {
      stem: `A ray of white light enters a glass prism. The refractive index of the glass is slightly larger for ${c2} light than for ${c1} light.`,
      parts: [
        explain("a", "(a)", `Compare how the ${c1} and ${c2} light travel through the prism.`, [
          { id: "slower", text: `${c2[0].toUpperCase()}${c2.slice(1)} light travels more slowly in the glass than ${c1} light`, accept: [[c2, "slow*|less fast"], [c1, "fast*|quick*"]], reject: [[`${c1} is slower|${c1} travels slower|${c1} light is slower|${c2} is faster|${c2} light is faster|${c2} travels faster`]] },
          { id: "more", text: `so ${c2} light is refracted (bent) more than ${c1} light`, accept: [[c2, "more|most|greater|further"], [c1, "less|least"]], reject: [[`${c1} bends more|${c1} light bends more|${c1} is refracted more|${c1} refracts more|${c2} bends less|${c2} is refracted less|${c2} refracts less`]] },
          { id: "split", text: "so the colours spread out (white light is split into a spectrum)", accept: [["spread*|split*|separat*|spectrum|dispers*|rainbow"]] }
        ], 3, `A larger refractive index means a lower speed in glass, so ${c2} bends more than ${c1}, and the colours separate.`),
        { ...table, id: "b", label: "(b)" }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// LI3 · Refractive index n = sin i / sin r
// ---------------------------------------------------------------------------

type LI3 = { m: number; i: number };

export const li3: Pattern<LI3> = {
  pick(rng) {
    return { m: rng.int(0, 5), i: rng.int(20, 75) };
  },
  build(p, difficulty): QuestionContent {
    const [mat, n] = MATS[p.m];
    const r = deg(Math.asin(Math.sin(rad(p.i)) / n));
    const rShown = Math.round(r);
    const nCalc = Math.sin(rad(p.i)) / Math.sin(rad(rShown));
    if (difficulty === "easy") {
      return {
        stem: `A ray of light passes from air into ${mat}. The angle of incidence is ${p.i}° and the angle of refraction is ${rShown}°.`,
        parts: [
          formulaPart("a", "(a)", "refraction"),
          calc("b", "(b)", `Calculate the refractive index of the ${mat}.`, { label: "Refractive index:", answer: plain(nCalc, 2), errors: [{ match: plain(p.i / rShown, 2), feedback: "Use the sines of the angles, not the angles themselves." }, { match: plain(1 / nCalc, 2), feedback: "n = sin i ÷ sin r (it is bigger than 1)." }].filter((e) => Math.abs(e.match.value - nCalc) > 0.06 * nCalc) }, 2, [`M1 for sin ${p.i}° ÷ sin ${rShown}°`, `A1 for ${fmt(sig(nCalc, 3))}`], `n = sin ${p.i}° ÷ sin ${rShown}° = ${fmt(sig(Math.sin(rad(p.i)), 3))} ÷ ${fmt(sig(Math.sin(rad(rShown)), 3))} = ${fmt(sig(nCalc, 3))}.`)
        ]
      };
    }
    if (difficulty === "medium") {
      return {
        stem: `The refractive index of ${mat} is ${n}. A ray of light enters it from air with an angle of incidence of ${p.i}°.`,
        parts: [
          calc("a", "(a)", "Calculate the angle of refraction.", { label: "Angle of refraction:", answer: qty(r, ["°"], { sf: 2, pot: false }), errors: [{ match: qty(p.i / n, ["°"], { sf: 2, pot: false }), feedback: "Divide sin i by n, then use inverse sine." }].filter((e) => Math.abs(e.match.value - r) > 1.5) }, 3, [`M1 for sin r = sin ${p.i}° ÷ ${n}`, `M1 for sin r = ${fmt(sig(Math.sin(rad(p.i)) / n, 3))}`, `A1 for ${fmt(sig(r, 3))}°`], `sin r = sin ${p.i}° ÷ ${n} = ${fmt(sig(Math.sin(rad(p.i)) / n, 3))}, so r = ${fmt(sig(r, 3))}°.`),
          pickOne("b", "(b)", "Why is the angle of refraction smaller than the angle of incidence?", `light travels more slowly in ${mat} than in air`, [[`light travels faster in ${mat} than in air`, "Light is slower in a denser material."], ["some light is reflected", "Reflection doesn't change the refracted angle."], [`${mat} absorbs some of the light`, "Absorption doesn't change the direction."]], "Light slows down entering a material with a larger refractive index, so it bends towards the normal.")
        ]
      };
    }
    const r2 = rShown;
    const i2 = deg(Math.asin(Math.min(0.999, n * Math.sin(rad(r2)))));
    return {
      stem: `A ray of light passes from air into a block of ${mat}. Inside the block the angle of refraction is ${r2}°. The refractive index of ${mat} is ${n}.`,
      parts: [
        formulaPart("a", "(a)", "refraction"),
        calc("b", "(b)", "Calculate the angle of incidence in the air.", { label: "Angle of incidence:", answer: qty(i2, ["°"], { sf: 2, pot: false }), errors: [{ match: qty(deg(Math.asin(Math.sin(rad(r2)) / n)), ["°"], { sf: 2, pot: false }), feedback: "sin i = n × sin r." }].filter((e) => Math.abs(e.match.value - i2) > 1.5) }, 3, [`M1 for sin i = ${n} × sin ${r2}°`, `M1 for sin i = ${fmt(sig(n * Math.sin(rad(r2)), 3))}`, `A1 for ${fmt(sig(i2, 3))}°`], `sin i = n × sin r = ${n} × sin ${r2}° = ${fmt(sig(n * Math.sin(rad(r2)), 3))}, so i = ${fmt(sig(i2, 3))}°.`),
        calc("c", "(c)", `Light travels at \\(3.0 \\times 10^{8}\\) m/s in air. Use speed in ${mat} = speed in air ÷ refractive index to find the speed of light in ${mat}.`, { label: "Speed:", answer: qty(3e8 / n, ["m/s"], { sf: 2 }), errors: errors(3e8 / n, ["m/s"], [[3e8 * n, "Divide by the refractive index."]]) }, 2, [`M1 for \\(3.0 \\times 10^{8} \\div ${n}\\)`, `A1 for \\(${fmt(sig(3 / n, 3))} \\times 10^{8}\\) m/s`], `v = \\(3.0 \\times 10^{8} \\div ${n} = ${fmt(sig(3 / n, 3))} \\times 10^{8}\\) m/s.`)
      ]
    };
  },
  accept: (p) => { const n = MATS[p.m][1]; const r = Math.round(deg(Math.asin(Math.sin(rad(p.i)) / n))); return r >= 8 && n * Math.sin(rad(r)) < 0.97; }
};

// ---------------------------------------------------------------------------
// LI4 · Critical angle and total internal reflection
// ---------------------------------------------------------------------------

type LI4 = { m: number; d: number; v: number };

export const li4: Pattern<LI4> = {
  pick(rng) {
    return { m: rng.int(0, 5), d: rng.int(3, 20), v: rng.int(0, 2) };
  },
  build(p, difficulty): QuestionContent {
    // blocks and fibres are glass or perspex; diamond and water only in the plain calculation
    const [mat, n] = difficulty === "easy" ? MATS[p.m] : difficulty === "medium" ? MATS[[0, 2, 4, 5][p.m % 4]] : MATS[[0, 4, 5][p.m % 3]];
    const c = deg(Math.asin(1 / n));
    const tir: Point[] = [
      { id: "denser", text: `The light must be travelling from the denser material (${mat}) towards the less dense one (air)`, accept: [["denser|dense|higher refractive|greater refractive|larger refractive|inside the|from the " + mat + "|from " + mat + "|from the glass|from glass|from the block|from the perspex|from perspex|from the fibre", "air|less dense|lower|into|towards|boundary|surface|leav*"], ["from " + mat + " to air|from " + mat + " into air|from the " + mat + " into the air|from the " + mat + " to the air|leaving the " + mat]], reject: [["from air into|from air to|from the air into|entering the " + mat + "|enters the " + mat]] },
      { id: "greater", text: "The angle of incidence must be greater than the critical angle", accept: [["angle of incidence|incident angle|angle", "greater|bigger|larger|more|exceeds|above|over"]], reject: [["less than the critical|smaller than the critical|lower than the critical|below the critical|greater than 90|bigger than 90|more than 90"]] },
      { id: "all", text: "Then all the light is reflected back into the material", accept: [["all|total*|completely|whole|100", "reflect*"], ["no light", "escape*|leaves|refract*|out"]] }
    ];
    if (difficulty === "easy") {
      return {
        stem: `The refractive index of ${mat} is ${n}.`,
        parts: [
          formulaPart("a", "(a)", "critical"),
          calc("b", "(b)", `Calculate the critical angle for ${mat}.`, { label: "Critical angle:", answer: qty(c, ["°"], { sf: 2, pot: false }), errors: [] }, 2, [`M1 for sin c = 1 ÷ ${n}`, `A1 for ${fmt(sig(c, 3))}°`], `sin c = 1 ÷ ${n} = ${fmt(sig(1 / n, 3))}, so c = ${fmt(sig(c, 3))}°.`),
          pickOne("c", "(c)", `A ray inside the ${mat} meets the surface at ${Math.round(c) + p.d}° to the normal. What happens?`, "it is totally internally reflected", [["it refracts out into the air", "The angle is bigger than the critical angle."], ["it passes straight out without bending", "It only goes straight through along the normal."]], `${Math.round(c) + p.d}° is greater than the critical angle (${fmt(sig(c, 3))}°), so all the light is reflected.`)
        ]
      };
    }
    if (difficulty === "medium") {
      const cm = Math.round(c) + (p.d % 3) - 1;
      const nm = 1 / Math.sin(rad(cm));
      const how = ["shining a ray box into a semicircular block", "using a laser and a semicircular block on a protractor sheet", "aiming a ray at the curved side of a half-round block"][p.v];
      return {
        stem: `By ${how}, a student finds that the critical angle for ${mat} is ${cm}°.`,
        parts: [
          calc("a", "(a)", `Calculate the refractive index of the ${mat}.`, { label: "Refractive index:", answer: plain(nm, 2), errors: [{ match: plain(Math.sin(rad(cm)), 2), feedback: "n = 1 ÷ sin c." }] }, 2, [`M1 for n = 1 ÷ sin ${cm}°`, `A1 for ${fmt(sig(nm, 3))}`], `n = 1 ÷ sin ${cm}° = 1 ÷ ${fmt(sig(Math.sin(rad(cm)), 3))} = ${fmt(sig(nm, 3))}.`),
          explain("b", "(b)", "State the conditions needed for total internal reflection.", tir.slice(0, 2), 2, "The light must go from the denser material towards the less dense one, at an angle of incidence greater than the critical angle."),
          [
            pickOne("c", "(c)", "When the angle of incidence equals the critical angle, where does the refracted ray go?", "along the boundary (at 90° to the normal)", [["straight back along the normal", "At the critical angle the angle of refraction is 90°."], ["into the air at 45°", "At the critical angle the angle of refraction is 90°."]], "At the critical angle the refracted ray grazes the surface: the angle of refraction is 90°."),
            pickOne("c", "(c)", "Which device uses total internal reflection?", "an optical fibre", [["a plane mirror", "A mirror reflects from a silvered surface, not by TIR."], ["a convex lens", "A lens refracts light."], ["a loudspeaker", "That uses the motor effect."]], "Optical fibres (and prisms in periscopes) use total internal reflection."),
            pickOne("c", "(c)", "Why is the curved side of a semicircular block used for the ray to enter?", "a ray aimed at the centre meets the curved side along the normal, so it doesn't bend there", [["it makes the ray brighter", "It's about avoiding refraction at the curved side."], ["the curved side reflects all the light", "Light enters through it."]], "Aimed at the centre, the ray enters along a radius (the normal), so it only refracts at the flat side.")
          ][(p.d + p.v) % 3]
        ]
      };
    }
    const use = ["an optical fibre carrying a signal", "an endoscope used to see inside the body", "a fibre-optic decoration lamp"][p.v];
    return {
      stem: `In ${use}, light travels along a thin fibre of ${mat}. The critical angle for the ${mat} is ${fmt(sig(c, 2))}°.`,
      parts: [
        explain("a", "(a)", "Explain why the light stays inside the fibre, even when the fibre bends gently.", tir, 3, "Light goes from glass towards air, hitting the surface at more than the critical angle each time, so all of it is reflected back in (total internal reflection)."),
        pickOne("b", "(b)", "The fibre is bent very sharply. Why might some light escape?", "the angle of incidence becomes less than the critical angle", [["the light speeds up", "The speed in glass doesn't change."], ["the angle of incidence becomes greater than the critical angle", "That would keep the light in."], ["the glass absorbs all the light", "Escape at a bend is about the angle."]], "At a sharp bend the angle of incidence can fall below the critical angle, so some light refracts out."),
        pickOne("c", "(c)", "Glass with a larger refractive index is used instead. What happens to the critical angle?", "it is smaller", [["it is larger", "sin c = 1/n: a bigger n gives a smaller c."], ["it stays the same", "The critical angle depends on n."]], "sin c = 1/n, so a larger n gives a smaller critical angle.")
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// LI6 · Refraction practical
// ---------------------------------------------------------------------------

type LI6 = { m: number; is: number[] };

export const li6: Pattern<LI6> = {
  pick(rng) {
    const a = rng.int(15, 40);
    const step = rng.int(6, 15);
    return { m: rng.int(0, 2), is: [a, a + step, a + 2 * step] };
  },
  build(p): QuestionContent {
    const [mat, n0] = [["glass", 1.5], ["perspex", 1.49], ["crown glass", 1.52]][p.m] as [string, number];
    const rs = p.is.map((i) => Math.round(deg(Math.asin(Math.sin(rad(i)) / n0))));
    const ns = p.is.map((i, k) => Math.sin(rad(i)) / Math.sin(rad(rs[k])));
    const mean = ns.reduce((a, b) => a + b, 0) / 3;
    const method: Point[] = [
      { id: "trace", text: "Put the block on paper and draw round it", accept: [["draw|trace|outline|mark", "round|around|outline|block|edges"]] },
      { id: "normal", text: "Draw a normal at the point where the ray enters", accept: [["normal"]] },
      { id: "ray", text: "Shine a ray from a ray box at the block and mark the ray going in and coming out (with crosses or pins)", accept: [["ray box|ray|light|pins|laser", "mark*|cross*|dots|draw|trace|pins|shine|aim"]] },
      { id: "join", text: "Remove the block and join the points to draw the ray through the block", accept: [["remove|take away|lift|join|connect", "block|points|crosses|dots|ray|line"]] },
      { id: "measure", text: "Measure the angles of incidence and refraction from the normal with a protractor", accept: [["protractor|measure", "angle*"]] },
      { id: "repeat", text: "Repeat for several angles of incidence, calculate n = sin i ÷ sin r each time and find the mean", accept: [["repeat*|several|different angles|range of angles|mean|average|more angles"]] }
    ];
    return {
      stem: `A student investigates the refractive index of a ${mat} block. Their results: i = ${p.is[0]}°, r = ${rs[0]}°; i = ${p.is[1]}°, r = ${rs[1]}°; i = ${p.is[2]}°, r = ${rs[2]}°.`,
      parts: [
        explain("a", "(a)", "Describe how the student could take these measurements.", method, 5, "Draw round the block, draw a normal, mark the ray in and out with a ray box, remove the block and join up, measure i and r with a protractor, and repeat for other angles."),
        calc("b", "(b)", "Use all three results to find the mean refractive index of the block.", { label: "Mean refractive index:", answer: plain(mean, 2), errors: [] }, 3, [`M1 for any one value of sin i ÷ sin r (e.g. ${fmt(sig(ns[0], 3))})`, "M1 for all three values and their mean", `A1 for ${fmt(sig(mean, 3))}`], `n values: ${ns.map((x) => fmt(sig(x, 3))).join(", ")}; mean = ${fmt(sig(mean, 3))}.`)
      ]
    };
  }
};
