import { describe, expect, it } from "vitest";
import { checkFormula, validateFormula } from "@/features/marking/answers/formula";
import { canonicalAnswer, checkAnswer, validateSpec } from "@/features/marking/check";
import { markPart } from "@/features/marking/mark";
import type { FormulaSpec } from "@/features/marking/types";

/** The 4PH1 formulas students must recall (spec 1.x–8.x), with the names Pearson accepts. */
const F = {
  speed: { type: "formula", value: "v = s/t", quantities: { v: ["average speed", "speed"], s: ["distance moved", "distance travelled", "distance"], t: ["time taken", "time"] } },
  acceleration: {
    type: "formula",
    value: "a = (v - u)/t",
    quantities: { a: ["acceleration"], v: ["final velocity", "final speed"], u: ["initial velocity", "initial speed"], t: ["time taken", "time"] },
    alternatives: []
  },
  force: { type: "formula", value: "F = m a", quantities: { F: ["resultant force", "force"], m: ["mass"], a: ["acceleration"] } },
  weight: { type: "formula", value: "W = m g", quantities: { W: ["weight"], m: ["mass"], g: ["gravitational field strength"] } },
  momentum: { type: "formula", value: "p = m v", quantities: { p: ["momentum"], m: ["mass"], v: ["velocity"] } },
  moment: { type: "formula", value: "M = F d", quantities: { M: ["moment"], F: ["force"], d: ["perpendicular distance from the pivot", "distance"] } },
  charge: { type: "formula", value: "Q = I t", quantities: { Q: ["charge"], I: ["current"], t: ["time"] } },
  voltage: { type: "formula", value: "V = I R", quantities: { V: ["voltage", "potential difference"], I: ["current"], R: ["resistance"] } },
  power: { type: "formula", value: "P = I V", quantities: { P: ["power"], I: ["current"], V: ["voltage", "potential difference"] } },
  energy: { type: "formula", value: "E = I V t", quantities: { E: ["energy transferred", "energy"], I: ["current"], V: ["voltage"], t: ["time"] } },
  wave: { type: "formula", value: "v = f λ", quantities: { v: ["wave speed", "speed"], f: ["frequency"], λ: ["wavelength"] } },
  period: { type: "formula", value: "f = 1/T", quantities: { f: ["frequency"], T: ["time period", "period"] } },
  refraction: { type: "formula", value: "n = sin(i)/sin(r)", quantities: { n: ["refractive index"], i: ["angle of incidence"], r: ["angle of refraction"] } },
  efficiency: {
    type: "formula",
    value: "e = u/t",
    quantities: { e: ["efficiency"], u: ["useful energy output"], t: ["total energy input", "total energy output"] },
    alternatives: ["e = u/t * 100"]
  },
  work: { type: "formula", value: "W = F d", quantities: { W: ["work done"], F: ["force"], d: ["distance moved", "distance"] } },
  gpe: { type: "formula", value: "GPE = m g h", quantities: { GPE: ["gravitational potential energy"], m: ["mass"], g: ["gravitational field strength"], h: ["height"] } },
  ke: { type: "formula", value: "KE = 1/2 m v^2", quantities: { KE: ["kinetic energy"], m: ["mass"], v: ["speed", "velocity"] } },
  powerWork: { type: "formula", value: "P = W/t", quantities: { P: ["power"], W: ["work done", "energy transferred"], t: ["time taken", "time"] } },
  density: { type: "formula", value: "ρ = m/V", quantities: { ρ: ["density"], m: ["mass"], V: ["volume"] } },
  pressure: { type: "formula", value: "p = F/A", quantities: { p: ["pressure"], F: ["force"], A: ["area"] } },
  boyle: { type: "formula", value: "p1 = p2 V2 / V1", quantities: { p1: ["initial pressure"], V1: ["initial volume"], p2: ["final pressure"], V2: ["final volume"] } }
} satisfies Record<string, FormulaSpec>;

const ok = (spec: FormulaSpec, ...inputs: string[]) => {
  for (const input of inputs) expect(checkFormula(spec, input), input).toEqual({ correct: true });
};
const bad = (spec: FormulaSpec, input: string, reason: string) => expect(checkFormula(spec, input), input).toEqual({ correct: false, reason });

describe("formula recall (M-16)", () => {
  it("every required formula is a valid spec and marks its own answer", () => {
    for (const spec of Object.values(F)) {
      expect(validateSpec(spec)).toEqual([]);
      expect(checkAnswer(spec, canonicalAnswer(spec))).toEqual({ correct: true });
    }
  });

  it("speed: words, symbols, rearranged, ÷ and 'divided by'", () => {
    ok(F.speed, "speed = distance ÷ time", "average speed = distance moved / time taken", "v = s/t", "s = vt", "s = v × t", "t = s/v");
    ok(F.speed, "distance = speed x time", "Speed = Distance divided by Time", "v=s÷t", "the speed = the distance / the time");
    ok(F.speed, "distance travelled = speed times time taken", "speed equals distance over time");
    bad(F.speed, "v = s × t", "wrong");
    bad(F.speed, "speed = time / distance", "wrong");
    bad(F.speed, "speed = m/s", "units-not-quantities");
    bad(F.speed, "velocity = distance / time", "unknown-quantity");
  });

  it("acceleration with brackets", () => {
    ok(F.acceleration, "a = (v - u)/t", "acceleration = (final velocity − initial velocity) ÷ time taken", "v = u + at", "at = v - u");
    bad(F.acceleration, "a = v - u/t", "wrong");
  });

  it("products of two or three quantities", () => {
    ok(F.force, "F = ma", "force = mass × acceleration", "a = F/m", "m = F ÷ a", "resultant force = mass x acceleration");
    bad(F.force, "F = m/a", "wrong");
    bad(F.force, "N = kg × m/s^2", "units-not-quantities");
    ok(F.weight, "W = mg", "weight = mass × gravitational field strength", "g = W/m");
    bad(F.weight, "weight = mass × gravity", "unknown-quantity");
    ok(F.momentum, "p = mv", "momentum = mass × velocity");
    ok(F.moment, "moment = force × perpendicular distance from the pivot", "M = Fd", "moment = force x distance");
    ok(F.charge, "Q = It", "charge = current × time", "I = Q/t");
    ok(F.voltage, "V = IR", "voltage = current × resistance", "potential difference = current × resistance", "R = V/I", "I = V/R");
    bad(F.voltage, "R = VI", "wrong");
    ok(F.power, "P = IV", "power = current × voltage", "P = VI", "p = iv");
    bad(F.power, "W = A × V", "units-not-quantities");
    ok(F.energy, "E = IVt", "energy transferred = current × voltage × time", "t = E/(IV)");
    ok(F.work, "W = Fd", "work done = force × distance moved");
    ok(F.gpe, "GPE = mgh", "gravitational potential energy = mass × gravitational field strength × height", "h = GPE/(mg)");
    ok(F.pressure, "p = F/A", "pressure = force ÷ area", "F = pA");
    bad(F.pressure, "pressure = force × area", "wrong");
  });

  it("Greek letters, reciprocals, powers and halves", () => {
    ok(F.wave, "v = fλ", "wave speed = frequency × wavelength", "λ = v/f", "v = f\\lambda");
    ok(F.period, "f = 1/T", "frequency = 1 / time period", "T = 1/f", "fT = 1");
    bad(F.period, "f = T", "wrong");
    ok(F.ke, "KE = ½mv²", "kinetic energy = 1/2 × mass × speed²", "KE = 0.5 m v^2", "kinetic energy = ½ × mass × speed squared", "2KE = mv^2");
    bad(F.ke, "KE = mv^2", "wrong");
    bad(F.ke, "KE = 1/2 m v", "wrong");
    ok(F.density, "ρ = m/V", "density = mass ÷ volume", "m = ρV", "\\rho = m/V");
    ok(F.powerWork, "P = W/t", "power = work done ÷ time taken", "power = energy transferred / time");
  });

  it("trig functions, with or without brackets", () => {
    ok(F.refraction, "n = sin i / sin r", "refractive index = sin(angle of incidence) / sin(angle of refraction)", "sin i = n sin r", "n = \\sin i/\\sin r");
    bad(F.refraction, "n = sin r / sin i", "wrong");
    bad(F.refraction, "n = i / r", "wrong");
  });

  it("alternatives such as × 100 for efficiency", () => {
    ok(F.efficiency, "efficiency = useful energy output / total energy input", "efficiency = useful energy output ÷ total energy input × 100%", "e = u/t");
    bad(F.efficiency, "efficiency = total energy input / useful energy output", "wrong");
  });

  it("subscripts and numbered symbols", () => {
    ok(F.boyle, "p1V1 = p2V2", "p₁V₁ = p₂V₂", "initial pressure × initial volume = final pressure × final volume");
    bad(F.boyle, "p1/V1 = p2/V2", "wrong");
  });

  it("refuses what isn't a formula", () => {
    bad(F.speed, "", "empty");
    bad(F.speed, "distance / time", "unreadable");
    bad(F.speed, "v = s = t", "unreadable");
    bad(F.speed, "v = s/t @", "unreadable");
    bad(F.speed, "v = (s/t", "unreadable");
    bad(F.speed, "v = v", "wrong");
    bad(F.speed, "s = s", "wrong");
    expect(checkAnswer(F.speed, ["v = s/t"])).toEqual({ correct: false, reason: "unreadable" });
  });

  it("feeds back on units used as quantities", () => {
    const part = { id: "a", boxes: [{ id: "f", answer: F.power as FormulaSpec }], rule: { kind: "all" as const, marks: 1 } };
    expect(markPart(part, { f: "W = A × V" }).boxes[0].feedback).toMatch(/not their units/);
    expect(markPart(part, { f: "P = I × V" }).awarded).toBe(1);
  });

  it("x is a times sign unless it is a quantity (F = kx)", () => {
    const hooke: FormulaSpec = { type: "formula", value: "F = k x", quantities: { F: ["force"], k: ["spring constant"], x: ["extension"] } };
    ok(hooke, "F = kx", "force = spring constant × extension", "F = k x", "x = F/k");
    bad(hooke, "F = k/x", "wrong");
  });

  it("square roots, numbers after a function, and samples that can't be worked out", () => {
    const fall: FormulaSpec = { type: "formula", value: "v = sqrt(2 g h)", quantities: { v: ["speed"], g: ["gravitational field strength"], h: ["height"] } };
    ok(fall, "v = sqrt(2gh)", "v^2 = 2gh", "speed squared = 2 × gravitational field strength × height");
    bad(fall, "v = sqrt(h - 10) g", "wrong");
    const angle: FormulaSpec = { type: "formula", value: "y = sin(30) x", quantities: { y: ["height"], x: ["length"] } };
    ok(angle, "y = sin 30 x", "height = sin(30) × length");
  });

  it("finds broken formula specs", () => {
    expect(validateFormula({ type: "formula", value: "v = s/t", quantities: { v: ["speed"], s: [], "2t": ["time"] } })).toEqual([
      "quantity s needs at least one name in words",
      '"2t" can\'t be a quantity\'s symbol',
      '"v = s/t" must be one quantity = an expression in the quantities'
    ]);
    expect(validateFormula({ type: "formula", value: "v + 1 = s/t", quantities: { v: ["speed"], s: ["distance"], t: ["time"] } })).toEqual([
      '"v + 1 = s/t" must be one quantity = an expression in the quantities'
    ]);
    expect(validateFormula({ type: "formula", value: "v = s - s", quantities: { v: ["speed"], s: ["distance"] } })).toEqual([
      '"v = s - s" can\'t be checked by sampling'
    ]);
    expect(validateFormula({ type: "formula", value: "sin = s", quantities: { sin: ["x"], s: ["distance"] } })[0]).toMatch(/can't be a quantity's symbol/);
    expect(() => checkFormula({ type: "formula", value: "nonsense", quantities: { v: ["speed"] } }, "v = v")).toThrow(/can't be read/);
  });
});
