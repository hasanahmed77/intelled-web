// Properties of waves (pattern catalogue: content/physics/analysis/patterns/waves.md). Spec 3A–3C, both papers.
// Not asked: measuring amplitude or wavelength on a drawn wave (WV2: C-6) and drawing reflected
// wavefronts (WV5: M-9); values are given in words.
import type { QuestionContent } from "@/features/content/template";
import { fmt, formulaPart, plain, qty, sig, type Pattern, type Point } from "./common";
import { calc, cap, errors, explain, matchUp, pickOne, tickOne } from "./parts";

// ---------------------------------------------------------------------------
// WV1 · Describing waves
// ---------------------------------------------------------------------------

const KINDS: Array<[string, string]> = [
  ["sound waves in air", "longitudinal"], ["light", "transverse"], ["ripples on a pond", "transverse"], ["radio waves", "transverse"],
  ["a slinky spring pushed and pulled along its length", "longitudinal"], ["a rope flicked up and down", "transverse"], ["ultrasound in the body", "longitudinal"], ["microwaves", "transverse"], ["P-waves from an earthquake", "longitudinal"]
];
const TERMS: Array<[string, string]> = [
  ["amplitude", "the largest distance a point moves from its rest position"],
  ["wavelength", "the distance from one point on a wave to the same point on the next wave"],
  ["frequency", "the number of waves passing a point each second"],
  ["time period", "the time for one complete wave to pass a point"],
  ["wavefront", "a line joining points on a wave that are at the same stage of their vibration"]
];

const TRANSVERSE: Point = {
  id: "transverse",
  text: "In a transverse wave the oscillations are perpendicular (at right angles) to the direction of energy transfer",
  accept: [["transverse", "perpendicular|right angle*|90"]],
  reject: [["transverse waves vibrate parallel|transverse waves oscillate parallel|transverse waves are parallel|transverse is parallel|transverse are parallel|transverse oscillations are parallel|transverse vibrations are parallel|transverse waves move parallel|transverse particles move parallel|transverse particles vibrate parallel|transverse waves vibrate in the same direction|transverse waves oscillate in the same direction|transverse waves are in the same direction|transverse is in the same direction|transverse are in the same direction|transverse oscillations are in the same direction|transverse vibrations are in the same direction|transverse waves move in the same direction|transverse particles move in the same direction|transverse particles vibrate in the same direction"]]
};
const LONGITUDINAL: Point = {
  id: "longitudinal",
  text: "In a longitudinal wave the oscillations are parallel to the direction of energy transfer",
  accept: [["longitudinal", "parallel|same direction|along the direction|back and forth along|same way"]],
  reject: [["longitudinal waves vibrate perpendicular|longitudinal waves oscillate perpendicular|longitudinal waves are perpendicular|longitudinal is perpendicular|longitudinal are perpendicular|longitudinal oscillations are perpendicular|longitudinal vibrations are perpendicular|longitudinal waves move perpendicular|longitudinal particles move perpendicular|longitudinal particles vibrate perpendicular|longitudinal waves vibrate at right angles|longitudinal waves oscillate at right angles|longitudinal waves are at right angles|longitudinal is at right angles|longitudinal are at right angles|longitudinal oscillations are at right angles|longitudinal vibrations are at right angles|longitudinal waves move at right angles|longitudinal particles move at right angles|longitudinal particles vibrate at right angles"]]
};

type WV1 = { rows: number[]; terms: number[]; t: number };

export const wv1: Pattern<WV1> = {
  pick(rng) {
    const lon = rng.shuffle([0, 4, 6, 8]).slice(0, 2);
    const tra = rng.shuffle([1, 2, 3, 5, 7]).slice(0, 2);
    return { rows: rng.shuffle([...lon, ...tra]), terms: rng.shuffle([0, 1, 2, 3, 4]).slice(0, 4), t: rng.int(0, 4) };
  },
  build(p, difficulty): QuestionContent {
    const table = tickOne("a", "(a)", "Is each wave transverse or longitudinal? Tick one box in each row.", ["transverse", "longitudinal"], p.rows.map((i) => KINDS[i]), 2, "Sound, ultrasound, P-waves and push-pull waves on a spring are longitudinal. Light, all electromagnetic waves, ripples and waves on a rope are transverse.");
    const terms = matchUp("b", "(b)", "Match each word to its meaning.", p.terms.map((i) => TERMS[i]), 3, "Amplitude is the maximum displacement, wavelength is one whole wave's length, frequency is waves per second, the period is the time for one wave, and a wavefront joins points at the same stage.");
    if (difficulty === "easy") {
      return {
        stem: "Waves can be transverse or longitudinal.",
        parts: [
          table,
          pickOne("b", "(b)", "What do all waves transfer from one place to another?", "energy (and information), but not matter", [["matter, but not energy", "The material only vibrates about a fixed position; it doesn't travel with the wave."], ["both matter and energy", "Matter is not carried along by a wave."], ["only air particles", "Light and radio waves travel through a vacuum."]], "Waves transfer energy and information without transferring matter.")
        ]
      };
    }
    if (difficulty === "medium") {
      return {
        stem: `A student describes ${["sound", "a water wave", "a wave on a slinky", "a light wave", "a seismic wave"][p.t]}.`,
        parts: [
          { ...terms, id: "a", label: "(a)" },
          explain("b", "(b)", "Describe the difference between transverse and longitudinal waves.", [TRANSVERSE, LONGITUDINAL], 2, "Transverse: oscillations at right angles to the direction of energy transfer. Longitudinal: oscillations parallel to it.")
        ]
      };
    }
    const SHORT = ["sound", "light", "ripples", "radio", "slinky", "rope", "ultrasound", "microwaves", "earthquake"];
    const li = p.rows.find((i) => KINDS[i][1] === "longitudinal")!;
    const ti = p.rows.find((i) => KINDS[i][1] === "transverse")!;
    const [lon, tra, ls, ts] = [KINDS[li][0], KINDS[ti][0], SHORT[li], SHORT[ti]];
    const is = (w: string, k: string) => [`${w} is ${k}`, `${w} are ${k}`, `${w} waves are ${k}`, `${w} wave is ${k}`, `${w} is a ${k}`, `${w} are ${k} waves`].join("|");
    return {
      stem: `Two examples of waves are ${lon} and ${tra}.`,
      parts: [
        explain("a", "(a)", `Compare how the two waves move. Name the type of each.`, [
          { id: "named", text: `${cap(lon)}: longitudinal. ${cap(tra)}: transverse`, accept: [[ls, "longitudinal"], [ts, "transverse"]], reject: [[is(ls, "transverse")], [is(ts, "longitudinal")]] },
          TRANSVERSE,
          LONGITUDINAL,
          { id: "matter", text: "Both transfer energy without transferring matter", accept: [["energy|information"]], reject: [["transfer matter|transfers matter|carry matter|carries matter|matter moves with"]] }
        ], 4, "Longitudinal waves oscillate parallel to the direction of energy transfer; transverse waves oscillate at right angles to it. Both transfer energy, not matter."),
        terms
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// WV3 · v = fλ and f = 1/T
// ---------------------------------------------------------------------------

const MEDIA = [
  { what: "A water wave in a ripple tank", f: [4, 12], lam: [1.5, 4], unitL: "cm", sc: 0.01 },
  { what: "A wave on a long rope", f: [2, 6], lam: [0.8, 3], unitL: "m", sc: 1 },
  { what: "An ocean wave", f: [0.1, 0.4], lam: [20, 90], unitL: "m", sc: 1 },
  { what: "A sound wave in air", f: [200, 2000], lam: [0.17, 1.7], unitL: "m", sc: 1 }
];
const EM = [
  { what: "A radio station", f: [88, 108], unit: "MHz", mult: 1e6 },
  { what: "A microwave oven", f: [2.4, 2.5], unit: "GHz", mult: 1e9 },
  { what: "A mobile phone mast", f: [0.8, 2.6], unit: "GHz", mult: 1e9 },
  { what: "A long-wave radio transmitter", f: [150, 280], unit: "kHz", mult: 1e3 }
];

type WV3 = { m: number; a: number; b: number; e: number; k: number };

export const wv3: Pattern<WV3> = {
  pick(rng) {
    return { m: rng.int(0, 3), a: rng.int(0, 1000), b: rng.int(0, 1000), e: rng.int(0, 3), k: rng.int(0, 1000) };
  },
  build(p, difficulty): QuestionContent {
    const M = MEDIA[p.m];
    const lerp = ([lo, hi]: number[], t: number, sf: number) => sig(lo + ((hi - lo) * t) / 1000, sf);
    const f = lerp(M.f, p.a, 2);
    const lamShown = lerp(M.lam, p.b, 2);
    const lam = lamShown * M.sc;
    const v = f * lam;
    if (difficulty === "easy") {
      return {
        stem: `${M.what} has a frequency of ${fmt(f)} Hz and a wavelength of ${fmt(lamShown)} ${M.unitL}.`,
        parts: [
          formulaPart("a", "(a)", "wave"),
          calc("b", "(b)", "Calculate the speed of the wave in m/s.", { label: "Speed:", answer: qty(v, ["m/s"], { sf: 2 }), errors: errors(v, ["m/s"], [[f / lam, "Multiply the frequency by the wavelength."], [lam / f, "Multiply the frequency by the wavelength."]]) }, 2, [...(M.sc !== 1 ? [`M1 for ${fmt(lamShown)} cm = ${fmt(lam)} m and \\(${fmt(f)} \\times ${fmt(lam)}\\)`] : [`M1 for \\(${fmt(f)} \\times ${fmt(lam)}\\)`]), `A1 for ${fmt(sig(v, 3))} m/s`], `v = f × λ = ${fmt(f)} × ${fmt(lam)} = ${fmt(sig(v, 3))} m/s.`),
          calc("c", "(c)", "Calculate the time period of the wave.", { label: "Time period:", answer: qty(1 / f, ["s"], { sf: 2 }), errors: errors(1 / f, ["s"], [[f, "The period is 1 ÷ frequency."]]) }, 2, [`M1 for 1 ÷ ${fmt(f)}`, `A1 for ${fmt(sig(1 / f, 3))} s`], `T = 1 ÷ f = 1 ÷ ${fmt(f)} = ${fmt(sig(1 / f, 3))} s.`)
        ]
      };
    }
    const E = EM[p.e];
    const fe = lerp(E.f, p.k, 2);
    const F = fe * E.mult;
    const c = 3e8;
    const L = c / F;
    if (difficulty === "medium") {
      const vS = M.unitL === "cm" ? sig(v * 100, 2) : sig(v, 2);
      const vUnit = M.unitL === "cm" ? "cm/s" : "m/s";
      const lamM = (M.unitL === "cm" ? vS / 100 : vS) / f;
      return {
        stem: `${M.what} travels at ${fmt(vS)} ${vUnit}. Its frequency is ${fmt(f)} Hz.\n${E.what} sends out waves with a frequency of ${fmt(fe)} ${E.unit}. Radio waves and microwaves travel at \\(3.0 \\times 10^{8}\\) m/s.`,
        parts: [
          calc("a", "(a)", "Calculate the wavelength of the first wave in metres.", { label: "Wavelength:", answer: qty(lamM, ["m"], { sf: 2 }), errors: errors(lamM, ["m"], [[vS * f, "Wavelength = speed ÷ frequency."], [f / vS, "Wavelength = speed ÷ frequency."]]) }, 2, [`M1 for ${M.unitL === "cm" ? `${fmt(vS / 100)}` : fmt(vS)} ÷ ${fmt(f)}`, `A1 for ${fmt(sig(lamM, 3))} m (−1 for a power-of-ten error)`], `λ = v ÷ f = ${M.unitL === "cm" ? fmt(vS / 100) : fmt(vS)} ÷ ${fmt(f)} = ${fmt(sig(lamM, 3))} m.`),
          calc("b", "(b)", `Calculate the wavelength of the waves from the ${E.what.replace(/^An? /, "").toLowerCase()}.`, { label: "Wavelength:", answer: qty(L, ["m"], { sf: 2 }), errors: errors(L, ["m"], [[c / fe, `Convert ${E.unit} to Hz first.`], [F / c, "Wavelength = speed ÷ frequency."]]) }, 3, [`M1 for ${fmt(fe)} ${E.unit} = \\(${fmt(fe)} \\times 10^{${Math.log10(E.mult)}}\\) Hz`, `M1 for \\(3.0 \\times 10^{8} \\div (${fmt(fe)} \\times 10^{${Math.log10(E.mult)}})\\)`, `A1 for ${fmt(sig(L, 3))} m (−1 for a power-of-ten error)`], `λ = v ÷ f = \\(3.0 \\times 10^{8} \\div (${fmt(fe)} \\times 10^{${Math.log10(E.mult)}})\\) = ${fmt(sig(L, 3))} m.`)
        ]
      };
    }
    // hard: visible light, nm and standard form
    const nm = 400 + Math.round((p.k / 1000) * 300);
    const fl = c / (nm * 1e-9);
    const T = 1 / fl;
    const colour = nm < 450 ? "violet" : nm < 495 ? "blue" : nm < 570 ? "green" : nm < 590 ? "yellow" : nm < 620 ? "orange" : "red";
    const mant = (x: number) => { const e = Math.floor(Math.log10(x)); return [fmt(sig(x / 10 ** e, 3)), e] as const; };
    const [fm, fe2] = mant(fl);
    const [tm, te] = mant(T);
    return {
      stem: `A laser gives ${colour} light with a wavelength of ${nm} nm. Light travels at \\(3.0 \\times 10^{8}\\) m/s.`,
      parts: [
        formulaPart("a", "(a)", "wave"),
        calc("b", "(b)", "Calculate the frequency of the light.", { label: "Frequency:", answer: qty(fl, ["Hz"], { sf: 2 }), errors: errors(fl, ["Hz"], [[c * nm * 1e-9, "Frequency = speed ÷ wavelength."], [(nm * 1e-9) / c, "Frequency = speed ÷ wavelength."]]) }, 3, [`M1 for ${nm} nm = \\(${nm} \\times 10^{-9}\\) m`, `M1 for \\(3.0 \\times 10^{8} \\div (${nm} \\times 10^{-9})\\)`, `A1 for \\(${fm} \\times 10^{${fe2}}\\) Hz (−1 for a power-of-ten error)`], `f = v ÷ λ = \\(3.0 \\times 10^{8} \\div (${nm} \\times 10^{-9}) = ${fm} \\times 10^{${fe2}}\\) Hz.`),
        calc("c", "(c)", "Calculate the time period of the light wave.", { label: "Time period:", answer: qty(T, ["s"], { sf: 2 }), errors: errors(T, ["s"], [[fl, "The period is 1 ÷ frequency."]]) }, 2, [`M1 for \\(1 \\div (${fm} \\times 10^{${fe2}})\\)`, `A1 for \\(${tm} \\times 10^{${te}}\\) s`], `T = 1 ÷ f = \\(${tm} \\times 10^{${te}}\\) s.`)
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// WV4 · The Doppler effect
// ---------------------------------------------------------------------------

const SOURCES = [
  { thing: "an ambulance with its siren on", who: "the driver" },
  { thing: "a train sounding its horn", who: "the train driver" },
  { thing: "a racing car", who: "the racing driver" },
  { thing: "a motorbike sounding its horn", who: "the rider" },
  { thing: "a police car with its siren on", who: "the police officer driving it" }
];

type WV4 = { s: number; east: boolean; ahead: boolean; r: number; q: number };

export const wv4: Pattern<WV4> = {
  pick(rng) {
    return { s: rng.int(0, 4), east: rng.bool(), ahead: rng.bool(), r: rng.int(0, 2), q: rng.int(0, 2) };
  },
  build(p, difficulty): QuestionContent {
    const S = SOURCES[p.s];
    const dir = p.east ? "east" : "west";
    const back = p.east ? "west" : "east";
    const at = p.ahead ? `to the ${dir} of it, ahead` : `to the ${back} of it, behind`;
    if (difficulty === "easy") {
      return {
        stem: `${cap(S.thing)} moves along a straight road. A diagram of its sound waves shows the wavefronts closer together on the ${dir} side and further apart on the ${back} side.`,
        parts: [
          pickOne("a", "(a)", "Which way is the source moving?", `towards the ${dir}`, [[`towards the ${back}`, "The wavefronts bunch up in front of a moving source."], ["it is not moving", "A still source gives evenly spaced wavefronts."]], "Wavefronts are squashed together in front of a moving source."),
          pickOne("b", "(b)", `A person stands ${at}. Compared with the sound the source gives out, the sound they hear has`, p.ahead ? "a higher frequency (higher pitch)" : "a lower frequency (lower pitch)", [[p.ahead ? "a lower frequency (lower pitch)" : "a higher frequency (higher pitch)", p.ahead ? "In front, the waves are bunched up: shorter wavelength, higher frequency." : "Behind, the waves are spread out: longer wavelength, lower frequency."], ["the same frequency", "The motion changes the wavelength and frequency heard."], ["a faster speed", "The speed of sound in air doesn't depend on the source's motion."]], p.ahead ? "Ahead of the source the wavelength is shorter, so the observed frequency is higher." : "Behind the source the wavelength is longer, so the observed frequency is lower.")
        ]
      };
    }
    const pts: Point[] = p.ahead
      ? [
          { id: "bunch", text: "The source moves towards the listener, so the wavefronts are closer together (bunched up) in front of it", accept: [["closer|bunch*|squash*|compress*|crowd*|nearer together|close together"]], reject: [["further apart|spread out|stretch*"]] },
          { id: "wavelength", text: "so the wavelength is shorter", accept: [["wavelength", "short*|smaller|decrease*|less"]], reject: [["wavelength", "longer|bigger|increase*|larger"]] },
          { id: "frequency", text: "so the frequency heard is higher (higher pitch)", accept: [["frequency|pitch", "high*|increase*|more|greater"]], reject: [["frequency|pitch", "lower|decrease*|less"], ["louder"]] }
        ]
      : [
          { id: "bunch", text: "The source moves away from the listener, so the wavefronts are further apart (spread out) behind it", accept: [["further apart|spread*|stretch*|farther apart|more spaced"]], reject: [["closer|bunch*|squash*|compress*"]] },
          { id: "wavelength", text: "so the wavelength is longer", accept: [["wavelength", "long*|bigger|increase*|larger|greater"]], reject: [["wavelength", "shorter|smaller|decrease*"]] },
          { id: "frequency", text: "so the frequency heard is lower (lower pitch)", accept: [["frequency|pitch", "low*|decrease*|less|deeper|drops"]], reject: [["frequency|pitch", "higher|increase*|more"], ["quieter"]] }
        ];
    if (difficulty === "medium") {
      return {
        stem: `${cap(S.thing)} travels ${dir} along ${["a straight road", "a long straight track", "a flat open street"][p.r]}, past a person standing at the side. The person is ${p.ahead ? `to the ${dir}, so the source is coming towards them` : `to the ${back}, so the source has passed and is moving away`}.`,
        parts: [
          explain("a", "(a)", "Explain why the pitch the person hears is different from the pitch of the source.", pts, 3, p.ahead ? "Approaching: wavefronts bunch up, wavelength shortens, frequency (pitch) heard is higher." : "Moving away: wavefronts spread out, wavelength lengthens, frequency (pitch) heard is lower."),
          [
            pickOne("b", "(b)", "What happens to the speed of the sound waves in the air?", "it stays the same", [["it increases", "The speed of sound depends on the air, not on the source's motion."], ["it decreases", "The speed of sound depends on the air, not on the source's motion."]], "Only the wavelength and frequency heard change; the wave speed in air is unchanged."),
            pickOne("b", "(b)", "Which of these waves also show this effect?", "all waves, including light", [["only sound waves", "Light shows it too (red-shift)."], ["only water waves", "All waves show the Doppler effect."]], "Every kind of wave shows the Doppler effect when the source and observer move relative to each other."),
            pickOne("b", "(b)", "What is the name of this change in observed frequency?", "the Doppler effect", [["refraction", "Refraction is a change of direction at a boundary."], ["reflection", "Reflection is waves bouncing off a surface."], ["diffraction", "Diffraction is spreading through a gap."]], "A change in observed frequency and wavelength due to motion is the Doppler effect.")
          ][p.q]
        ]
      };
    }
    return {
      stem: `${cap(S.thing)} drives ${dir} past a person standing at the roadside. ${cap(S.who)} hears a steady note the whole time.`,
      parts: [
        explain("a", "(a)", `Explain why the person at the roadside hears the pitch change as it passes, and why ${S.who} does not.`, [
          { id: "ahead", text: "As it approaches, the wavefronts are closer together, so the wavelength is shorter and the frequency (pitch) heard is higher", accept: [["approach*|towards|coming|ahead|in front|before", "high*|short*|closer|bunch*|squash*|compress*"]], reject: [["approach*|towards|coming", "lower|longer|further apart|spread"]] },
          { id: "behind", text: "As it moves away, the wavefronts are further apart, so the wavelength is longer and the frequency (pitch) is lower", accept: [["away|behind|passed|leaves|after", "low*|long*|further|spread*|stretch*|drops|deeper"]], reject: [["away|behind|passed", "higher|shorter|closer|bunch"]] },
          { id: "driver", text: `${cap(S.who)} moves with the source, so there is no relative motion`, accept: [["moves with|moving with|travels with|travelling with|same speed|same velocity|relative|not moving relative|stays the same distance|same distance|together|inside"]] },
          { id: "same", text: "so the wavelength and frequency they hear are not changed", accept: [["same|unchanged|constant|steady|doesnt change|does not change|no change|not change|no doppler", "frequency|pitch|wavelength|note"]] }
        ], 4, `Ahead: wavefronts bunch up, higher pitch. Behind: wavefronts spread out, lower pitch. ${cap(S.who)} moves with the source, so there's no relative motion and no change.`),
        pickOne("b", "(b)", "What else can show this effect?", "light from a galaxy moving away from Earth", [["the loudness of a radio in a parked car", "The Doppler effect needs relative motion."], ["the brightness of a fixed lamp", "No motion, no Doppler effect."], ["echoes in an empty hall", "Echoes are reflections; the source isn't moving."]], "All waves show the Doppler effect, including light from moving galaxies (red-shift).")
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// WV5 · Reflection, refraction and wave data
// ---------------------------------------------------------------------------

type WV5 = { f: number; v1: number; r: number; data: number[]; prop: boolean; w: number };

export const wv5: Pattern<WV5> = {
  pick(rng) {
    return { f: rng.int(4, 12), v1: rng.int(20, 40), r: rng.int(45, 75), data: [rng.int(2, 4), rng.int(5, 7), rng.int(8, 10)], prop: rng.bool(), w: rng.int(0, 2) };
  },
  build(p, difficulty): QuestionContent {
    const v2 = Math.round((p.v1 * p.r) / 100);
    const l1 = p.v1 / p.f;
    const l2 = v2 / p.f;
    const boundary = ["deep water into shallow water", "deep water over a shallow sandbank", "the deep end of a ripple tank to the shallow end"][p.w];
    const chain: Point[] = [
      { id: "speed", text: "The waves slow down in shallow water", accept: [["speed|slow*|velocity|faster", "decrease*|slow*|less|lower|smaller|down"]], reject: [["speed up|speeds up|faster|speed increases|speed increase"]] },
      { id: "freq", text: "The frequency stays the same (set by the source)", accept: [["frequency", "same|constant|unchanged|not change|doesnt change|does not change|stays"]] },
      { id: "lambda", text: "so, as v = f λ, the wavelength decreases", accept: [["wavelength", "decrease*|short*|smaller|less|reduce*"], ["wavefronts", "closer"]], reject: [["wavelength", "increase*|longer|bigger"]] }
    ];
    if (difficulty === "medium") {
      return {
        stem: `Water waves of frequency ${p.f} Hz pass from ${boundary}. Their speed changes from ${p.v1} cm/s to ${v2} cm/s.`,
        parts: [
          explain("a", "(a)", "Explain what happens to the wavelength of the waves.", chain, 3, "The waves slow down, the frequency is unchanged, so by v = f λ the wavelength gets shorter."),
          calc("b", "(b)", "Calculate the wavelength in the shallow water.", { label: "Wavelength:", answer: qty(l2 / 100, ["m"], { sf: 2 }), errors: errors(l2 / 100, ["m"], [[l1 / 100, "Use the speed in the shallow water."], [(v2 * p.f) / 100, "Wavelength = speed ÷ frequency."]]) }, 2, [`M1 for ${v2} ÷ ${p.f}`, `A1 for ${fmt(sig(l2, 3))} cm (−1 for a power-of-ten error)`], `λ = v ÷ f = ${v2} ÷ ${p.f} = ${fmt(sig(l2, 3))} cm.`),
          pickOne("c", "(c)", "What happens to waves that meet a vertical wall?", "they are reflected", [["they always stop", "Waves bounce off a wall."], ["they speed up", "Reflection doesn't change the speed."], ["their frequency doubles", "Reflection doesn't change the frequency."]], "All waves can be reflected and refracted.")
        ]
      };
    }
    // hard: test v ∝ λ at a fixed frequency
    const fs = p.f;
    const lams = p.data.map((d) => d / 2 + 0.5);
    const vs = lams.map((l, i) => sig(fs * l * (p.prop ? 1 : 1 + 0.25 * i), 2));
    const k1 = vs[0] / lams[0];
    const k3 = vs[2] / lams[2];
    return {
      stem: `A student makes waves of one frequency in a ripple tank and changes the water depth. Results:\n• wavelength ${fmt(lams[0])} cm, speed ${fmt(vs[0])} cm/s\n• wavelength ${fmt(lams[1])} cm, speed ${fmt(vs[1])} cm/s\n• wavelength ${fmt(lams[2])} cm, speed ${fmt(vs[2])} cm/s\nThe student says the speed is directly proportional to the wavelength.`,
      parts: [
        calc("a", "(a)", "Calculate speed ÷ wavelength for the first result.", { label: "Speed ÷ wavelength:", answer: plain(k1, 2), errors: [] }, 1, [`B1 for ${fmt(sig(k1, 3))}`], `${fmt(vs[0])} ÷ ${fmt(lams[0])} = ${fmt(sig(k1, 3))}.`),
        calc("b", "(b)", "Calculate speed ÷ wavelength for the last result.", { label: "Speed ÷ wavelength:", answer: plain(k3, 2), errors: [] }, 1, [`B1 for ${fmt(sig(k3, 3))}`], `${fmt(vs[2])} ÷ ${fmt(lams[2])} = ${fmt(sig(k3, 3))}.`),
        explain("c", "(c)", "Do the results support the student's statement? Explain your answer.", p.prop
          ? [{ id: "constant", text: "Speed ÷ wavelength is the same (constant) for each result", accept: [["same|constant|equal|unchanged|doesnt change|does not change|always|both"]] }, { id: "yes", text: "so the statement is supported (and the constant is the frequency)", accept: [["support*|correct|right|true|agree*|yes|proportional"]], reject: [["not support*|incorrect|wrong|not proportional|not correct|disagree"]] }]
          : [{ id: "constant", text: "Speed ÷ wavelength is not the same for each result", accept: [["not the same|different|not constant|changes|increases|not equal|varies|goes up"]] }, { id: "yes", text: "so the statement is not supported", accept: [["not support*|incorrect|wrong|not proportional|not correct|disagree|false|not directly proportional|doesnt support|does not support"]] }], 2, p.prop ? `Both give ${fmt(sig(k1, 3))}: the ratio is constant (it equals the frequency), so speed ∝ wavelength.` : "The ratio changes, so speed is not directly proportional to wavelength here."),
        explain("d", "(d)", "Explain why the wavelength changes when the waves move into shallower water.", chain, 3, "The waves slow down, the frequency is unchanged, so by v = f λ the wavelength gets shorter.")
      ]
    };
  }
};
