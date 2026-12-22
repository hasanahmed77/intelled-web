// Sound (pattern catalogue: content/physics/analysis/patterns/sound.md). Spec 3F: 3.23 is on both
// papers (sound-waves); 3.24P–3.29P are Physics-only, so SO1–SO4 are Paper 2 only.
// Not asked: reading or drawing oscilloscope traces (SO2, SO3: C-6, M-9); the trace is described
// in words (squares and timebase).
import type { QuestionContent } from "@/features/content/template";
import { fmt, formulaPart, qty, sig, type Pattern, type Point } from "./common";
import { calc, errors, explain, pickOne, tickOne } from "./parts";

// ---------------------------------------------------------------------------
// Sound waves (3.23): longitudinal, reflected (echoes) and refracted
// ---------------------------------------------------------------------------

const ECHOES = [
  { stem: "A ship's sonar sends a pulse of sound straight down to the sea bed", v: 1500, t: [0.04, 0.6], what: "depth of the sea" },
  { stem: "A fishing boat's echo sounder sends sound down to a shoal of fish", v: 1500, t: [0.02, 0.2], what: "depth of the fish" },
  { stem: "A walker shouts towards a cliff", v: 340, t: [0.8, 3], what: "distance to the cliff" },
  { stem: "A bat makes a click towards a wall in a cave", v: 340, t: [0.01, 0.06], what: "distance to the wall" }
];

type SW = { e: number; k: number; v: number };

export const soundWaves: Pattern<SW> = {
  pick(rng) {
    return { e: rng.int(0, 3), k: rng.int(0, 1000), v: rng.int(0, 2) };
  },
  build(p, difficulty): QuestionContent {
    const E = ECHOES[p.e];
    const t = sig(E.t[0] + ((E.t[1] - E.t[0]) * p.k) / 1000, 2);
    const d = (E.v * t) / 2;
    const echo = calc("b", "(b)", `The echo returns after ${fmt(t)} s. Sound travels at ${E.v} m/s here. Calculate the ${E.what}.`, { label: "Distance:", answer: qty(d, ["m"], { sf: 2 }), errors: errors(d, ["m"], [[E.v * t, "The sound travels there and back: halve the distance."], [E.v / t, "Distance = speed × time."], [2 * E.v * t, "Halve the total distance, don't double it."]]) }, 3, [`M1 for ${E.v} × ${fmt(t)}`, "M1 for ÷ 2 (there and back)", `A1 for ${fmt(sig(d, 3))} m`], `Total distance = ${E.v} × ${fmt(t)} = ${fmt(sig(E.v * t, 3))} m; the sound goes there and back, so the ${E.what} is ${fmt(sig(d, 3))} m.`);
    const kind = pickOne("a", "(a)", "What type of wave is sound?", "longitudinal", [["transverse", "In sound the air particles vibrate parallel to the direction the wave travels."], ["electromagnetic", "Sound needs a medium; it can't travel through a vacuum."]], "Sound is a longitudinal wave: the particles vibrate back and forth along the direction of travel.");
    const echoDef = pickOne("b", "(b)", "What is an echo?", "a reflected sound wave", [["a refracted sound wave", "Refraction is a change of direction as the wave changes speed."], ["a sound that has been made louder", "An echo is usually quieter than the original sound."], ["a sound wave that has stopped", "The sound bounces back."]], "An echo is sound reflected from a surface.");
    const vacuum = pickOne("a", "(a)", "Why can't sound travel through the vacuum of space?", "there are no particles to vibrate", [["it is too cold", "Temperature isn't the reason: sound needs a medium."], ["sound only travels through solids", "Sound travels through solids, liquids and gases."], ["sound is too slow", "Sound needs particles to pass on the vibrations."]], "Sound is a longitudinal wave of vibrating particles, so it needs a medium.");
    const refr = pickOne("c", "(c)", "Sound waves change direction when they pass at an angle into a material where their speed is different. What is this called?", "refraction", [["reflection", "Reflection is bouncing back from a surface."], ["an echo", "An echo is a reflected sound."], ["amplification", "Amplification makes a signal bigger."]], "A change of direction caused by a change of speed is refraction.");
    if (difficulty === "easy") {
      return { stem: `${E.stem}. It hears the echo.`.replace("A walker shouts towards a cliff. It", "A walker shouts towards a cliff. The walker").replace("cave. It", "cave. The bat"), parts: [
        [kind, kind, { ...vacuum, id: "a" }][p.v],
        [echoDef, { ...vacuum, id: "b", label: "(b)" }, echoDef][p.v],
        { ...refr, id: "c", label: "(c)" }
      ] };
    }
    if (difficulty === "medium") {
      return { stem: `${E.stem}.`, parts: [kind, echo] };
    }
    const vib: Point[] = [
      { id: "vibrate", text: "The particles (of air or water) vibrate", accept: [["particle*|molecule*|air|water", "vibrat*|oscillat*|back and forth|backwards and forwards|to and fro"]] },
      { id: "parallel", text: "parallel to the direction the sound travels (the direction of energy transfer)", accept: [["parallel|same direction|along the direction|direction of travel|direction of energy|direction the wave"]], reject: [["perpendicular|right angle*|up and down"]] },
      { id: "compress", text: "making compressions and rarefactions", accept: [["compression*|rarefaction*|squash*|close together|bunch*"]] }
    ];
    return {
      stem: `${E.stem}.`,
      parts: [
        explain("a", "(a)", "Describe how the particles move as the sound passes through them.", vib, 2, "The particles vibrate back and forth parallel to the direction of travel, making compressions and rarefactions."),
        echo,
        pickOne("c", "(c)", `The sound passes into ${["warmer water", "denser rock", "warmer air", "a layer of different water"][p.v]} and changes speed. What happens to its direction?`, "it can change: the sound is refracted", [["it never changes", "A change of speed at a boundary at an angle changes direction."], ["the sound is absorbed completely", "Some is transmitted and refracted."], ["it turns into light", "Sound waves don't become light."]], "Sound waves can be refracted when their speed changes.")
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// SO1 · Range of human hearing
// ---------------------------------------------------------------------------

const ANIMALS = [["a dog", 45], ["a bat", 110], ["a cat", 64], ["a dolphin", 150], ["a mouse", 90]] as const;

type SO1 = { f: number[]; a: number; k: boolean[] };

export const so1: Pattern<SO1> = {
  pick(rng) {
    return { f: [rng.int(2, 15), rng.int(30, 900), rng.int(2, 18), rng.int(25, 60)], a: rng.int(0, 4), k: [rng.bool(), rng.bool(), rng.bool(), rng.bool()] };
  },
  build(p, difficulty): QuestionContent {
    // rows: infrasound, audible, audible (kHz), ultrasound (kHz)
    const vals = [
      { hz: p.f[0], audible: false },
      { hz: p.f[1] * 10, audible: true },
      { hz: p.f[2] * 1000, audible: true },
      { hz: p.f[3] * 1000, audible: false }
    ];
    const show = (hz: number, k: boolean) => (hz >= 1000 && k ? `${fmt(hz / 1000)} kHz` : `${fmt(hz)} Hz`);
    const rows = vals.map((v, i) => [`a sound of ${show(v.hz, p.k[i])}`, v.audible ? "can hear" : "cannot hear"] as [string, string]);
    const order = [1, 3, 0, 2].map((i) => rows[(i + p.a) % 4]);
    const table = tickOne("b", "(b)", "Can a person with normal hearing hear each sound? Tick one box in each row.", ["can hear", "cannot hear"], order, 2, "Humans hear from 20 Hz to 20 000 Hz (20 kHz).");
    const range = pickOne("a", "(a)", "What is the range of frequencies a person with normal hearing can hear?", "20 Hz to 20 000 Hz", [["2 Hz to 2000 Hz", "The range is 20 Hz to 20 000 Hz."], ["200 Hz to 200 000 Hz", "The range is 20 Hz to 20 000 Hz."], ["20 Hz to 2000 Hz", "The top of the range is 20 000 Hz."]], "The human hearing range is 20–20 000 Hz.");
    if (difficulty === "easy") return { stem: "Sound waves have a wide range of frequencies.", parts: [range, table] };
    const [animal, top] = ANIMALS[p.a];
    return {
      stem: `The highest frequency ${animal} can hear is about ${top} kHz.`,
      parts: [
        { ...table, id: "a", label: "(a)" },
        calc("b", "(b)", `How many times higher is the highest frequency ${animal} can hear than the highest frequency a human can hear?`, { label: "Times higher:", answer: { type: "number", value: top / 20, accuracy: { kind: "sf", sf: 2 } }, errors: [] }, 2, [`M1 for ${top} kHz ÷ 20 kHz (or ${top} 000 ÷ 20 000)`, `A1 for ${fmt(sig(top / 20, 3))}`], `${top} kHz ÷ 20 kHz = ${fmt(sig(top / 20, 3))}.`),
        pickOne("c", "(c)", "What is sound above the range of human hearing called?", "ultrasound", [["infrasound", "Infrasound is below 20 Hz."], ["microwaves", "Microwaves are electromagnetic waves."], ["static", "Static is a build-up of charge."]], "Sound above 20 000 Hz is ultrasound.")
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// SO2 · Pitch, loudness and traces
// ---------------------------------------------------------------------------

const CHANGES: Array<[string, string, string]> = [
  ["the note becomes louder at the same pitch", "taller", "same width"],
  ["the note becomes quieter at the same pitch", "shorter", "same width"],
  ["the pitch becomes higher at the same loudness", "same height", "narrower"],
  ["the pitch becomes lower at the same loudness", "same height", "wider"]
];
const INSTR = ["a guitar string", "a tuning fork", "a recorder", "a loudspeaker", "a violin string", "a drum"];

type SO2 = { i: number; order: number[]; c: number };

export const so2: Pattern<SO2> = {
  pick(rng) {
    return { i: rng.int(0, 5), order: rng.shuffle([0, 1, 2, 3]), c: rng.int(0, 3) };
  },
  build(p, difficulty): QuestionContent {
    const ins = INSTR[p.i];
    const height = tickOne("b", "(b)", "How does the trace on the screen change? Tick one box in each row for the height of the waves.", ["taller", "shorter", "same height"], p.order.map((i) => [CHANGES[i][0], CHANGES[i][1]] as [string, string]), 3, "Loudness depends on amplitude (the height of the waves); pitch depends on frequency (how many waves fit across the screen).");
    if (difficulty === "easy") {
      return {
        stem: `A microphone connected to an oscilloscope shows the sound from ${ins}.`,
        parts: [
          pickOne("a", "(a)", "Which property of the vibration decides the pitch?", "frequency", [["amplitude", "Amplitude decides loudness."], ["speed", "All sounds in air travel at about the same speed."], ["wavelength only", "Pitch is decided by frequency."]], "A higher frequency of vibration gives a higher pitch."),
          height
        ]
      };
    }
    const [c, h, w] = CHANGES[p.c];
    const H: Record<string, string> = {
      taller: "taller|amplitude increases|bigger amplitude|larger amplitude|higher amplitude|greater amplitude|amplitude is bigger|amplitude is larger|amplitude is greater|amplitude gets bigger|amplitude gets larger|waves are higher|higher peaks|waves get bigger|waves are bigger",
      shorter: "shorter|amplitude decreases|smaller amplitude|lower amplitude|less amplitude|amplitude is smaller|amplitude is lower|amplitude gets smaller|waves are lower|lower peaks|waves get smaller|waves are smaller",
      "same height": "same height|same amplitude|amplitude stays|amplitude is the same|amplitude does not change|amplitude doesnt change|amplitude unchanged|amplitude is unchanged|height stays|height is the same|height does not change|height doesnt change|amplitude remains"
    };
    const Wd: Record<string, string> = {
      narrower: "narrower|more waves|waves closer|waves are closer|closer together|squashed|frequency increases|higher frequency|frequency is higher|frequency goes up|greater frequency|shorter period|period decreases|period is shorter|wavelength decreases|shorter wavelength",
      wider: "wider|fewer waves|less waves|waves further apart|further apart|spread out|stretched|frequency decreases|lower frequency|frequency is lower|frequency goes down|smaller frequency|longer period|period increases|period is longer|wavelength increases|longer wavelength",
      "same width": "same width|same number of waves|number of waves stays|number of waves is the same|number of waves does not change|number of waves doesnt change|same frequency|frequency stays|frequency is the same|frequency does not change|frequency doesnt change|frequency unchanged|frequency is unchanged|same wavelength|same period|frequency remains"
    };
    return {
      stem: `A microphone connected to an oscilloscope shows the sound from ${ins}. Then ${c}.`,
      parts: [
        explain("a", "(a)", "Describe how the trace changes, and explain why.", [
          { id: "height", text: h === "same height" ? "The waves stay the same height (same amplitude), because the loudness doesn't change" : `The waves become ${h} because the amplitude ${h === "taller" ? "increases" : "decreases"}`, accept: [[H[h]]], reject: [[Object.entries(H).filter(([k]) => k !== h).map(([, v]) => v).join("|")]] },
          { id: "width", text: w === "same width" ? "The same number of waves fit on the screen (same frequency), because the pitch doesn't change" : `${w === "narrower" ? "More" : "Fewer"} waves fit on the screen (each wave is ${w}), because the frequency ${w === "narrower" ? "increases" : "decreases"}`, accept: [[Wd[w]]], reject: [[Object.entries(Wd).filter(([k]) => k !== w).map(([, v]) => v).join("|")]] }
        ], 2, `Loudness is set by amplitude (the height of the waves) and pitch by frequency (how close together they are). Here: ${h}, ${w}.`),
        height
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// SO3 · Frequency from an oscilloscope trace
// ---------------------------------------------------------------------------

const BASES = [0.1, 0.2, 0.5, 1, 2, 5]; // ms per square

type SO3 = { b: number; sq: number; n: number };

export const so3: Pattern<SO3> = {
  pick(rng) {
    return { b: rng.int(0, 5), sq: rng.int(4, 16) / 2, n: rng.int(2, 4) };
  },
  accept: (p) => { const T = p.sq * BASES[p.b] / 1000; const f = 1 / T; return f >= 25 && f <= 15000; },
  build(p, difficulty): QuestionContent {
    const base = BASES[p.b];
    const T = (p.sq * base) / 1000;
    const f = 1 / T;
    const total = p.sq * p.n;
    const tCalc = calc("a", "(a)", `The timebase is set to ${fmt(base)} ms per square. ${p.n} complete waves cover ${fmt(total)} squares across the screen. Calculate the time period of the wave in seconds.`, { label: "Time period:", answer: qty(T, ["s"], { sf: 2 }), errors: errors(T, ["s"], [[(total * base) / 1000, `Divide by the number of waves (${p.n}).`], [total * base, "Convert ms to s."]]) }, 2, [`M1 for ${fmt(total)} ÷ ${p.n} × ${fmt(base)} ms`, `A1 for ${fmt(sig(T, 3))} s (−1 for a power-of-ten error)`], `One wave = ${fmt(total)} ÷ ${p.n} = ${fmt(p.sq)} squares; T = ${fmt(p.sq)} × ${fmt(base)} ms = ${fmt(p.sq * base)} ms = ${fmt(sig(T, 3))} s.`);
    const fCalc = calc("b", "(b)", "Calculate the frequency of the sound.", { label: "Frequency:", answer: qty(f, ["Hz"], { sf: 2 }), errors: errors(f, ["Hz"], [[1 / (p.sq * base), "Use the period in seconds, not ms."], [T, "Frequency = 1 ÷ period."]]) }, 2, [`M1 for 1 ÷ ${fmt(sig(T, 3))}`, `A1 for ${fmt(sig(f, 3))} Hz`], `f = 1 ÷ T = 1 ÷ ${fmt(sig(T, 3))} = ${fmt(sig(f, 3))} Hz.`);
    if (difficulty === "medium") {
      return {
        stem: "A microphone connected to an oscilloscope picks up a steady note.",
        parts: [
          tCalc,
          fCalc,
          pickOne("c", "(c)", "What does the microphone do?", "it changes the sound waves into an electrical signal", [["it changes electrical signals into sound", "That is what a loudspeaker does."], ["it makes the sound louder", "An amplifier does that."], ["it measures the speed of the sound", "It only turns pressure changes into a voltage."]], "A microphone turns the pressure changes of a sound wave into a matching electrical signal.")
        ]
      };
    }
    const method: Point[] = [
      { id: "mic", text: "Connect a microphone to the oscilloscope and hold it near the source", accept: [["microphone|mic"]] },
      { id: "steady", text: "Adjust the timebase (and y-gain) until a few complete waves fit on the screen as a steady trace", accept: [["timebase|time base|y-gain|gain|settings|adjust*|steady|stable|still"]] },
      { id: "squares", text: "Count the squares covered by several complete waves and divide by the number of waves", accept: [["count*|measure*|number of", "square*|division*|wave*|cycle*"]] },
      { id: "period", text: "Multiply by the timebase setting to get the time period", accept: [["timebase|time base|time per|per square|per division", "multipl*|times|x|period|time"]] },
      { id: "frequency", text: "Frequency = 1 ÷ time period", accept: [["frequency", "1 over|divided|period|inverse|one over|1 period"], ["f 1 t|f = 1/t|1/t"]] }
    ];
    return {
      stem: "A student wants to find the frequency of a note from a tuning fork using an oscilloscope.",
      parts: [explain("a", "(a)", "Describe how the student can find the frequency.", method, 4, "Use a microphone connected to the oscilloscope. Adjust the timebase for a steady trace of a few waves. Count squares for several waves, divide by the number of waves, multiply by the timebase to get T, then f = 1 ÷ T."), { ...tCalc, id: "b", label: "(b)" }, { ...fCalc, id: "c", label: "(c)" }]
    };
  }
};

// ---------------------------------------------------------------------------
// SO4 · Measuring the speed of sound
// ---------------------------------------------------------------------------

type SO4 = { d: number; v: number; e: number[]; bad: number; out: number };

export const so4: Pattern<SO4> = {
  pick(rng) {
    return { d: rng.int(8, 20) * 5, v: rng.int(325, 350), e: [rng.int(-3, 3), rng.int(-3, 3), rng.int(-3, 3)], bad: rng.int(0, 3), out: rng.pick([-0.12, 0.14, 0.18]) };
  },
  accept: (p) => p.e.some((x) => x !== 0),
  build(p, difficulty): QuestionContent {
    const t0 = (2 * p.d) / p.v;
    const good = p.e.map((x) => sig(t0 + x / 100, 2));
    const bad = sig(t0 + p.out, 2);
    const shown = [...good.slice(0, p.bad), bad, ...good.slice(p.bad)];
    const mean = good.reduce((a, b) => a + b, 0) / 3;
    const v = (2 * p.d) / sig(mean, 2);
    const stem = `A student stands ${p.d} m from a tall wall and claps. A friend uses a stopwatch to time how long the echo takes to return. The times are ${shown.map((x) => fmt(x)).join(" s, ")} s.`;
    const meanCalc = calc("a", "(a)", "One time is anomalous. Calculate the mean time, leaving it out.", { label: "Mean time:", answer: qty(mean, ["s"], { sf: 2 }), errors: errors(mean, ["s"], [[(mean * 3 + bad) / 4, "Leave out the anomalous time."]]) }, 2, [`M1 for leaving out ${fmt(bad)} s`, `A1 for ${fmt(sig(mean, 2))} s`], `(${good.map((x) => fmt(x)).join(" + ")}) ÷ 3 = ${fmt(sig(mean, 3))} s.`);
    const speed = calc("b", "(b)", `Use a mean time of ${fmt(sig(mean, 2))} s to calculate the speed of sound.`, { label: "Speed:", answer: qty(v, ["m/s"], { sf: 2 }), errors: errors(v, ["m/s"], [[p.d / sig(mean, 2), "The sound travels to the wall and back: use twice the distance."]]) }, 3, [`M1 for distance = 2 × ${p.d} = ${2 * p.d} m`, `M1 for ${2 * p.d} ÷ ${fmt(sig(mean, 2))}`, `A1 for ${fmt(sig(v, 3))} m/s`], `The echo travels ${2 * p.d} m, so v = ${2 * p.d} ÷ ${fmt(sig(mean, 2))} = ${fmt(sig(v, 3))} m/s.`);
    if (difficulty === "easy") {
      return { stem, parts: [meanCalc, pickOne("b", "(b)", "Which instrument is best for measuring the distance to the wall?", "a trundle wheel (or long tape measure)", [["a 30 cm ruler", "Far too short for tens of metres."], ["a stopwatch", "A stopwatch measures time."], ["a protractor", "A protractor measures angles."]], "A trundle wheel or a long tape measure measures tens of metres.")] };
    }
    if (difficulty === "medium") return { stem, parts: [meanCalc, speed] };
    const evalPts: Point[] = [
      { id: "reaction", text: "The friend's reaction time is large compared with such a short time", accept: [["reaction"]] },
      { id: "further", text: "Stand further from the wall so that the time is longer", accept: [["further|farther|longer distance|bigger distance|greater distance|increase the distance|more distance", "wall|away|distance|time"]] },
      { id: "claps", text: "Clap repeatedly in time with the echoes and time many (e.g. 20) intervals, then divide", accept: [["clap*|echoes|intervals", "many|several|repeated*|20|10|rhythm|divide*|in time"]] },
      { id: "repeat", text: "Repeat the measurements and calculate a mean", accept: [["repeat*|average|mean|several times|more readings|more results"]] },
      { id: "electronic", text: "Use two microphones and an electronic timer or data logger", accept: [["microphone*|data logger|datalogger|electronic|light gate*|computer|oscilloscope|sensor*"]] }
    ];
    return {
      stem,
      parts: [
        { ...speed, id: "a", label: "(a)" },
        explain("b", "(b)", "Evaluate the method and suggest how it could be improved.", evalPts, 4, "Reaction time is large compared with the time measured. Stand further away, time many echoes by clapping in rhythm, repeat and average, or use microphones with an electronic timer.")
      ]
    };
  }
};
