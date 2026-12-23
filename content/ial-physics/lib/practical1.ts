// Unit 3 (WPH13) practical skills with experiments from Units 1 and 2. The question shapes are in practical.ts.
import { G_ACC, calc, errors, explain, fmt, pickOne, plain, pr, qty, sf, sig, tied, type Point } from "./common";
import { gr1, gr2, gr3, ms1, ms2, ms3, ms4, on, pl1, pl2, un1, un2, un3, type Calc, type Law, type Plan } from "./practical";

const raw = (v: number, d: number) => v.toFixed(d);
const f = (v: number, d: number) => raw(v, d).replace(/^-/, "−");
const pctErr = (right: number, list: Array<[number, string]>) => list.filter(([v]) => Math.abs(v - right) > 0.06 * right).map(([v, feedback]) => ({ match: plain(v, 3), feedback }));

// ---------------------------------------------------------------------------
// Measurements and instruments
// ---------------------------------------------------------------------------

export const ms1u3 = ms1([
  {
    stem: "A student measures the period of a simple pendulum with a stopwatch.",
    right: "Time 20 complete oscillations and divide by 20",
    wrongs: [["Time one oscillation, five times over", "Timing one swing at a time leaves the reaction time as a large fraction of every reading."], ["Start and stop the stopwatch when the bob is at the end of its swing", "The bob is slowest at the ends of its swing, so it's hard to judge the moment; time it as it passes a marker at the centre."]],
    why: "The reaction-time uncertainty is spread over many oscillations, so the percentage uncertainty in the period is smaller",
    whyWrongs: [["It makes the pendulum swing more steadily", "Counting more swings doesn't change the motion."], ["It removes the reaction time completely", "Reaction time still affects starting and stopping; it is just a smaller fraction of a longer time."]],
    num: (u) => {
      const n = [10, 20][Math.floor(u.u1 * 2)];
      const t = Number(raw(n * on(u.u2, 1.2, 2.4, 0.01), 2));
      return calc("b", "(b)", `The time for ${n} oscillations is ${f(t, 2)} s. Calculate the period.`, { label: "Period:", answer: qty(t / n, ["s"], { sf: 3 }), errors: errors(t / n, ["s"], [[(2 * t) / n, `There are ${n} complete oscillations, not ${n / 2}.`]]) }, 1, [`B1 ${pr(t / n, 3)} s`], `T = ${f(t, 2)} ÷ ${n} = ${fmt(sig(t / n, 3))} s.`);
    }
  },
  {
    stem: "A student measures the extension of a spring by reading a pointer against a vertical metre rule.",
    right: "Read the pointer at eye level, using a set square against the rule to line it up",
    wrongs: [["Read the pointer from slightly above, looking down the rule", "Viewing at an angle gives a parallax error."], ["Measure the whole spring with a tape measure each time", "A tape measure is no more precise, and the reading still needs to be taken square-on."]],
    why: "It avoids parallax error when reading the scale",
    whyWrongs: [["It removes any zero error in the rule", "A zero error is about the instrument; this is about the viewing angle."], ["It makes the spring stretch evenly", "The technique is about taking the reading, not the spring."]],
    num: (u) => {
      const l0 = on(u.u1, 12, 25, 0.1);
      const l1 = sig(l0 + on(u.u2, 2, 15, 0.1), 4);
      return calc("b", "(b)", `The pointer reads ${f(l0, 1)} cm with no load and ${f(l1, 1)} cm with a load. Calculate the extension in m.`, { label: "Extension:", answer: qty((l1 - l0) / 100, ["m"], { sf: 3 }), errors: errors((l1 - l0) / 100, ["m"], [[l1 / 100, "Extension = loaded reading − unloaded reading."], [(l1 + l0) / 100, "Subtract the unloaded reading."]]) }, 1, [`B1 ${f((l1 - l0) / 100, 3)} m`], `${f(l1, 1)} − ${f(l0, 1)} = ${f(l1 - l0, 1)} cm = ${f((l1 - l0) / 100, 3)} m.`);
    }
  },
  {
    stem: "A student measures the diameter of a wire with a micrometer screw gauge.",
    right: "Measure at several places along the wire, turning it each time, and take the mean",
    wrongs: [["Measure once, at the middle of the wire", "One reading can't show whether the wire is uniform; repeats reduce random error."], ["Squeeze the jaws on the wire as tightly as possible", "Over-tightening squashes the wire; use the ratchet."]],
    why: "The wire may not be uniform or perfectly round, and the mean reduces the effect of random errors",
    whyWrongs: [["It removes any zero error", "A zero error is systematic: repeating doesn't remove it. Check the zero instead."], ["It makes the wire straighter", "Measuring doesn't change the wire."]],
    num: (u) => {
      const d = on(u.u1, 0.2, 0.6, 0.01);
      const r = [d, d + 0.01 * (u.u2 < 0.5 ? 1 : 2), d - 0.01].map((x) => Number(raw(x, 2)));
      const mean = (r[0] + r[1] + r[2]) / 3;
      return calc("b", "(b)", `The readings are ${r.map((x) => f(x, 2)).join(" mm, ")} mm. Calculate the mean diameter.`, { label: "Mean diameter:", answer: { ...qty(Number(raw(mean, 3)), ["mm"]), accuracy: { kind: "range", min: mean - 0.006, max: mean + 0.006 } } }, 1, [`B1 ${f(mean, 3)} mm (accept ${f(mean, 2)} mm)`], `Mean = (${r.map((x) => f(x, 2)).join(" + ")}) ÷ 3 = ${f(mean, 3)} mm.`);
    }
  },
  {
    stem: "A student measures the time for a small steel ball to fall 50 cm from rest.",
    right: "Use light gates connected to an electronic timer or data logger",
    wrongs: [["Use a stopwatch and repeat the timing three times", "The fall lasts about 0.3 s, so reaction time is a large fraction of every reading; light gates remove it."], ["Use a stopwatch and drop the ball from a lower height", "A shorter fall makes the reaction-time error even more important."]],
    why: "It removes the human reaction time, which is large compared with the short time of the fall",
    whyWrongs: [["It makes the ball fall more steadily", "The timer doesn't change the motion."], ["It allows for air resistance", "Light gates time the fall; they don't change or correct for air resistance."]],
    num: (u) => {
      const d = on(u.u1, 1.5, 3, 0.1);
      const t = on(u.u2, 4, 12, 0.1);
      return calc("b", "(b)", `The ball, of diameter ${f(d, 1)} cm, takes ${f(t, 1)} ms to pass through a light gate. Calculate its speed.`, { label: "Speed:", answer: qty(d / 100 / (t / 1000), ["m s⁻¹", "m/s"], { sf: 2 }), errors: errors(d / 100 / (t / 1000), ["m s⁻¹", "m/s"], [[t / 1000 / (d / 100), "Speed = distance ÷ time."]]) }, 2, ["M1 v = d/t with units in m and s", `A1 ${pr(d / 100 / (t / 1000), 2)} m s⁻¹`], `v = ${f(d / 100, 3)} m ÷ ${f(t / 1000, 4)} s = ${fmt(sig(d / 100 / (t / 1000), 3))} m s⁻¹.`);
    }
  },
  {
    stem: "A student measures how high a ball rebounds after it is dropped onto the floor.",
    right: "Film the bounce in front of a metre rule and step through the video frame by frame",
    wrongs: [["Watch the ball and note its highest point by eye", "The ball is at the top for only an instant, so judging it by eye is unreliable."], ["Measure the height with a ruler held up after the bounce", "The top of the bounce must be recorded as it happens."]],
    why: "The highest point can be found exactly by stepping through the frames, with the camera square-on to avoid parallax",
    whyWrongs: [["It makes the ball bounce higher", "Filming doesn't change the motion."], ["It removes the need for a scale", "The metre rule behind the ball is the scale the height is read from."]],
    num: (u) => {
      const h1 = on(u.u1, 80, 150, 1);
      const h2 = Math.round(h1 * on(u.u2, 0.45, 0.8, 0.01));
      return calc("b", "(b)", `It is dropped from ${h1} cm and rebounds to ${h2} cm. Calculate the rebound height as a percentage of the drop height.`, { label: "Percentage (%):", answer: plain((100 * h2) / h1, 2), errors: pctErr((100 * h2) / h1, [[(100 * h1) / h2, "Divide the rebound height by the drop height."]]) }, 1, [`B1 ${pr((100 * h2) / h1, 2)}%`], `${h2} ÷ ${h1} × 100 = ${fmt(sig((100 * h2) / h1, 3))}%.`);
    }
  },
  {
    stem: "A student measures the wavelength of a stationary wave on a stretched string.",
    right: "Measure the distance across several loops and divide",
    wrongs: [["Measure the length of one loop", "One loop is short, so the percentage uncertainty in measuring it is large."], ["Measure from the vibrator to the nearest node", "The point at the vibrator is not exactly a node."]],
    why: "A larger distance with the same reading uncertainty gives a smaller percentage uncertainty",
    whyWrongs: [["Each loop is a whole wavelength", "Each loop is half a wavelength."], ["It removes the need to find the nodes", "The distance is still measured between nodes."]],
    num: (u) => {
      const n = 3 + Math.floor(u.u1 * 3);
      const D = on(u.u2, 60, 150, 0.5);
      const lam = (2 * D) / n;
      return calc("b", "(b)", `The distance across ${n} loops, from node to node, is ${f(D, 1)} cm. Calculate the wavelength.`, { label: "Wavelength:", answer: qty(lam, ["cm"], { sf: 3 }), errors: errors(lam, ["cm"], [[D / n, "Each loop is half a wavelength: λ = 2 × (distance ÷ number of loops)."]]) }, 2, ["M1 one loop = λ/2", `A1 ${pr(lam, 3)} cm`], `One loop = ${f(D, 1)} ÷ ${n} = ${fmt(sig(D / n, 3))} cm = λ/2, so λ = ${fmt(sig(lam, 3))} cm.`);
    }
  }
]);

export const ms2u3 = ms2([
  { name: "a metre rule", res: "1 mm", use: "the length of a pendulum, about 80 cm" },
  { name: "vernier calipers", res: "0.1 mm", use: "the diameter of a marble, about 1.5 cm" },
  { name: "a micrometer screw gauge", res: "0.01 mm", use: "the diameter of a wire, about 0.3 mm" },
  { name: "a digital stopwatch", res: "0.01 s", use: "the time for 20 swings of a pendulum" },
  { name: "a protractor", res: "1°", use: "the angle of a ramp" },
  { name: "a top-pan balance", res: "0.01 g", use: "the mass of a small ball bearing" }
]);

export const ms3u3 = ms3([
  { ind: "length of a pendulum", indSym: "l", indUnit: "cm", dep: "time for 20 oscillations", depSym: "t", depUnit: "s", x: [20, 40, 10], y: (x) => 20 * 2 * Math.PI * Math.sqrt(x / 100 / G_ACC), ydp: 2 },
  { ind: "mass hung on a spring", indSym: "m", indUnit: "g", dep: "extension of the spring", depSym: "x", depUnit: "cm", x: [100, 200, 50], y: (x) => x * 0.024, ydp: 1 },
  { ind: "p.d. across a filament lamp", indSym: "V", indUnit: "V", dep: "current in the lamp", depSym: "I", depUnit: "A", x: [1, 2, 1], y: (x) => 0.12 * Math.sqrt(x), ydp: 3 },
  { ind: "tension in a string", indSym: "T", indUnit: "N", dep: "frequency of the first harmonic", depSym: "f", depUnit: "Hz", x: [2, 4, 1], y: (x) => 18 * Math.sqrt(x), ydp: 1 },
  { ind: "length of a resistance wire", indSym: "L", indUnit: "cm", dep: "resistance", depSym: "R", depUnit: "Ω", x: [10, 30, 10], y: (x) => 0.065 * x, ydp: 2 }
]);

export const ms4u3 = ms4([
  { setup: "loading a long copper wire to find the Young modulus", hazard: "The wire may snap and whip back", prec: "Wear safety goggles", wrongHaz: [["The wire becomes very hot", "Stretching slowly doesn't heat the wire noticeably."], ["The masses make a loud noise", "That is not a risk to health."]], wrongPrec: [["Use a thicker wire so it doesn't break", "The wire must break or stretch plastically for the experiment; protect the eyes instead."], ["Stand on a stool to see the scale", "That adds a hazard; it doesn't protect against a snapping wire."]], reading: "extension at the largest load", unit: "mm", range: [1.2, 3], dp: 1 },
  { setup: "loading a spring with slotted masses", hazard: "The masses may fall onto someone's feet", prec: "Put a box of padding under the masses and keep feet clear", wrongHaz: [["The spring may get hot", "A spring doesn't heat up when loaded."], ["The metre rule may bend", "That isn't a risk to anyone."]], wrongPrec: [["Wear gloves", "Gloves don't protect against falling masses."], ["Use a longer spring", "That doesn't stop masses falling."]], reading: "extension with 300 g", unit: "cm", range: [5, 12], dp: 1 },
  { setup: "using a laser and a diffraction grating", hazard: "The laser beam could damage the eyes", prec: "Never look along the beam, and keep it below eye level", wrongHaz: [["The grating may get hot", "A grating doesn't absorb enough light to heat up."], ["The screen may fall over", "That isn't the main risk."]], wrongPrec: [["Wear ear defenders", "The risk is to the eyes, not hearing."], ["Turn off the room lights and stand close to the beam", "That doesn't protect the eyes; never look into the beam."]], reading: "distance between the two first-order spots", unit: "cm", range: [30, 60], dp: 1 },
  { setup: "investigating how the resistance of a wire depends on its length, with a current of several amps", hazard: "The wire can get hot enough to burn the skin", prec: "Switch off between readings and don't touch the wire while current flows", wrongHaz: [["The wire may give off light", "That is harmless."], ["The meters may break", "That isn't a risk to a person."]], wrongPrec: [["Use a higher current so readings are quicker", "A higher current heats the wire more."], ["Wear safety goggles", "The risk is a burn from touching the hot wire."]], reading: "current", unit: "A", range: [1.5, 3], dp: 2 },
  { setup: "timing a steel ball falling through a tall tube of oil", hazard: "Spilt oil makes the floor slippery", prec: "Stand the tube in a tray and wipe up any spills at once", wrongHaz: [["The ball may bounce out of the tube", "The oil slows the ball, so it can't bounce out."], ["The oil gives off a toxic gas", "The oil used isn't volatile."]], wrongPrec: [["Use a heavier ball", "That doesn't stop spills."], ["Wear ear defenders", "That doesn't help with a slippery floor."]], reading: "time between the two marks", unit: "s", range: [2, 6], dp: 2 },
  { setup: "using a signal generator and a loudspeaker to make stationary sound waves", hazard: "Loud sound can damage hearing", prec: "Keep the volume as low as possible", wrongHaz: [["The loudspeaker may give an electric shock", "The voltages from a signal generator are low."], ["The sound waves may knock things over", "Sound in a lab doesn't push things over."]], wrongPrec: [["Wear safety goggles", "The risk is to hearing, not the eyes."], ["Use a higher frequency", "That doesn't reduce the loudness."]], reading: "distance between neighbouring nodes", unit: "cm", range: [15, 40], dp: 1 }
]);

// ---------------------------------------------------------------------------
// Uncertainties
// ---------------------------------------------------------------------------

export const un1u3 = un1([
  { what: "time for 10 oscillations of a pendulum", unit: "s", range: [12, 24], dp: 2, instrument: "a stopwatch", res: 0.01 },
  { what: "diameter of a wire", unit: "mm", range: [0.25, 0.6], dp: 2, instrument: "a micrometer screw gauge", res: 0.01 },
  { what: "length of a spring", unit: "cm", range: [10, 30], dp: 1, instrument: "a metre rule", res: 0.1 },
  { what: "p.d. across a resistor", unit: "V", range: [1.5, 6], dp: 2, instrument: "a digital voltmeter", res: 0.01 },
  { what: "diameter of a ball bearing", unit: "mm", range: [8, 20], dp: 1, instrument: "vernier calipers", res: 0.1 },
  { what: "time for a ball to fall between two marks", unit: "s", range: [1.5, 4], dp: 2, instrument: "a stopwatch", res: 0.01 }
]);

export const un2u3 = un2([
  { stem: "A student times 5 oscillations of a pendulum with a stopwatch. The uncertainty from reaction time is 0.2 s.", change: "Time 20 oscillations instead of 5", wrongs: [["Use a stopwatch that reads to 0.001 s", "The uncertainty comes from reaction time (about 0.2 s), not the stopwatch's resolution."], ["Time 5 oscillations of a shorter pendulum", "A shorter pendulum has a shorter period, so the time measured is smaller and the percentage uncertainty larger."]], quantity: "time measured", unit: "s", abs: 0.2, small: [6, 10], factor: 4, dp: 2 },
  { stem: "A student measures the extension of a wire with a metre rule. The uncertainty in each extension is 1 mm.", change: "Use a longer wire with the same loads", wrongs: [["Use a shorter wire", "A shorter wire stretches less, so the 1 mm uncertainty is a larger percentage."], ["Measure the extension three times with the same rule", "Repeats help with random error, but the 1 mm resolution uncertainty stays a large fraction of a small extension."]], quantity: "extension", unit: "mm", abs: 1, small: [3, 8], factor: 3, dp: 1 },
  { stem: "A student measures the thickness of one sheet of thin card with vernier calipers of resolution 0.1 mm.", change: "Measure a stack of 50 sheets and divide by 50", wrongs: [["Measure one sheet several times with the calipers", "One sheet is only a few tenths of a millimetre thick, so the 0.1 mm uncertainty is a large fraction of every reading."], ["Fold the sheet once and measure it", "Two layers is still tiny compared with the resolution."]], quantity: "thickness measured", unit: "mm", abs: 0.1, small: [0.1, 0.3], factor: 50, dp: 1 },
  { stem: "A student measures the distance between neighbouring nodes on a vibrating string with a metre rule. The uncertainty in judging each node is 0.5 cm.", change: "Measure across several loops and divide by the number of loops", wrongs: [["Measure one loop more carefully", "The node positions are still hard to judge, and one loop is short."], ["Use a higher frequency", "That makes the loops shorter, so the percentage uncertainty is larger."]], quantity: "distance measured", unit: "cm", abs: 0.5, small: [15, 30], factor: 4, dp: 1 }
]);

export const un3u3 = un3([
  { what: "Young modulus of a wire", unit: "GPa", candidates: [["copper", 130], ["steel", 210], ["brass", 100], ["aluminium", 70]], sf: 3 },
  { what: "resistivity of a wire", unit: "μΩ m", candidates: [["nichrome", 1.1], ["constantan", 0.49], ["manganin", 0.44], ["iron", 0.1]], sf: 2 },
  { what: "density of a metal cylinder", unit: "kg m⁻³", candidates: [["aluminium", 2700], ["iron", 7900], ["copper", 8900], ["lead", 11300]], sf: 3 },
  { what: "density of a liquid", unit: "kg m⁻³", candidates: [["water", 1000], ["ethanol", 789], ["olive oil", 910], ["glycerol", 1260]], sf: 3 }
]);

// ---------------------------------------------------------------------------
// Planning
// ---------------------------------------------------------------------------

export const TERMINAL_CHECK: Point[] = [
  { id: "marks", text: "Time the fall over two (or more) equal distances, one after the other", accept: [["two|three|several|equal|successive|consecutive", "distance*|section*|interval*|marks|parts|gaps|lengths"]] },
  { id: "equal", text: "If the times are the same, the case is falling at a constant (terminal) velocity", accept: [["times are the same|times are equal|same time|same times|equal times|times should be the same|times are constant|times match|takes the same time|take the same time|velocity is constant|speed is constant|constant speed|constant velocity|steady speed|steady velocity|no longer accelerating|not accelerating|stopped accelerating|stops accelerating|stopped speeding up|stops speeding up|no longer speeding up|not speeding up"]], reject: [[`${tied(["time", "times", "speed", "velocity"], "up")}|${tied(["time", "times", "speed", "velocity"], "down")}|is still accelerating|keeps getting faster|is still speeding up`]] }
];

const PLANS: Plan[] = [
  {
    aim: "find the terminal velocity of a paper cake case falling through air",
    a: "time of fall over a measured distance", aInst: "a video camera filming the case against a metre rule (or light gates)", b: "distance", bInst: "a metre rule",
    wrongInst: [["A stopwatch started by eye, timing one drop", "The fall is short, so reaction time is a large fraction of it."], ["A micrometer screw gauge", "That measures tiny lengths, not times."]],
    method: "Drop the case from high enough that it reaches terminal velocity before the timed section",
    wrongMethod: [["Start timing the moment the case is released", "It is still accelerating at first: time it only once it has reached terminal velocity."], ["Throw the case downwards to make it fall straight", "It must be released from rest so the motion is repeatable."]],
    num: (u) => {
      const d = on(u.u1, 0.8, 1.6, 0.05);
      const t = on(u.u2, 0.7, 1.6, 0.01);
      return calc("c", "(c)", `At terminal velocity the case falls ${fmt(d)} m in ${f(t, 2)} s. Calculate its terminal velocity.`, { label: "Terminal velocity:", answer: qty(d / t, ["m s⁻¹", "m/s"], { sf: 2 }), errors: errors(d / t, ["m s⁻¹", "m/s"], [[t / d, "Velocity = distance ÷ time."]]) }, 1, [`B1 ${pr(d / t, 2)} m s⁻¹`], `v = ${fmt(d)} ÷ ${f(t, 2)} = ${fmt(sig(d / t, 3))} m s⁻¹.`);
    },
    extra: explain("d", "(d)", "Describe how the student could check that the case has reached terminal velocity before the timed section.", TERMINAL_CHECK, 2, "Time the case over two equal distances, one after the other. If the two times are the same, it is falling at a constant (terminal) velocity.")
  },
  {
    aim: "find the acceleration of a trolley rolling from rest down a ramp",
    a: "time to roll a measured distance", aInst: "light gates connected to a data logger", b: "distance rolled", bInst: "a metre rule",
    wrongInst: [["A protractor", "A protractor measures the ramp's angle, not time."], ["A top-pan balance", "That measures mass, not time."]],
    method: "Release the trolley from rest at the same marked point each time",
    wrongMethod: [["Give the trolley a push to start it", "The calculation assumes it starts from rest."], ["Change the ramp's angle between repeats", "The angle must stay the same for repeats."]],
    num: (u) => {
      const s = on(u.u1, 0.5, 1.5, 0.05);
      const t = on(u.u2, 0.8, 2.2, 0.01);
      const a = (2 * s) / t ** 2;
      return calc("c", "(c)", `The trolley rolls ${fmt(s)} m from rest in ${f(t, 2)} s. Calculate its acceleration.`, { label: "Acceleration:", answer: qty(a, ["m s⁻²", "m/s²", "m/s^2"], { sf: 2 }), errors: errors(a, ["m s⁻²", "m/s²", "m/s^2"], [[s / t ** 2, "s = ½at², so a = 2s/t²."], [(2 * s) / t, "Square the time: a = 2s/t²."]]) }, 2, ["M1 s = ½at²", `A1 ${pr(a, 2)} m s⁻²`], `a = 2s/t² = 2 × ${fmt(s)} ÷ ${f(t, 2)}² = ${fmt(sig(a, 3))} m s⁻².`);
    }
  },
  {
    aim: "find the Young modulus of a long copper wire",
    a: "diameter of the wire", aInst: "a micrometer screw gauge", b: "extension", bInst: "a vernier scale fixed beside a reference wire",
    wrongInst: [["A metre rule", "A metre rule (1 mm) is far too coarse for a wire about 0.3 mm across."], ["Vernier calipers", "Calipers (0.1 mm) give a large percentage uncertainty for a 0.3 mm wire."]],
    method: "Use a long wire (about 2 m) so that the extensions are large enough to measure",
    wrongMethod: [["Use a short wire so it doesn't sag", "A short wire stretches very little, so the extension has a large percentage uncertainty."], ["Load the wire until it breaks before taking readings", "Readings are taken while it is elastic."]],
    num: (u) => {
      const L = on(u.u1, 1.5, 2.5, 0.01);
      const x = on(u.u2, 0.6, 2.4, 0.01);
      const strain = x / 1000 / L;
      return calc("c", "(c)", `The wire is ${f(L, 2)} m long and stretches by ${f(x, 2)} mm. Calculate the strain.`, { label: "Strain:", answer: plain(strain, 2), errors: [{ match: plain(x / L, 2), feedback: "Change the extension to metres before dividing." }] }, 1, [`B1 ${sf(strain, 2)}`], `Strain = ${f(x / 1000, 5)} ÷ ${f(L, 2)} = ${sf(strain, 3)} (no unit).`);
    }
  },
  {
    aim: "measure the speed of sound in air using a loudspeaker, a microphone and an oscilloscope",
    a: "distance moved by the microphone", aInst: "a metre rule along the bench", b: "frequency", bInst: "the oscilloscope's time base (or the signal generator)",
    wrongInst: [["A micrometer screw gauge", "The distances are tens of centimetres."], ["A stopwatch", "The distance moved between in-phase positions is what is measured."]],
    method: "Move the microphone through several wavelengths, counting how many times the traces come back into phase",
    wrongMethod: [["Move the microphone through one wavelength only", "One wavelength is short, so the percentage uncertainty is large."], ["Turn the volume up as high as possible", "Loudness doesn't change the wavelength, and very loud sound is a hazard."]],
    num: (u) => {
      const fr = on(u.u1, 1500, 4000, 100);
      const n = 3 + Math.floor(u.u2 * 4);
      const d = Number(raw((n * 340) / fr, 3));
      const v = (d / n) * fr;
      return calc("c", "(c)", `At ${fr} Hz the microphone is moved ${f(d * 100, 1)} cm while the traces come back into phase ${n} times. Calculate the speed of sound.`, { label: "Speed:", answer: qty(v, ["m s⁻¹", "m/s"], { sf: 3 }), errors: errors(v, ["m s⁻¹", "m/s"], [[d * fr, `The distance is ${n} wavelengths: divide by ${n}.`]]) }, 2, ["M1 λ = distance ÷ number of wavelengths", `A1 ${pr(v, 3)} m s⁻¹`], `λ = ${f(d, 3)} ÷ ${n} = ${fmt(sig(d / n, 3))} m. v = fλ = ${fmt(sig(v, 3))} m s⁻¹.`);
    }
  },
  {
    aim: "find the e.m.f. and internal resistance of a cell",
    a: "terminal p.d.", aInst: "a digital voltmeter across the cell", b: "current", bInst: "an ammeter in series with a variable resistor",
    wrongInst: [["An ammeter across the cell", "An ammeter across the cell would short-circuit it."], ["An ohmmeter", "An ohmmeter can't be used on a powered circuit."]],
    method: "Switch off between readings so the cell does not warm up",
    wrongMethod: [["Leave the current flowing between readings", "The cell warms up and its internal resistance changes."], ["Use only two values of current", "A graph needs a good range of readings."]],
    num: (u) => {
      const E = on(u.u1, 1.4, 1.6, 0.01);
      const r = on(u.u2, 0.4, 2.5, 0.1);
      const I = on(u.u3, 0.2, 0.5, 0.01);
      const V = Number(raw(E - I * r, 2));
      return calc("c", "(c)", `With no current the voltmeter reads ${f(E, 2)} V. With a current of ${f(I, 2)} A it reads ${f(V, 2)} V. Calculate the internal resistance.`, { label: "Internal resistance:", answer: qty((E - V) / I, ["Ω", "ohm"], { sf: 2 }), errors: errors((E - V) / I, ["Ω", "ohm"], [[V / I, "r = lost volts ÷ current, and the lost volts are ε − V."]]) }, 2, ["M1 ε = V + Ir", `A1 ${pr((E - V) / I, 2)} Ω`], `Lost volts = ${f(E, 2)} − ${f(V, 2)} = ${f(E - V, 2)} V. r = ${f(E - V, 2)} ÷ ${f(I, 2)} = ${fmt(sig((E - V) / I, 3))} Ω.`);
    }
  }
];

export const pl1u3 = pl1(PLANS);

export const pl2u3 = pl2([
  { aim: "how the period of a simple pendulum depends on its length", ind: "length of the pendulum", dep: "period", controls: ["mass of the bob", "amplitude of the swing"], other: "colour of the string", indUnit: "cm", range: [20, 40, 10] },
  { aim: "how the extension of a spring depends on the load", ind: "load", dep: "extension", controls: ["spring used", "temperature of the spring"], other: "time of day", indUnit: "N", range: [1, 2, 0.5] },
  { aim: "how the resistance of a wire depends on its length", ind: "length of the wire", dep: "resistance", controls: ["diameter of the wire", "temperature of the wire"], other: "colour of the insulation on the leads", indUnit: "cm", range: [10, 20, 10], circuit: true },
  { aim: "how the current in a filament lamp depends on the p.d. across it", ind: "p.d. across the lamp", dep: "current", controls: ["lamp used", "room temperature"], other: "length of the connecting leads' labels", indUnit: "V", range: [1, 2, 1], circuit: true },
  { aim: "how the frequency of the first harmonic on a string depends on the tension", ind: "tension", dep: "frequency of the first harmonic", controls: ["vibrating length of the string", "mass per unit length of the string"], other: "colour of the string", indUnit: "N", range: [2, 4, 1] },
  { aim: "how the terminal velocity of a ball bearing in oil depends on its radius", ind: "radius of the ball", dep: "terminal velocity", controls: ["temperature of the oil", "type of oil"], other: "height of the laboratory ceiling", indUnit: "mm", range: [1, 2, 0.5] },
  { aim: "how the angle of refraction in a glass block depends on the angle of incidence", ind: "angle of incidence", dep: "angle of refraction", controls: ["type of glass", "colour (wavelength) of the light"], other: "thickness of the bench", indUnit: "°", range: [10, 20, 5] },
  { aim: "how the terminal p.d. of a cell depends on the current", ind: "current", dep: "terminal potential difference", controls: ["cell used", "temperature of the cell"], other: "position of the cell on the bench", indUnit: "A", range: [0.1, 0.2, 0.1], circuit: true }
]);

// ---------------------------------------------------------------------------
// Graphs and results
// ---------------------------------------------------------------------------

const CALCS: Calc[] = [
  {
    stem: (u) => `A metal cylinder has mass ${f(on(u.u1, 40, 120, 0.1), 1)} g, diameter ${f(on(u.u2, 1.5, 2.5, 0.01), 2)} cm and length ${f(on(u.u3, 3, 6, 0.01), 2)} cm.`,
    parts: (u, d) => {
      const m = on(u.u1, 40, 120, 0.1) / 1000;
      const D = on(u.u2, 1.5, 2.5, 0.01) / 100;
      const L = on(u.u3, 3, 6, 0.01) / 100;
      const V = Math.PI * (D / 2) ** 2 * L;
      const rho = m / V;
      const vol = calc("a", "(a)", "Calculate the volume of the cylinder in m³.", { label: "Volume:", answer: qty(V, ["m³", "m^3"], { sf: 3 }), errors: errors(V, ["m³", "m^3"], [[Math.PI * D ** 2 * L, "Use the radius, half the diameter."]]) }, 2, ["M1 V = πr²L", `A1 ${sf(V, 3)} m³`], `V = π × (${f(D / 2, 5)})² × ${f(L, 4)} = ${sf(V, 4)} m³.`);
      const den = calc("b", "(b)", "Calculate the density of the metal, to an appropriate number of significant figures.", { label: "Density:", answer: qty(rho, ["kg m⁻³", "kg/m³", "kg/m^3"], { sf: 3 }), errors: errors(rho, ["kg m⁻³", "kg/m³", "kg/m^3"], [[m / (Math.PI * D ** 2 * L), "Use the radius in the volume."], [m * 1000 / V, "Change the mass to kg."]]) }, 2, ["M1 ρ = m/V", `A1 ${pr(rho, 3)} kg m⁻³ (3 s.f., matching the data)`], `ρ = ${f(m, 4)} ÷ ${sf(V, 4)} = ${fmt(sig(rho, 3))} kg m⁻³.`);
      return d === "easy" ? [vol] : d === "medium" ? [vol, den] : [vol, den, pickOne("c", "(c)", "Which measurement contributes the largest percentage uncertainty to the density if each is made with a ruler of resolution 1 mm?", "The diameter", [["The mass", "The mass is measured on a balance, not a ruler, and to 0.1 g."], ["The length", "The length is larger than the diameter, so the same 1 mm is a smaller percentage of it; and the diameter is squared."]], "The diameter is the smallest length and it is squared in the volume, doubling its percentage uncertainty.")];
    }
  },
  {
    stem: (u) => `A stationary sound wave is set up with a signal generator at ${on(u.u1, 500, 2000, 10)} Hz. The distance between neighbouring nodes is ${f(on(u.u2, 8, 34, 0.1), 1)} cm.`,
    parts: (u, d) => {
      const fr = on(u.u1, 500, 2000, 10);
      const dn = on(u.u2, 8, 34, 0.1) / 100;
      const lam = 2 * dn;
      const v = fr * lam;
      const wl = calc("a", "(a)", "Calculate the wavelength.", { label: "Wavelength:", answer: qty(lam, ["m"], { sf: 3 }), errors: errors(lam, ["m"], [[dn, "Neighbouring nodes are half a wavelength apart."]]) }, 1, [`B1 ${pr(lam, 3)} m`], `λ = 2 × ${f(dn, 3)} = ${f(lam, 3)} m.`);
      const sp = calc("b", "(b)", "Calculate the speed of sound.", { label: "Speed:", answer: qty(v, ["m s⁻¹", "m/s"], { sf: 3 }), errors: errors(v, ["m s⁻¹", "m/s"], [[fr * dn, "λ is twice the node spacing."]]) }, 2, ["M1 v = fλ", `A1 ${pr(v, 3)} m s⁻¹`], `v = ${fr} × ${f(lam, 3)} = ${fmt(sig(v, 3))} m s⁻¹.`);
      const pc = ((0.5 / 100) / dn) * 100 + 0;
      return d === "easy" ? [wl] : d === "medium" ? [wl, sp] : [wl, sp, calc("c", "(c)", "The node spacing is uncertain by ±0.5 cm and the frequency uncertainty is negligible. Calculate the percentage uncertainty in the speed.", { label: "Percentage uncertainty (%):", answer: plain(pc, 2), errors: pctErr(pc, [[2 * pc, "v ∝ λ ∝ node spacing, so the percentage uncertainty is the same as the spacing's."]]) }, 2, ["M1 % in spacing", `A1 ${pr(pc, 2)}%`], `0.5 ÷ ${f(dn * 100, 1)} × 100 = ${fmt(sig(pc, 3))}%; v is proportional to the spacing, so the same percentage.`)];
    }
  },
  {
    stem: (u) => `A resistance wire of length ${f(on(u.u1, 0.4, 1, 0.01), 2)} m and diameter ${f(on(u.u2, 0.2, 0.5, 0.01), 2)} mm has a p.d. of ${f(on(u.u3, 1, 3, 0.01), 2)} V across it and a current of ${f(on(u.u4, 0.2, 0.8, 0.01), 2)} A in it.`,
    parts: (u, d) => {
      const L = on(u.u1, 0.4, 1, 0.01);
      const D = on(u.u2, 0.2, 0.5, 0.01) / 1000;
      const V = on(u.u3, 1, 3, 0.01);
      const I = on(u.u4, 0.2, 0.8, 0.01);
      const R = V / I;
      const A = Math.PI * (D / 2) ** 2;
      const rho = (R * A) / L;
      const res = calc("a", "(a)", "Calculate the resistance of the wire.", { label: "Resistance:", answer: qty(R, ["Ω", "ohm"], { sf: 3 }), errors: errors(R, ["Ω", "ohm"], [[I / V, "R = V/I."]]) }, 1, [`B1 ${pr(R, 3)} Ω`], `R = ${f(V, 2)} ÷ ${f(I, 2)} = ${fmt(sig(R, 3))} Ω.`);
      const rh = calc("b", "(b)", "Calculate the resistivity of the metal.", { label: "Resistivity:", answer: qty(rho, ["Ω m", "ohm m"], { sf: 3 }), errors: errors(rho, ["Ω m", "ohm m"], [[(R * Math.PI * D ** 2) / L, "Use the radius in A = πr²."]]) }, 2, ["M1 ρ = RA/L with A = πd²/4", `A1 ${sf(rho, 3)} Ω m`], `A = ${sf(A, 4)} m². ρ = ${fmt(sig(R, 3))} × ${sf(A, 4)} ÷ ${f(L, 2)} = ${sf(rho, 4)} Ω m.`);
      return d === "easy" ? [res] : d === "medium" ? [res, rh] : [res, rh, pickOne("c", "(c)", "Why does the percentage uncertainty in the diameter count twice in the resistivity?", "The area depends on the diameter squared", [["The diameter is measured twice", "Repeating a measurement doesn't double its uncertainty."], ["The resistance depends on the diameter", "It's the area, πd²/4, that brings in d²."]], "ρ = RA/L and A ∝ d², so the percentage uncertainty in d is doubled.")];
    }
  },
  {
    stem: (u) => `A trolley of mass ${f(on(u.u1, 0.4, 1.2, 0.01), 2)} kg passes through a light gate at ${f(on(u.u2, 0.3, 1.5, 0.01), 2)} m s⁻¹, then through a second light gate at ${f(on(u.u2, 0.3, 1.5, 0.01) + on(u.u3, 0.2, 0.8, 0.01), 2)} m s⁻¹, ${f(on(u.u4, 0.3, 1.2, 0.01), 2)} s later.`,
    parts: (u, d) => {
      const m = on(u.u1, 0.4, 1.2, 0.01);
      const v1 = on(u.u2, 0.3, 1.5, 0.01);
      const v2 = sig(v1 + on(u.u3, 0.2, 0.8, 0.01), 6);
      const t = on(u.u4, 0.3, 1.2, 0.01);
      const a = (v2 - v1) / t;
      const F = m * a;
      const acc = calc("a", "(a)", "Calculate the acceleration of the trolley.", { label: "Acceleration:", answer: qty(a, ["m s⁻²", "m/s²", "m/s^2"], { sf: 2 }), errors: errors(a, ["m s⁻²", "m/s²", "m/s^2"], [[v2 / t, "Use the change in velocity."]]) }, 1, [`B1 ${pr(a, 2)} m s⁻²`], `a = (${f(v2, 2)} − ${f(v1, 2)}) ÷ ${f(t, 2)} = ${fmt(sig(a, 3))} m s⁻².`);
      const force = calc("b", "(b)", "Calculate the resultant force on the trolley.", { label: "Force:", answer: qty(F, ["N"], { sf: 2 }), errors: errors(F, ["N"], [[m * (v2 / t), "Use the acceleration from the change in velocity."]]) }, 2, ["M1 F = ma", `A1 ${pr(F, 2)} N`], `F = ${f(m, 2)} × ${fmt(sig(a, 3))} = ${fmt(sig(F, 3))} N.`);
      const dKE = 0.5 * m * (v2 ** 2 - v1 ** 2);
      return d === "easy" ? [acc] : d === "medium" ? [acc, force] : [acc, force, calc("c", "(c)", "Calculate the gain in kinetic energy between the gates.", { label: "Gain in kinetic energy:", answer: qty(dKE, ["J"], { sf: 2 }), errors: errors(dKE, ["J"], [[0.5 * m * (v2 - v1) ** 2, "Find each kinetic energy, then subtract: ½m(v₂² − v₁²), not ½m(v₂ − v₁)²."]]) }, 2, ["M1 ½mv² for each", `A1 ${pr(dKE, 2)} J`], `ΔKE = ½ × ${f(m, 2)} × (${f(v2, 2)}² − ${f(v1, 2)}²) = ${fmt(sig(dKE, 3))} J.`)];
    }
  }
];

export const gr1u3 = gr1(CALCS);

export const LAWS_U3: Law[] = [
  {
    setup: "A student investigates how the period T of a simple pendulum depends on its length l. Theory: T = 2π√(l/g).",
    y: "T²", x: "l",
    wrongPlots: [["T against l", "T ∝ √l, so T against l is a curve."], ["T against l²", "That curve bends the other way: T is proportional to √l."]],
    gradient: "Equal to 4π²/g",
    wrongGradients: [["Equal to g", "T² = (4π²/g) l, so the gradient is 4π²/g."], ["Equal to 2π/g", "Square both sides: T² = 4π²l/g."]],
    raw: (u) => {
      const t20 = on(u, 18, 40, 0.01);
      const T = t20 / 20;
      return { label: "T² in s²", given: `The time for 20 oscillations is ${f(t20, 2)} s.`, value: T * T, units: ["s²", "s^2"], sf: 3, wrong: [[T, "Square the period."], [t20 * t20, "Find the period first: divide by 20, then square."]] };
    },
    line: (u, v) => {
      const g = 9.81 * (1 + (u - 0.5) * 0.06);
      const k = (4 * Math.PI ** 2) / g;
      const x1 = on(v, 0.2, 0.35, 0.05);
      const x2 = 1.0;
      const pts: [[number, number], [number, number]] = [[x1, Number((k * x1).toFixed(3))], [x2, Number((k * x2).toFixed(3))]];
      const grad = (pts[1][1] - pts[0][1]) / (x2 - x1);
      return { pts, xu: "m", yu: "s²", grad, gradUnits: ["s² m⁻¹", "s^2 m^-1", "s²/m"], constant: { label: "acceleration of free fall g", value: (4 * Math.PI ** 2) / grad, units: ["m s⁻²", "m/s²", "m/s^2"], how: "The gradient equals 4π²/g.", wrong: [[grad, "g = 4π² ÷ gradient."], [grad / (4 * Math.PI ** 2), "g = 4π² ÷ gradient, not gradient ÷ 4π²."]] } };
    }
  },
  {
    setup: "A student investigates how the speed v of waves on a string depends on the tension T. Theory: v = √(T/μ), where μ is the mass per unit length.",
    y: "v²", x: "T",
    wrongPlots: [["v against T", "v ∝ √T, so v against T is a curve."], ["v against 1/T", "v increases with T."]],
    gradient: "One over the mass per unit length, 1/μ",
    wrongGradients: [["The mass per unit length, μ", "v² = T/μ, so the gradient is 1/μ."], ["The square root of the mass per unit length, √μ", "Square the equation: v² = T/μ."]],
    raw: (u) => {
      const vv = on(u, 20, 60, 0.1);
      return { label: "v² in m² s⁻²", given: `The wave speed is ${f(vv, 1)} m s⁻¹.`, value: vv * vv, units: ["m² s⁻²", "m^2 s^-2", "m²/s²"], sf: 3, wrong: [[2 * vv, "Square the speed, don't double it."]] };
    },
    line: (u, v) => {
      const mu = on(u, 1.5, 6, 0.1) / 1000;
      const x1 = on(v, 1, 3, 0.5);
      const x2 = 10;
      const pts: [[number, number], [number, number]] = [[x1, Math.round(x1 / mu)], [x2, Math.round(x2 / mu)]];
      const grad = (pts[1][1] - pts[0][1]) / (x2 - x1);
      return { pts, xu: "N", yu: "m² s⁻²", grad, gradUnits: ["kg⁻¹ m", "m kg⁻¹", "m/kg"], constant: { label: "mass per unit length μ in kg m⁻¹", value: 1 / grad, units: ["kg m⁻¹", "kg/m"], how: "The gradient equals 1/μ.", wrong: [[grad, "μ = 1 ÷ gradient."]] } };
    }
  },
  {
    setup: "A student drops a ball from rest from different heights h and measures the fall time t with light gates. Theory: h = ½gt².",
    y: "h", x: "t²",
    wrongPlots: [["h against t", "h ∝ t², so h against t is a curve."], ["h against 1/t", "h increases with t."]],
    gradient: "Equal to g/2",
    wrongGradients: [["Equal to g", "h = ½g t², so the gradient is g/2."], ["Equal to 2g", "The gradient is half of g."]],
    raw: (u) => {
      const t = on(u, 0.25, 0.6, 0.001);
      return { label: "t² in s²", given: `The fall time is ${f(t, 3)} s.`, value: t * t, units: ["s²", "s^2"], sf: 3, wrong: [[2 * t, "Square the time, don't double it."]] };
    },
    line: (u, v) => {
      const g = 9.81 * (1 + (u - 0.5) * 0.06);
      const x1 = on(v, 0.04, 0.1, 0.01);
      const x2 = 0.35;
      const pts: [[number, number], [number, number]] = [[x1, Number(((g / 2) * x1).toFixed(3))], [x2, Number(((g / 2) * x2).toFixed(3))]];
      const grad = (pts[1][1] - pts[0][1]) / (x2 - x1);
      return { pts, xu: "s²", yu: "m", grad, gradUnits: ["m s⁻²", "m/s²", "m/s^2"], constant: { label: "acceleration of free fall g", value: 2 * grad, units: ["m s⁻²", "m/s²", "m/s^2"], how: "The gradient equals g/2.", wrong: [[grad, "g = 2 × gradient."], [grad / 2, "g = 2 × gradient, not gradient ÷ 2."]] } };
    }
  },
  {
    setup: "A student measures the resistance R of different lengths L of a wire of cross-sectional area 1.5 × 10⁻⁷ m². Theory: R = ρL/A.",
    y: "R", x: "L",
    wrongPlots: [["R against 1/L", "R is proportional to L, not 1/L."], ["R against L²", "R is proportional to L."]],
    gradient: "The resistivity divided by the cross-sectional area, ρ/A",
    wrongGradients: [["The resistivity alone, ρ", "R = (ρ/A) L, so the gradient is ρ/A."], ["The cross-sectional area divided by the resistivity, A/ρ", "The gradient is ρ/A: R grows with ρ."]],
    raw: (u) => {
      const V = on(u, 0.5, 3, 0.01);
      const I = 0.25;
      return { label: "R in Ω", given: `The p.d. is ${f(V, 2)} V with a current of ${f(I, 2)} A.`, value: V / I, units: ["Ω", "ohm"], sf: 3, wrong: [[I / V, "R = V/I."]] };
    },
    line: (u, v) => {
      const rho = on(u, 4, 12, 0.1) * 1e-7;
      const k = rho / 1.5e-7;
      const x1 = on(v, 0.1, 0.3, 0.05);
      const x2 = 1.0;
      const pts: [[number, number], [number, number]] = [[x1, Number((k * x1).toFixed(2))], [x2, Number((k * x2).toFixed(2))]];
      const grad = (pts[1][1] - pts[0][1]) / (x2 - x1);
      return { pts, xu: "m", yu: "Ω", grad, gradUnits: ["Ω m⁻¹", "ohm m^-1", "Ω/m"], constant: { label: "resistivity ρ", value: grad * 1.5e-7, units: ["Ω m", "ohm m"], how: "The gradient equals ρ/A, with A = 1.5 × 10⁻⁷ m².", wrong: [[grad / 1.5e-7, "ρ = gradient × A."]] } };
    }
  },
  {
    setup: "A student measures the maximum kinetic energy E of photoelectrons for light of different frequencies f. Theory: E = hf − φ.",
    y: "E", x: "f",
    wrongPlots: [["E against 1/f", "E increases linearly with f."], ["E against f²", "E is a linear function of f."]],
    gradient: "Equal to the Planck constant h",
    wrongGradients: [["Equal to the work function φ", "φ is minus the intercept on the E axis."], ["Equal to the threshold frequency", "The threshold frequency is the intercept on the f axis."]],
    raw: (u) => {
      const nm = on(u, 250, 450, 1);
      return { label: "f in Hz", given: `The wavelength of the light is ${nm} nm (c = 3.00 × 10⁸ m s⁻¹).`, value: 3e8 / (nm * 1e-9), units: ["Hz", "s⁻¹"], sf: 3, wrong: [[3e8 / nm, "Change nm to m first."]] };
    },
    line: (u, v) => {
      const h = 6.63e-34 * (1 + (u - 0.5) * 0.08);
      const phi = on(v, 2, 4, 0.1) * 1.6e-19;
      const x1 = 8e14;
      const x2 = 1.4e15;
      const pts: [[number, number], [number, number]] = [[x1, Number((h * x1 - phi).toPrecision(3))], [x2, Number((h * x2 - phi).toPrecision(3))]];
      const grad = (pts[1][1] - pts[0][1]) / (x2 - x1);
      return { pts, xu: "Hz", yu: "J", grad, gradUnits: ["J s", "J/Hz"], constant: { label: "Planck constant", value: grad, units: ["J s"], how: "The gradient equals h.", wrong: [] } };
    }
  }
];

export const gr2u3 = gr2(LAWS_U3);
export const gr3u3 = gr3(LAWS_U3);

