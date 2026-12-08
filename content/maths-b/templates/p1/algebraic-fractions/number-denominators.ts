// AF1: add or subtract fractions with number denominators (pattern catalogue: algebraic-fractions.md).
// Pearson (Nov 2024 P1 Q14): M2 for a fully correct expression over a common denominator, A1 in its
// simplest form, do not isw. Our M2 box is the numerator over the lowest common denominator.
// Easy: an addition, coprime denominators. Medium: a subtraction with a number in front of a bracket.
// Hard: denominators with a common factor, so the lowest common denominator isn't their product.
import { defineTemplate } from "@/features/content/template";
import { add, gcd, mul, polyLatex, polyValue, type Poly } from "../../../lib/algebra";
import { anySpec, fractionSpec, polyOverNumberLatex, polyOverNumberValue, reduceOverNumber } from "../../../lib/fractions-algebra";

type Params = { letter: number; a: number; b: number; c: number; d: number; m: number; n: number; k: number; pair: number };

const LETTERS = ["x", "y", "n", "t", "p", "w"];
const SHARED: [number, number][] = [[4, 6], [6, 8], [6, 9], [4, 10], [8, 12], [6, 10], [9, 12], [10, 15]];

export default defineTemplate<Params>({
  id: "mb1-algebraic-fractions-number-denominators",
  subject: "maths-b",
  paper: 1,
  topic: "algebraic-fractions",
  specRefs: ["3F"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AF1: add or subtract fractions with number denominators",
  pick: (rng) => ({
    letter: rng.int(0, LETTERS.length - 1),
    a: rng.int(1, 5),
    b: rng.int(-7, 7),
    c: rng.int(1, 5),
    d: rng.int(-7, 7),
    m: rng.int(2, 7),
    n: rng.int(2, 7),
    k: rng.int(2, 5),
    pair: rng.int(0, SHARED.length - 1)
  }),
  accept: (p, difficulty) => {
    if (p.b === 0 || p.d === 0) return false;
    const q = parts(p, difficulty);
    if (!q) return false;
    // the answer has an x term and a number term, and isn't a whole-number expression
    return q.N[0] !== 0 && q.N[1] !== 0 && reduceOverNumber(q.N, q.L)[1] !== 1;
  },
  build: (p, difficulty) => {
    const x = LETTERS[p.letter];
    const q = parts(p, difficulty)!;
    const [top, bottom] = reduceOverNumber(q.N, q.L);
    const op = q.minus ? "-" : "+";
    const first = q.k === 1 ? `\\frac{${polyLatex(q.one, x)}}{${q.m}}` : `\\frac{${q.k}(${polyLatex(q.one, x)})}{${q.m}}`;
    const shown = `${first} ${op} \\frac{${polyLatex(q.two, x)}}{${q.n}}`;
    const s1 = q.L / q.m;
    const s2 = q.L / q.n;
    const part1 = mul([s1 * q.k], q.one);
    const part2 = mul([s2], q.two);
    const second = polyLatex(part2, x);
    const working = q.minus ? `${polyLatex(part1, x)} - (${second})` : `${polyLatex(part1, x)} ${second.startsWith("-") ? `- ${second.slice(1)}` : `+ ${second}`}`;
    // the usual slip: only the first term of the second numerator is subtracted
    const slip = add(part1, [-part2[0], part2[1]]);
    const cancelled = gcd(gcd(q.N[0], q.N[1]), q.L) > 1;
    return {
      stem: `Write \\(${shown}\\) as a single fraction in its simplest form.`,
      parts: [
        {
          id: "a",
          label: "",
          stem: "",
          boxes: [
            { id: "num", label: `Working: the numerator when both fractions are written over ${q.L}`, answer: anySpec(polyValue(q.N, x), x) },
            {
              id: "ans",
              answer: fractionSpec(polyOverNumberValue(top, bottom, x), x),
              commonErrors: q.minus ? [{ match: anySpec(polyOverNumberValue(slip, q.L, x), x), feedback: `Subtract the whole of the second numerator: \\(-${s2}(${polyLatex(q.two, x)}) = ${polyLatex(mul([-1], part2), x)}\\).` }] : []
            }
          ],
          rule: { kind: "final", final: "ans", marks: 3, method: [{ box: "num", marks: 2 }] },
          markScheme: [`M2 for a correct numerator over ${q.L}, e.g. \\(${working}\\) or \\(${polyLatex(q.N, x)}\\)`, `A1 for \\(${polyOverNumberLatex(top, bottom, x)}\\) oe in its simplest form`],
          explanation:
            `The lowest common denominator of ${q.m} and ${q.n} is ${q.L}.\n` +
            `Multiply the first numerator by ${s1} and the second by ${s2}: \\(\\frac{${working}}{${q.L}} = \\frac{${polyLatex(q.N, x)}}{${q.L}}\\).` +
            (cancelled ? `\nCancel the common factor ${q.L / bottom}: \\(${polyOverNumberLatex(top, bottom, x)}\\).` : "")
        }
      ]
    };
  }
});

/** The two numerators, denominators, the lowest common denominator L and the combined numerator N. */
function parts({ a, b, c, d, m, n, k, pair }: Params, difficulty: string) {
  let one: Poly = [a, b];
  let kk = 1;
  let minus = false;
  let [mm, nn] = [m, n];
  if (difficulty === "easy") {
    if (gcd(m, n) !== 1) return null;
  } else if (difficulty === "medium") {
    if (gcd(m, n) !== 1) return null;
    one = [1, b];
    kk = k;
    minus = true;
    if (gcd(k, m) !== 1) return null;
  } else {
    [mm, nn] = SHARED[pair];
    minus = true;
  }
  const two: Poly = [c, d];
  if (mm === nn) return null;
  const L = (mm * nn) / gcd(mm, nn);
  const N = add(mul([(L / mm) * kk], one), mul([L / nn], two), minus ? -1 : 1);
  return { one, two, k: kk, m: mm, n: nn, L, N, minus };
}
