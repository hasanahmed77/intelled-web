// Shared helpers for Physics 4PH1 templates: numbers with units (M-17), the
// formulas students must recall (M-16), written answers (M-12) and choices (M-13).
import type { Template } from "@/features/content/template";
import type { Accuracy, ChoiceSpec, FormulaSpec, NumberSpec, UnitSpec, WrittenSpec } from "@/features/marking/types";

export type Pattern<P> = Pick<Template<P>, "pick" | "accept" | "build">;

/** A number as printed: no float noise, a space in thousands from 10 000 ("12 000", "0.25"). */
export function fmt(n: number, sigFigs = 10): string {
  const r = Number(n.toPrecision(sigFigs));
  const s = String(r);
  if (s.includes("e")) return s;
  const [int, dec] = s.split(".");
  const neg = int.startsWith("-");
  const digits = neg ? int.slice(1) : int;
  const grouped = digits.length >= 5 ? digits.replace(/\B(?=(\d{3})+(?!\d))/g, " ") : digits;
  return `${neg ? "-" : ""}${grouped}${dec ? `.${dec}` : ""}`;
}

/** Rounded to sf significant figures (as a number), halves up like the marking engine (2.55 → 2.6). */
export function sig(n: number, sf: number): number {
  return Number((n * (1 + 1e-12)).toPrecision(sf));
}

/** Whether n is written exactly with at most sf significant figures. */
export function exactTo(n: number, sf: number): boolean {
  return Math.abs(sig(n, sf) - n) < 1e-9 * Math.max(1, Math.abs(n));
}

type QtyOptions = { sf?: number; dp?: number; required?: boolean; pot?: boolean; alternatives?: number[]; ratio?: boolean };

/**
 * A value in the first accepted unit. Prefixes convert (25 kJ = 25 000 J); a power-of-ten
 * slip loses one mark (Pearson's −1 POT) unless pot is false.
 */
export function qty(value: number, units: string[], options: QtyOptions = {}): NumberSpec {
  const accuracy: Accuracy | undefined =
    options.sf !== undefined ? { kind: "sf", sf: options.sf } : options.dp !== undefined ? { kind: "dp", dp: options.dp } : undefined;
  return {
    type: "number",
    value: Number(value.toPrecision(12)),
    ...(accuracy ? { accuracy } : {}),
    unit: { accept: units, ...(options.required ? { required: true } : {}) },
    ...(options.pot === false ? {} : { pot: true }),
    ...(options.alternatives?.length ? { alternatives: options.alternatives.map((a) => Number(a.toPrecision(12))) } : {}),
    ...(options.ratio ? { ratio: true } : {})
  };
}

/** A plain number (no unit), e.g. a factor or a count. */
export function plain(value: number, sf?: number): NumberSpec {
  return { type: "number", value: Number(value.toPrecision(12)), ...(sf ? { accuracy: { kind: "sf", sf } } : {}) };
}

export function unitBox(accept: string[], prefixes = true): UnitSpec {
  return { type: "unit", accept, ...(prefixes ? {} : { prefixes: false }) };
}

/** g = 10 N/kg is given; Pearson also accepts answers worked with 9.8 or 9.81. */
export const G_ALTS = (f: (g: number) => number) => [f(9.8), f(9.81)];

// ---------------------------------------------------------------------------
// Formulas students must recall (spec 1.x–8.x), with the names Pearson accepts
// ---------------------------------------------------------------------------

export const FORMULA = {
  speed: { type: "formula", value: "v = s/t", quantities: { v: ["average speed", "speed"], s: ["distance moved", "distance travelled", "distance"], t: ["time taken", "time"] } },
  acceleration: {
    type: "formula",
    value: "a = (v - u)/t",
    quantities: { a: ["acceleration"], v: ["final velocity", "final speed"], u: ["initial velocity", "initial speed"], t: ["time taken", "time"] }
  },
  force: { type: "formula", value: "F = m a", quantities: { F: ["resultant force", "force"], m: ["mass"], a: ["acceleration"] } },
  weight: { type: "formula", value: "W = m g", quantities: { W: ["weight"], m: ["mass"], g: ["gravitational field strength"] } },
  momentum: { type: "formula", value: "p = m v", quantities: { p: ["momentum"], m: ["mass"], v: ["velocity"] } },
  moment: { type: "formula", value: "M = F d", quantities: { M: ["moment"], F: ["force"], d: ["perpendicular distance from the pivot", "distance"] } },
  charge: { type: "formula", value: "Q = I t", quantities: { Q: ["charge"], I: ["current"], t: ["time"] } },
  voltage: { type: "formula", value: "V = I R", quantities: { V: ["voltage", "potential difference"], I: ["current"], R: ["resistance"] } },
  power: { type: "formula", value: "P = I V", quantities: { P: ["power"], I: ["current"], V: ["voltage", "potential difference"] } },
  energy: { type: "formula", value: "E = I V t", quantities: { E: ["energy transferred", "energy"], I: ["current"], V: ["voltage", "potential difference"], t: ["time"] } },
  wave: { type: "formula", value: "v = f λ", quantities: { v: ["wave speed", "speed"], f: ["frequency"], λ: ["wavelength"] } },
  period: { type: "formula", value: "f = 1/T", quantities: { f: ["frequency"], T: ["time period", "period"] } },
  refraction: { type: "formula", value: "n = sin(i)/sin(r)", quantities: { n: ["refractive index"], i: ["angle of incidence"], r: ["angle of refraction"] } },
  critical: { type: "formula", value: "n = 1/sin(c)", quantities: { c: ["critical angle"], n: ["refractive index"] } },
  efficiency: {
    type: "formula",
    value: "e = u/t",
    quantities: { e: ["efficiency"], u: ["useful energy output", "useful energy"], t: ["total energy input", "total energy output", "total energy"] },
    alternatives: ["e = u/t * 100"]
  },
  work: { type: "formula", value: "W = F d", quantities: { W: ["work done"], F: ["force"], d: ["distance moved", "distance"] } },
  gpe: { type: "formula", value: "GPE = m g h", quantities: { GPE: ["gravitational potential energy"], m: ["mass"], g: ["gravitational field strength"], h: ["height"] } },
  ke: { type: "formula", value: "KE = 1/2 m v^2", quantities: { KE: ["kinetic energy"], m: ["mass"], v: ["speed", "velocity"] } },
  powerWork: { type: "formula", value: "P = W/t", quantities: { P: ["power"], W: ["work done", "energy transferred"], t: ["time taken", "time"] } },
  density: { type: "formula", value: "ρ = m/V", quantities: { ρ: ["density"], m: ["mass"], V: ["volume"] } },
  pressure: { type: "formula", value: "p = F/A", quantities: { p: ["pressure"], F: ["force"], A: ["area"] } },
  pressureDepth: {
    type: "formula",
    value: "p = h ρ g",
    quantities: { p: ["pressure difference", "pressure"], h: ["height", "depth"], ρ: ["density"], g: ["gravitational field strength"] }
  },
  // subscripts typed with an underscore (V_p) are listed as names
  turns: {
    type: "formula",
    value: "Vs = Vp*Ns/Np",
    quantities: {
      Vp: ["input voltage", "primary voltage", "voltage across the primary coil", "V_p"],
      Vs: ["output voltage", "secondary voltage", "voltage across the secondary coil", "V_s"],
      Np: ["number of turns on the primary coil", "number of turns on the primary", "primary turns", "N_p"],
      Ns: ["number of turns on the secondary coil", "number of turns on the secondary", "secondary turns", "N_s"]
    }
  },
  transformerPower: {
    type: "formula",
    value: "Is = Vp*Ip/Vs",
    quantities: {
      Vp: ["input voltage", "primary voltage", "V_p"],
      Ip: ["input current", "primary current", "I_p"],
      Vs: ["output voltage", "secondary voltage", "V_s"],
      Is: ["output current", "secondary current", "I_s"]
    }
  }
} satisfies Record<string, FormulaSpec>;

export type FormulaName = keyof typeof FORMULA;

/** Pearson's words for each formula, for the stem: "State the formula linking …". */
export const FORMULA_WORDS: Record<FormulaName, string> = {
  speed: "average speed, distance moved and time taken",
  acceleration: "acceleration, change in velocity and time taken",
  force: "force, mass and acceleration",
  weight: "weight, mass and gravitational field strength",
  momentum: "momentum, mass and velocity",
  moment: "moment, force and perpendicular distance from the pivot",
  charge: "charge, current and time",
  voltage: "voltage, current and resistance",
  power: "power, current and voltage",
  energy: "energy transferred, current, voltage and time",
  wave: "wave speed, frequency and wavelength",
  period: "frequency and time period",
  refraction: "refractive index, angle of incidence and angle of refraction",
  critical: "critical angle and refractive index",
  efficiency: "efficiency, useful energy output and total energy input",
  work: "work done, force and distance moved",
  gpe: "gravitational potential energy, mass, gravitational field strength and height",
  ke: "kinetic energy, mass and speed",
  powerWork: "power, work done and time taken",
  density: "density, mass and volume",
  pressure: "pressure, force and area",
  pressureDepth: "pressure difference, height, density and gravitational field strength",
  turns: "the input and output voltages of a transformer and the numbers of turns on its primary and secondary coils",
  transformerPower: "the input and output voltages and currents of a transformer that is 100% efficient"
};

/** Pearson's form of each formula, for mark schemes and explanations (inline LaTeX). */
export const FORMULA_LATEX: Record<FormulaName, string> = {
  speed: "\\(\\text{average speed} = \\frac{\\text{distance moved}}{\\text{time taken}}\\)",
  acceleration: "\\(a = \\frac{v - u}{t}\\)",
  force: "\\(F = m \\times a\\)",
  weight: "\\(W = m \\times g\\)",
  momentum: "\\(p = m \\times v\\)",
  moment: "\\(\\text{moment} = \\text{force} \\times \\text{perpendicular distance from the pivot}\\)",
  charge: "\\(Q = I \\times t\\)",
  voltage: "\\(V = I \\times R\\)",
  power: "\\(P = I \\times V\\)",
  energy: "\\(E = I \\times V \\times t\\)",
  wave: "\\(v = f \\times \\lambda\\)",
  period: "\\(f = \\frac{1}{T}\\)",
  refraction: "\\(n = \\frac{\\sin i}{\\sin r}\\)",
  critical: "\\(\\sin c = \\frac{1}{n}\\)",
  efficiency: "\\(\\text{efficiency} = \\frac{\\text{useful energy output}}{\\text{total energy input}}\\) (× 100%)",
  work: "\\(W = F \\times d\\)",
  gpe: "\\(\\text{GPE} = m \\times g \\times h\\)",
  ke: "\\(\\text{KE} = \\frac{1}{2} \\times m \\times v^{2}\\)",
  powerWork: "\\(P = \\frac{W}{t}\\)",
  density: "\\(\\rho = \\frac{m}{V}\\)",
  pressure: "\\(p = \\frac{F}{A}\\)",
  pressureDepth: "\\(p = h \\times \\rho \\times g\\)",
  turns: "\\(\\frac{V_p}{V_s} = \\frac{N_p}{N_s}\\)",
  transformerPower: "\\(V_p I_p = V_s I_s\\)"
};

/** A 1-mark "State the formula linking …" part. */
export function formulaPart(id: string, label: string, name: FormulaName) {
  return {
    id,
    label,
    stem: `State the formula linking ${FORMULA_WORDS[name]}.`,
    boxes: [{ id: "formula", label: "Formula:", answer: FORMULA[name] as FormulaSpec }],
    rule: { kind: "all" as const, marks: 1 },
    markScheme: [`B1 for ${FORMULA_LATEX[name]} in words or symbols, any rearrangement`],
    explanation: `${FORMULA_LATEX[name]}. Any correct rearrangement, in words or standard symbols, scores the mark; units in place of quantities do not.`
  };
}

// ---------------------------------------------------------------------------
// Written answers and choices
// ---------------------------------------------------------------------------

export type Point = { id: string; text: string; accept: string[][]; reject?: string[][] };

export function written(points: Point[], modelAnswer: string): WrittenSpec {
  return { type: "written", points: points.map((p) => ({ ...p })), modelAnswer };
}

export type Option = { id: string; text: string; feedback?: string };

export function choice(answer: string, options: Option[], fixedOrder = false): ChoiceSpec {
  return { type: "choice", options, answer, ...(fixedOrder ? { fixedOrder: true } : {}) };
}

/** Text for "M1 for substitution …"-style lines when the box marks the final answer only. */
export const CORRECT_ANSWER_NOTE = "The correct answer scores all the marks; a wrong answer scores none, because the working can't be seen.";
