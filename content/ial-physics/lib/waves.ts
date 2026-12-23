// Wave properties (pattern catalogue: content/ial-physics/analysis/patterns/wave-properties.md). Unit 2, spec 2A.
// Traces and wave graphs are described in words (divisions, peaks); sketching a wave needs M-9.
import type { QuestionContent } from "@/features/content/template";
import { calc, cap, errors, explain, fmt, lettered, pickOne, pr, qty, sig, tied, type Pattern, type Point } from "./common";

const MS = ["m s⁻¹", "m/s"];
const HZ = ["Hz", "s⁻¹"];

// ---------------------------------------------------------------------------
// WP1 · Wave quantities, v = fλ and oscilloscope traces
// ---------------------------------------------------------------------------

const WAVES = [
  { what: "A sound wave in air", v: [330, 345], f: [200, 4000] },
  { what: "A water wave in a ripple tank", v: [0.15, 0.4], f: [4, 20] },
  { what: "A wave on a stretched rope", v: [8, 30], f: [2, 12] },
  { what: "An ultrasound wave in soft tissue", v: [1500, 1600], f: [1e6, 5e6] }
];

type WP1 = { w: number; v: number; f: number; div: number; tb: number; n: number; k: number };

export const wp1: Pattern<WP1> = {
  pick(rng) {
    const w = rng.int(0, WAVES.length - 1);
    const c = WAVES[w];
    const v = sig(c.v[0] + (c.v[1] - c.v[0]) * rng.next(), 3);
    const f = sig(c.f[0] + (c.f[1] - c.f[0]) * rng.next(), 2);
    return { w, v, f, div: rng.int(2, 8), tb: [0.1, 0.2, 0.5, 1, 2, 5][rng.int(0, 5)], n: rng.int(2, 4), k: rng.int(0, 1) };
  },
  build(p, difficulty): QuestionContent {
    const c = WAVES[p.w];
    if (difficulty === "easy") {
      const lam = p.v / p.f;
      return {
        stem: `${c.what} has a frequency of ${fmt(p.f)} Hz and travels at ${fmt(p.v)} m s⁻¹.`,
        parts: [
          calc("a", "(a)", "Calculate its wavelength.", { label: "Wavelength:", answer: qty(lam, ["m"], { sf: 2 }), errors: errors(lam, ["m"], [[p.v * p.f, "v = fλ, so λ = v ÷ f."], [p.f / p.v, "λ = v ÷ f: speed on top."]]) }, 2, ["M1 v = fλ", `A1 ${pr(lam, 2)} m`], `λ = v ÷ f = ${fmt(p.v)} ÷ ${fmt(p.f)} = ${fmt(sig(lam, 3))} m.`),
          calc("b", "(b)", "Calculate its period.", { label: "Period:", answer: qty(1 / p.f, ["s"], { sf: 2 }), errors: errors(1 / p.f, ["s"], [[p.f, "T = 1/f."]]) }, 1, [`B1 ${pr(1 / p.f, 2)} s`], `T = 1 ÷ ${fmt(p.f)} = ${fmt(sig(1 / p.f, 3))} s.`)
        ]
      };
    }
    // oscilloscope: one complete cycle covers `div` divisions at `tb` ms per division
    const T = (p.div * p.tb) / 1000;
    const f = 1 / T;
    const stem = `A microphone connected to an oscilloscope picks up a sound wave. The time base is set to ${fmt(p.tb)} ms per division, and one complete cycle of the trace covers ${p.div} divisions. The speed of sound in air is 340 m s⁻¹.`;
    const freq = calc("a", "(a)", "Calculate the frequency of the sound.", { label: "Frequency:", answer: qty(f, HZ, { sf: 2 }), errors: errors(f, HZ, [[1 / (p.div * p.tb), "Change ms to s: the period is in seconds."], [1000 / p.tb, "The period is the time for a whole cycle: multiply the divisions by the time base."]]) }, 3, ["M1 period = divisions × time base", "M1 f = 1/T", `A1 ${pr(f, 2)} Hz`], `T = ${p.div} × ${fmt(p.tb)} ms = ${fmt(sig(T * 1000, 3))} ms = ${fmt(sig(T, 3))} s. f = 1 ÷ ${fmt(sig(T, 3))} = ${fmt(sig(f, 3))} Hz.`);
    const wl = calc("b", "(b)", "Calculate the wavelength of the sound in air.", { label: "Wavelength:", answer: qty(340 / f, ["m"], { sf: 2 }), errors: errors(340 / f, ["m"], [[340 * f, "λ = v ÷ f."]]) }, 2, ["M1 λ = v/f", `A1 ${pr(340 / f, 2)} m`], `λ = 340 ÷ ${fmt(sig(f, 3))} = ${fmt(sig(340 / f, 3))} m.`);
    if (difficulty === "medium") return { stem, parts: [freq, pickOne("b", "(b)", "The time base setting is changed to a larger number of ms per division. What happens to the trace of the same sound?", "More cycles fit on the screen, each covering fewer divisions.", [["Fewer cycles fit on the screen, each covering more divisions.", "Each division now represents more time, so a cycle covers fewer divisions."], ["The trace becomes taller.", "The height depends on the volts per division (and the loudness), not the time base."]], "With more time per division, the same period covers fewer divisions, so more cycles appear.")] };
    return { stem, parts: [freq, wl, pickOne("c", "(c)", `The loudness is increased but the pitch is unchanged. Which feature of the trace changes?`, "The height of the peaks (amplitude)", [["The number of divisions for one cycle", "That would change the frequency (pitch)."], ["The time base", "The time base is a setting on the oscilloscope, not a feature of the wave."]], "Loudness depends on amplitude; pitch on frequency.")] };
  }
};

// ---------------------------------------------------------------------------
// WP2 · Longitudinal and transverse waves
// ---------------------------------------------------------------------------

// A wave type followed (after a few linking words) by the other type's direction: the swapped answer.
const LINKS = ["", "the particles", "particles", "the particles vibrate", "the particles oscillate", "the particles move", "particles vibrate", "particles oscillate", "particles move", "the oscillations are", "oscillations are", "the vibrations are", "vibrations are", "they vibrate", "they oscillate", "they move", "it vibrates", "it oscillates", "vibrate", "oscillate", "vibrates", "oscillates", "are", "is", "the particles are", "particles are", "has oscillations", "have oscillations"];
const swapped = (nouns: string[], dirs: string[]) => nouns.flatMap((n) => LINKS.flatMap((l) => dirs.map((d) => [n, l, d].filter(Boolean).join(" ")))).join("|");
const PERP = ["perpendicular", "at right angles", "at 90"];
const PARA = ["parallel", "along the direction", "in the same direction"];
const SWAP = [[`${swapped(["longitudinal", "longitudinal wave", "longitudinal waves"], PERP)}|${swapped(["transverse", "transverse wave", "transverse waves"], PARA)}`]];

export const LONG_TRANS: Point[] = [
  { id: "long", text: "In a longitudinal wave the particles oscillate parallel to the direction of energy transfer (wave travel)", accept: [["longitudinal", "parallel|same direction as|along the direction|in line with|back and forth along|backwards and forwards along"]], reject: SWAP },
  { id: "trans", text: "In a transverse wave the oscillations are perpendicular to the direction of energy transfer (wave travel)", accept: [["transverse", "perpendicular|right angles|90"]], reject: SWAP }
];

export const COMPRESSION: Point[] = [
  { id: "close", text: "At a compression the air particles are closest together", accept: [["compression*", "close|closer|closest|together|bunched|squashed|crowded|dense|denser"]], reject: [["compressions are far apart|compression the particles are far apart|compression, the particles are far apart|compression the particles are spread out|compressions are spread out|rarefactions are close|rarefaction the particles are close|rarefaction, the particles are close"]] },
  { id: "pressure", text: "The pressure there is highest (a rarefaction has the lowest pressure)", accept: [["compression*", `${tied(["pressure"], "up")}|highest pressure|maximum pressure|high pressure|pressure is high|pressure is maximum|pressure is highest|pressure is at a maximum`], ["rarefaction*", "lowest pressure|low pressure|minimum pressure|pressure is low|pressure is lowest|pressure is minimum|less pressure|lower pressure"]], reject: [["compression the pressure is low|compression, the pressure is low|compressions have low pressure|compression has low pressure|compression has the lowest|compressions have the lowest|rarefaction has the highest|rarefactions have the highest|rarefactions have high pressure|rarefaction has high pressure|rarefaction the pressure is high|rarefaction, the pressure is high"]] }
];

type WP2 = { k: number; f: number };

export const wp2: Pattern<WP2> = {
  pick(rng) {
    return { k: rng.int(0, 3), f: rng.int(15, 250) * 10 };
  },
  build(p, difficulty): QuestionContent {
    const trans = ["light", "a wave on a guitar string", "microwaves", "a ripple on a pond"][p.k];
    const which = pickOne("a", "(a)", "Which of these is a transverse wave?", trans, [["sound in air", "Sound is longitudinal: the air particles oscillate along the direction of travel."], ["an ultrasound pulse in water", "Ultrasound is sound: longitudinal."], ["a compression pulse along a slinky", "Pushing a slinky along its length makes a longitudinal wave."]], `${cap(trans)} ${trans === "microwaves" ? "are" : "is"} transverse: ${trans === "microwaves" ? "their" : "its"} oscillations are perpendicular to the direction of travel.`);
    const polar = pickOne("b", "(b)", "Which kind of wave can be polarised?", "Transverse waves only", [["Longitudinal waves only", "Longitudinal oscillations are already along the direction of travel; there is no plane to select."], ["Both transverse and longitudinal waves", "Only transverse waves have oscillations in different planes that can be filtered."]], "Polarisation restricts oscillations to one plane, which only makes sense for transverse waves.");
    if (difficulty === "easy") return { stem: "Waves are either transverse or longitudinal.", parts: [which, polar] };
    const diff = explain("b", "(b)", "Describe the difference between a longitudinal wave and a transverse wave.", LONG_TRANS, 2, "In a longitudinal wave the particles oscillate parallel to the direction in which the wave transfers energy. In a transverse wave the oscillations are perpendicular to that direction.");
    if (difficulty === "medium") return { stem: "Waves are either transverse or longitudinal.", parts: [which, diff] };
    const lam = 340 / p.f;
    const gapPart = calc("d", "(d)", `The loudspeaker gives out a note of frequency ${p.f} Hz. The speed of sound in air is 340 m s⁻¹. Calculate the distance between the centres of neighbouring compressions.`, { label: "Distance:", answer: qty(lam, ["m"], { sf: 2 }), errors: errors(lam, ["m"], [[lam / 2, "Neighbouring compressions are one whole wavelength apart."], [340 * p.f, "λ = v/f."]]) }, 2, ["M1 λ = v/f", `A1 ${pr(lam, 2)} m`], `Neighbouring compressions are one wavelength apart: λ = 340 ÷ ${p.f} = ${fmt(sig(lam, 3))} m.`);
    return { stem: "A loudspeaker sends a sound wave through the air.", parts: lettered([gapPart, diff, explain("b", "(b)", "Describe the air at a compression of the sound wave, compared with a rarefaction.", COMPRESSION, 2, "At a compression the air particles are closest together, so the pressure is highest. At a rarefaction they are furthest apart, and the pressure is lowest."), polar]) };
  }
};

// ---------------------------------------------------------------------------
// WP3 · Graphs of waves and phase
// ---------------------------------------------------------------------------

type WP3 = { A: number; lam: number; dx: number; k: number };

export const wp3: Pattern<WP3> = {
  pick(rng) {
    return { A: rng.int(5, 40) / 10, lam: rng.int(4, 16) * 10, dx: [1 / 4, 1 / 2, 3 / 4, 1, 1 / 8, 3 / 8][rng.int(0, 5)], k: rng.int(0, 1) };
  },
  build(q, difficulty): QuestionContent {
    // the hard question asks separately for antiphase, so its phase part never uses half a wavelength
    const p = difficulty === "hard" && q.dx === 1 / 2 ? { ...q, dx: 3 / 4 } : q;
    const stem = `A displacement–distance graph for a transverse wave on a string is a sine curve. The highest crests are ${fmt(p.A)} cm above the undisturbed position and the lowest troughs ${fmt(p.A)} cm below it. Neighbouring crests are ${p.lam} cm apart.`;
    const amp = calc("a", "(a)", "State the amplitude of the wave.", { label: "Amplitude:", answer: qty(p.A, ["cm"], { sf: 2 }), errors: errors(p.A, ["cm"], [[2 * p.A, "Amplitude is measured from the undisturbed position to a crest, not from crest to trough."]]) }, 1, [`B1 ${pr(p.A, 2)} cm`], `The amplitude is the maximum displacement from the undisturbed position: ${fmt(p.A)} cm.`);
    const wl = calc("b", "(b)", "State the wavelength of the wave.", { label: "Wavelength:", answer: qty(p.lam, ["cm"], { sf: 2 }), errors: errors(p.lam, ["cm"], [[p.lam / 2, "One wavelength is crest to crest, not crest to trough."]]) }, 1, [`B1 ${p.lam} cm`], `Wavelength = crest-to-crest distance = ${p.lam} cm.`);
    if (difficulty === "easy") return { stem, parts: [amp, wl] };
    const deg = p.dx * 360;
    const phase = calc("c", "(c)", `Two points on the string are ${fmt(sig(p.dx * p.lam, 3))} cm apart along the direction of travel. Calculate the phase difference between them in radians.`, { label: "Phase difference (rad):", answer: qty(p.dx * 2 * Math.PI, ["rad"], { sf: 2 }), errors: errors(p.dx * 2 * Math.PI, ["rad"], [[deg, "Give the answer in radians: 2π rad is one whole wavelength."], [p.dx * Math.PI, "One wavelength is 2π rad, not π rad."]]) }, 2, ["M1 phase difference = (distance ÷ λ) × 2π", `A1 ${pr(p.dx * 2 * Math.PI, 2)} rad`], `${fmt(sig(p.dx * p.lam, 3))} ÷ ${p.lam} = ${fmt(p.dx)} of a wavelength, so the phase difference = ${fmt(p.dx)} × 2π = ${fmt(sig(p.dx * 2 * Math.PI, 3))} rad (${fmt(sig(deg, 3))}°).`);
    if (difficulty === "medium") return { stem, parts: lettered([wl, phase]) };
    return {
      stem,
      parts: [
        amp,
        phase,
        pickOne("b", "(b)", "Two points on the wave are in antiphase. How far apart are they, at the least?", `${fmt(p.lam / 2)} cm`, [[`${p.lam} cm`, "Points one wavelength apart are in phase."], [`${fmt(p.lam / 4)} cm`, "A quarter wavelength gives a phase difference of π/2."]], `Antiphase means a phase difference of π rad: half a wavelength, ${fmt(p.lam / 2)} cm.`)
      ].map((x, i) => ({ ...x, id: "abc"[i], label: `(${"abc"[i]})` }))
    };
  }
};
