// Indices and logarithms (pattern catalogue: content/further-pure/analysis/patterns/logarithms.md).
// Shared by the Paper 1 and Paper 2 templates; each pattern is { pick, accept, build }.
import type { Difficulty, Template } from "@/features/content/template";
import type { EquationSpec, ExactSpec, NumberSpec } from "@/features/marking/types";
import type { Rng } from "@/shared/lib/rng";
import { fracLatex, fracValue, fractionSpec, reduce } from "../../maths-b/lib/surds";

export { fracLatex, fracValue, fractionSpec, reduce };

export type Pattern<P> = Pick<Template<P>, "pick" | "accept" | "build">;

/** A log in LaTeX, bracketing a compound argument: "\log_{3} x", "\log_{2} (x + 1)". */
export function logL(base: number | string, arg: number | string): string {
  const a = String(arg);
  return `\\log_{${base}} ${/[+\-\s]/.test(a.replace(/^-/, "")) ? `(${a})` : a}`;
}

/** "3x", "x", "-x", "-2x" (coefficient in front of a letter or expression). */
export function times(c: number, body: string): string {
  if (c === 1) return body;
  if (c === -1) return `-${body}`;
  return `${c}${body}`;
}

/** Signed terms joined: [[2, "a"], [-1, "b"], [3, ""]] -> "2a - b + 3". A zero coefficient is left out. */
export function joinTerms(terms: Array<[number, string]>): string {
  const parts = terms.filter(([c]) => c !== 0);
  if (parts.length === 0) return "0";
  return parts
    .map(([c, body], i) => {
      const size = Math.abs(c);
      const text = body === "" ? `${size}` : times(size, body);
      if (i === 0) return c < 0 ? `-${text}` : text;
      return `${c < 0 ? "-" : "+"} ${text}`;
    })
    .join(" ");
}

/** "2x + 3", "x - 1", "4x" */
export const linear = (m: number, c: number, v = "x") => joinTerms([[m, v], [c, ""]]);

/** base^(p/q) in LaTeX: "3^{4}", "2^{\frac{1}{3}}", "5^{-2}". */
export function powL(base: number, p: number, q = 1): string {
  return `${base}^{${fracLatex(p, q)}}`;
}

/** The value of base^(p/q) as an exact answer: a number when it is a modest rational, else the power. */
export function powSpec(base: number, p: number, q = 1): ExactSpec {
  const [n, d] = reduce(p, q);
  if (d === 1 && Math.abs(n) <= 12 && base ** Math.abs(n) <= 1_000_000) {
    return n >= 0 ? { type: "exact", value: `${base ** n}` } : { type: "exact", value: `1/${base ** -n}` };
  }
  return { type: "exact", value: d === 1 ? `${base}^(${n})` : `${base}^(${n}/${d})` };
}

/** How the value of base^(p/q) is written in a worked answer. */
export function powAnswerL(base: number, p: number, q = 1): string {
  const [n, d] = reduce(p, q);
  if (d === 1 && Math.abs(n) <= 12 && base ** Math.abs(n) <= 1_000_000) {
    return n >= 0 ? `${base ** n}` : `\\frac{1}{${base ** -n}}`;
  }
  return powL(base, n, d);
}

/** Any equal value (working boxes): "5/2" accepts 2.5 and 5/2. */
export const valueSpec = (p: number, q = 1): ExactSpec => ({ type: "exact", value: fracValue(p, q) });

export const num = (value: number): NumberSpec => ({ type: "number", value });
export const sf3 = (value: number): NumberSpec => ({ type: "number", value: Number(value.toPrecision(3)), accuracy: { kind: "sf", sf: 3 } });
export const equation = (value: string, variables: string[]): EquationSpec => ({ type: "equation", value, variables });

/** Integer n with base^n = value, or null. */
export function exponentOf(value: number, base: number): number | null {
  if (value <= 0) return null;
  const n = Math.round(Math.log(value) / Math.log(base));
  return Math.abs(base ** n - value) < 1e-9 * Math.max(1, value) ? n : null;
}

const coprime = (a: number, b: number) => reduce(a, b)[1] === Math.abs(b) && reduce(a, b)[0] === a;

// ---------------------------------------------------------------------------
// IL1 · Evaluate a log, or find an unknown base or argument
// ---------------------------------------------------------------------------

type IL1 =
  | { kind: "base"; a: number; p: number; q: number } // log_a k = p/q with k = a^(p/q): find a
  | { kind: "evaluate"; c: number; p: number; q: number } // log_{c^q} c^p: find the value p/q
  | { kind: "inside"; a: number; n: number; m: number; c: number }; // log_a(mx + c) = n: find x

export const il1: Pattern<IL1> = {
  pick(rng: Rng, difficulty: Difficulty): IL1 {
    if (difficulty === "hard") {
      return { kind: "inside", a: rng.int(2, 7), n: rng.pick([-1, 2, 3, 4]), m: rng.int(2, 9), c: rng.int(-9, 9) };
    }
    if (difficulty === "easy") {
      return rng.bool()
        ? { kind: "base", a: rng.int(2, 9), p: rng.int(2, 4), q: 1 }
        : { kind: "evaluate", c: rng.int(2, 9), p: rng.pick([-3, -2, -1, 2, 3, 4]), q: 1 };
    }
    const c = rng.pick([2, 3, 5]);
    const q = rng.pick([2, 3]);
    const p = rng.pick([-2, -1, 1, 2, 3, 4, 5]);
    return rng.bool() ? { kind: "base", a: c, p, q } : { kind: "evaluate", c, p, q };
  },
  accept(v, difficulty) {
    if (v.kind === "base") {
      if (difficulty === "easy") return v.a ** v.p <= 10_000;
      // medium: a = c^q, k = c^p; p/q not whole, positive, k not 1
      return v.p > 0 && v.p !== v.q && coprime(v.p, v.q) && v.a ** v.p <= 3125 && v.a ** v.q <= 125;
    }
    if (v.kind === "evaluate") {
      if (difficulty === "easy") return v.c ** Math.abs(v.p) <= 10_000;
      return v.p !== 0 && coprime(v.p, v.q) && v.c ** Math.abs(v.p) <= 3125 && v.c ** v.q <= 125;
    }
    const top = v.n >= 0 ? v.a ** v.n - v.c : 1 - v.c * v.a;
    return v.c !== 0 && top !== 0 && v.a ** v.n <= 2500;
  },
  build(v) {
    if (v.kind === "base") {
      // medium: the base is c^q (c = v.a); easy: the base is a, the number a^p
      const base = v.q === 1 ? v.a : v.a ** v.q;
      const k = v.a ** v.p;
      const power = fracLatex(v.p, v.q);
      const wrongWay = k ** (v.p / v.q);
      const errors =
        Number.isFinite(wrongWay) && Math.abs(wrongWay - base) > 0.01 && wrongWay < 1e7
          ? [{ match: sf3(wrongWay), feedback: `\\(\\log_{a} ${k} = ${power}\\) means \\(a^{${power}} = ${k}\\), not \\(a = ${k}^{${power}}\\).` }]
          : [];
      return {
        stem: "",
        parts: [
          {
            id: "a",
            label: "",
            stem: `Given that \\(${logL("a", k)} = ${power}\\), find the value of \\(a\\).`,
            boxes: [
              { id: "work", label: "Working: the statement in index form", answer: equation(v.q === 1 ? `a^${v.p} = ${k}` : `a^(${v.p}/${v.q}) = ${k}`, ["a"]) },
              { id: "a", label: "\\(a =\\)", answer: num(base), commonErrors: errors }
            ],
            rule: { kind: "final", final: "a", marks: 2, method: [{ box: "work", marks: 1 }] },
            markScheme: [`M1 for writing the log in index form: \\(a^{${power}} = ${k}\\)`, `A1 for \\(a = ${base}\\) cao`],
            explanation: `\\(\\log_{a} b = c\\) means \\(a^{c} = b\\), so \\(a^{${power}} = ${k}\\). ${
              v.q === 1
                ? `\\(${k} = ${v.a}^{${v.p}}\\), so \\(a = ${base}\\).`
                : `Raise both sides to the power \\(${fracLatex(v.q, v.p)}\\): \\(a = ${k}^{${fracLatex(v.q, v.p)}}\\). As \\(${k} = ${v.a}^{${v.p}}\\), \\(a = ${v.a}^{${v.q}} = ${base}\\).`
            }`
          }
        ]
      };
    }
    if (v.kind === "evaluate") {
      const base = v.c ** v.q;
      const argL = v.p >= 0 ? `${v.c ** v.p}` : `\\frac{1}{${v.c ** -v.p}}`;
      const answer = fracLatex(v.p, v.q);
      return {
        stem: "",
        parts: [
          {
            id: "a",
            label: "",
            stem: `Find the exact value of \\(${logL(base, argL)}\\).`,
            boxes: [
              { id: "work", label: `Working: with \\(y = ${logL(base, argL)}\\), the equation in index form`, answer: equation(`${base}^y = ${v.p >= 0 ? v.c ** v.p : `1/${v.c ** -v.p}`}`, ["y"]) },
              { id: "y", label: "Value:", answer: fractionSpec(v.p, v.q) }
            ],
            rule: { kind: "final", final: "y", marks: 2, method: [{ box: "work", marks: 1 }] },
            markScheme: [`M1 for \\(${base}^{y} = ${argL}\\) (or both as powers of ${v.c})`, `A1 for \\(${answer}\\) cao`],
            explanation: `Let \\(y = ${logL(base, argL)}\\), so \\(${base}^{y} = ${argL}\\). Write both as powers of ${v.c}: \\(${base} = ${v.c}^{${v.q}}\\) and \\(${argL} = ${v.c}^{${v.p}}\\). So ${v.q === 1 ? `\\(y = ${answer}\\)` : `\\(${v.q}y = ${v.p}\\) and \\(y = ${answer}\\)`}.`
          }
        ]
      };
    }
    const { a, n, m, c } = v;
    const inside = linear(m, c);
    const an = a ** n;
    const anL = n >= 0 ? `${an}` : `\\frac{1}{${a}}`;
    const [xTop, xBottom] = reduce(n >= 0 ? an - c : 1 - c * a, n >= 0 ? m : m * a);
    const wrongTop = reduce(n * a - c, m);
    const errors =
      n > 0 && (wrongTop[0] !== xTop || wrongTop[1] !== xBottom)
        ? [{ match: fractionSpec(wrongTop[0], wrongTop[1]), feedback: `\\(${logL(a, `\\ldots`)} = ${n}\\) means the bracket equals \\(${a}^{${n}}\\), not \\(${n} \\times ${a}\\).` }]
        : [];
    return {
      stem: "",
      parts: [
        {
          id: "a",
          label: "",
          stem: `Solve \\(${logL(a, inside)} = ${n}\\).\nGive \\(x\\) as a whole number or a fraction in lowest terms.`,
          boxes: [
            { id: "work", label: "Working: the equation without the log", answer: equation(`${inside} = ${n >= 0 ? an : `1/${a}`}`, ["x"]) },
            { id: "x", label: "\\(x =\\)", answer: fractionSpec(xTop, xBottom), commonErrors: errors }
          ],
          rule: { kind: "final", final: "x", marks: 3, method: [{ box: "work", marks: 1 }] },
          markScheme: [
            `M1 for writing the log in index form: \\(${inside} = ${a}^{${n}}\\)`,
            `M1 for solving their linear equation`,
            `A1 for \\(x = ${fracLatex(xTop, xBottom)}\\) cao`
          ],
          explanation: `\\(\\log_{${a}} N = ${n}\\) means \\(N = ${a}^{${n}} = ${anL}\\). So \\(${inside} = ${anL}\\), \\(${m}x = ${anL} ${c < 0 ? "+" : "-"} ${Math.abs(c)}\\) and \\(x = ${fracLatex(xTop, xBottom)}\\).`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// IL2 · Change every log to one base and solve
// ---------------------------------------------------------------------------

/** coef · log_{a^e} (x^r) */
type Term = { coef: number; e: number; r: number };
type IL2 =
  | { kind: "x"; a: number; terms: Term[]; n: number }
  | { kind: "base"; p: number; js: number[]; K: number };

/** Sum of coef·r/e as a fraction over 4 (e is 1, 2 or 4). */
const quarterSum = (terms: Term[], halve = true) => terms.reduce((s, t) => s + (t.coef * t.r * 4) / (halve ? t.e : 1), 0);

const termL = (a: number, t: Term, i: number) => {
  const body = logL(a ** t.e, t.r === 1 ? "x" : `x^{${t.r}}`);
  const size = Math.abs(t.coef);
  const text = size === 1 ? body : `${size}${body}`;
  return i === 0 ? (t.coef < 0 ? `-${text}` : text) : `${t.coef < 0 ? "-" : "+"} ${text}`;
};

export const il2: Pattern<IL2> = {
  pick(rng, difficulty) {
    if (difficulty === "hard") {
      const p = rng.pick([2, 3, 5]);
      const js = rng.shuffle([1, 2, 3, 4]).slice(0, rng.int(2, 3)).sort();
      return { kind: "base", p, js, K: rng.int(2, 7) };
    }
    const a = rng.pick([2, 3, 5]);
    if (difficulty === "easy") {
      const es = rng.shuffle([1, 2, 4]).slice(0, 2).sort();
      return { kind: "x", a, terms: es.map((e) => ({ coef: rng.int(1, 3), e, r: 1 })), n: rng.int(2, 5) };
    }
    const terms = [1, 2, 4].map((e) => ({ coef: rng.pick([-2, -1, 1, 1, 2, 3]), e, r: 1 }));
    terms[rng.int(0, 2)].r = rng.int(2, 3);
    return { kind: "x", a, terms: rng.shuffle(terms), n: rng.pick([-2, -1, 2, 3, 4, 5]) };
  },
  accept(v) {
    if (v.kind === "base") {
      const J = v.js.reduce((s, j) => s + j, 0);
      return J % v.K !== 0 && v.p ** Math.max(...v.js) <= 625;
    }
    const s = quarterSum(v.terms);
    return s > 0 && s % 4 !== 0 && v.a ** Math.abs(v.n) <= 100_000 && quarterSum(v.terms, false) !== 0;
  },
  build(v, difficulty) {
    if (v.kind === "base") {
      const { p, js, K } = v;
      const J = js.reduce((s, j) => s + j, 0);
      const lhs = js.map((j) => logL("b", p ** j)).join(" + ");
      const [bn, bd] = reduce(J, K);
      const sum = js.reduce((s, j) => s + p ** j, 0);
      return {
        stem: "",
        parts: [
          {
            id: "a",
            label: "",
            stem: `Solve \\(${lhs} = ${K}\\), where \\(b > 0\\).\nGive your answer in the form \\(${p}^{k}\\), where \\(k\\) is a fraction.`,
            boxes: [
              { id: "logp", label: `Working: \\(${logL("b", p)} =\\)`, answer: valueSpec(K, J) },
              {
                id: "b",
                label: "\\(b =\\)",
                answer: { type: "exact", value: `${p}^(${bn}/${bd})` },
                commonErrors: [
                  { match: { type: "exact", value: `${p}^(${K}/${J})` }, feedback: `\\(${logL("b", p)} = ${fracLatex(K, J)}\\) means \\(b^{${fracLatex(K, J)}} = ${p}\\), so \\(b = ${p}^{${fracLatex(J, K)}}\\), not \\(${p}^{${fracLatex(K, J)}}\\).` },
                  { match: sf3(sum ** (1 / K)), feedback: `Logs can't be added by adding what is inside: \\(\\log_b m + \\log_b n = \\log_b (mn)\\). Write each number as a power of ${p} and use the power law.` }
                ]
              }
            ],
            rule: { kind: "final", final: "b", marks: 5, method: [{ box: "logp", marks: 3 }] },
            markScheme: [
              `M1 for writing each number as a power of ${p}: ${js.map((j) => `\\(${logL("b", p ** j)} = ${j}${logL("b", p)}\\)`).join(", ")}`,
              `dM1 for collecting: \\(${J}${logL("b", p)} = ${K}\\)`,
              `A1 for \\(${logL("b", p)} = ${fracLatex(K, J)}\\)`,
              `M1 for index form: \\(b^{${fracLatex(K, J)}} = ${p}\\)`,
              `A1 for \\(b = ${powL(p, bn, bd)}\\) cao`
            ],
            explanation: `Each number is a power of ${p}, so by the power law ${js.map((j) => `\\(${logL("b", p ** j)} = ${j}${logL("b", p)}\\)`).join(", ")}. The equation becomes \\(${J}${logL("b", p)} = ${K}\\), so \\(${logL("b", p)} = ${fracLatex(K, J)}\\). In index form \\(b^{${fracLatex(K, J)}} = ${p}\\), so \\(b = ${powL(p, bn, bd)}\\).`
          }
        ]
      };
    }
    const { a, terms, n } = v;
    const s4 = quarterSum(terms);
    const lhs = terms.map((t, i) => termL(a, t, i)).join(" ");
    const [Kn, Kd] = reduce(n * s4, 4);
    const S = fracLatex(s4, 4);
    // change of base forgotten: log_{a^e} x read as log_a x
    const naive = quarterSum(terms, false);
    const [wn, wd] = reduce(Kn * 4, Kd * naive);
    const naiveSpec = powSpec(a, wn, wd);
    const answer = powSpec(a, n);
    const errors =
      wn * 1 !== n * wd
        ? [{ match: naiveSpec, feedback: `Change every log to base ${a} first: \\(${logL(a ** 2, "x")} = \\frac{${logL(a, "x")}}{2}\\) because \\(${a ** 2} = ${a}^{2}\\).` }]
        : [];
    const steps = terms
      .filter((t) => t.e !== 1 || t.r !== 1)
      .map((t) => `\\(${logL(a ** t.e, t.r === 1 ? "x" : `x^{${t.r}}`)} = ${t.r === t.e ? "" : fracLatex(t.r, t.e)}${logL(a, "x")}\\)`)
      .filter((text, i, all) => all.indexOf(text) === i);
    const easy = difficulty === "easy";
    return {
      stem: "",
      parts: [
        {
          id: "a",
          label: "",
          stem: `Solve \\(${lhs} = ${fracLatex(Kn, Kd)}\\).\nShow clear algebraic working.${easy ? "" : " Give \\(x\\) exactly."}`,
          boxes: [
            { id: "coef", label: `Working: the equation as \\(k${logL(a, "x")} = ${fracLatex(Kn, Kd)}\\), where \\(k =\\)`, answer: valueSpec(s4, 4) },
            { id: "logx", label: `Working: \\(${logL(a, "x")} =\\)`, answer: num(n) },
            { id: "x", label: "\\(x =\\)", answer, commonErrors: errors }
          ],
          rule: { kind: "final", final: "x", marks: easy ? 4 : 6, method: [{ box: "coef", marks: easy ? 1 : 2 }, { box: "logx", marks: easy ? 1 : 2 }] },
          markScheme: [
            `M1 for changing every log to base ${a}: ${steps.join(", ")}`,
            ...(easy
              ? [`M1 for collecting and rearranging: \\(${S}${logL(a, "x")} = ${fracLatex(Kn, Kd)}\\), so \\(${logL(a, "x")} = \\ldots\\)`]
              : [`dM1 for collecting the terms: \\(${S}${logL(a, "x")} = ${fracLatex(Kn, Kd)}\\)`, `ddM1 for rearranging to \\(${logL(a, "x")} = \\ldots\\)`]),
            `A1 for \\(${logL(a, "x")} = ${n}\\)`,
            ...(easy ? [`A1 for \\(x = ${powAnswerL(a, n)}\\) cao`] : [`M1 for index form: \\(x = ${powL(a, n)}\\)`, `A1 for \\(x = ${powAnswerL(a, n)}\\) cao`])
          ],
          explanation: `Change every log to base ${a}, using \\(\\log_{${a}^{e}} x = \\frac{1}{e}${logL(a, "x")}\\) and the power law: ${steps.join(", ")}. Collecting, \\(${S}${logL(a, "x")} = ${fracLatex(Kn, Kd)}\\), so \\(${logL(a, "x")} = ${n}\\) and \\(x = ${powL(a, n)}${powAnswerL(a, n) === powL(a, n) ? "" : ` = ${powAnswerL(a, n)}`}\\).`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// IL3 · An equation that becomes a quadratic in log_a x
// ---------------------------------------------------------------------------

/** p·log_a x + q·log_x a = K with log_a x = y1 or y2 (fractions [n, d]). Hard writes K as c·log_{g^v} g^u. */
type IL3 = { a: number; p: number; q: number; K: number; y1: [number, number]; y2: [number, number]; rhs?: { c: number; g: number; u: number; v: number } };

export const il3: Pattern<IL3> = {
  pick(rng, difficulty) {
    const a = rng.pick([2, 3, 5, 7]);
    if (difficulty === "easy") {
      const r = rng.int(2, 5) * (rng.bool(0.25) ? -1 : 1);
      // y + 1/y = (r² + 1)/r: K is a fraction, so write the equation times r
      return { a, p: Math.abs(r), q: Math.abs(r), K: (r * r + 1) * Math.sign(r), y1: [r, 1], y2: [1, r] };
    }
    const y1 = rng.pick([-3, -2, -1, 1, 2, 3, 4]);
    const t = rng.pick([2, 3]);
    const s = rng.pick([-2, -1, 1, 2, 4, 5]);
    const params: IL3 = { a, p: t, q: s * y1, K: t * y1 + s, y1: [y1, 1], y2: [s, t] };
    if (difficulty === "hard") {
      const g = rng.pick([2, 3]);
      const v = rng.pick([2, 3]);
      const u = rng.int(1, 7);
      params.rhs = { c: (params.K * v) / u, g, u, v };
    }
    return params;
  },
  accept(v, difficulty) {
    const [n2, d2] = reduce(v.y2[0], v.y2[1]);
    if (n2 === v.y1[0] * d2 && d2 === v.y1[1]) return false;
    if (difficulty === "easy") return true;
    if (d2 === 1 || v.q === 0 || v.K === 0) return false;
    if (!v.rhs) return true;
    const { c, g, u, v: w } = v.rhs;
    return Number.isInteger(c) && c >= 1 && c <= 6 && u % w !== 0 && g ** u <= 729;
  },
  build(v, difficulty) {
    const { a, p, q, K, y1, y2, rhs } = v;
    const la = logL(a, "x");
    const lx = logL("x", a);
    const lhs = joinTerms([[p, la], [q, lx]]);
    const rhsL = rhs ? `${rhs.c === 1 ? "" : rhs.c}${logL(rhs.g ** rhs.v, rhs.g ** rhs.u)}` : `${K}`;
    const ys = [reduce(...y1), reduce(...y2)];
    const quadL = joinTerms([[p, "y^{2}"], [-K, "y"], [q, ""]]) + " = 0";
    const xAnswers = ys.map(([n, d]) => powSpec(a, n, d));
    const xL = ys.map(([n, d]) => powAnswerL(a, n, d));
    const yL = ys.map(([n, d]) => fracLatex(n, d));
    const boxes = [
      ...(rhs ? [{ id: "k", label: `Working: the value of \\(${rhsL}\\)`, answer: num(K) }] : []),
      { id: "y", label: `Working: the values of \\(${la}\\)`, answer: { type: "set" as const, items: ys.map(([n, d]) => valueSpec(n, d)) } },
      {
        id: "x",
        label: "\\(x =\\)",
        answer: { type: "set" as const, items: xAnswers },
        commonErrors: [{ match: { type: "set" as const, items: ys.map(([n, d]) => valueSpec(n, d)) }, feedback: `These are the values of \\(${la}\\). Write each in index form: \\(x = ${a}^{y}\\).` }]
      }
    ];
    const method = [...(rhs ? [{ box: "k", marks: 1 }] : []), { box: "y", marks: 4 }];
    return {
      stem: "",
      parts: [
        {
          id: "a",
          label: "",
          stem: `Solve the equation\n\\(${lhs} = ${rhsL}\\)\nGive your answers exactly. Show clear algebraic working.`,
          boxes,
          rule: { kind: "final", final: "x", marks: rhs ? 7 : 6, method },
          markScheme: [
            ...(rhs ? [`B1 for \\(${rhsL} = ${K}\\)`] : []),
            `M1 for \\(${lx} = \\frac{1}{${la}}\\)`,
            `dM1 for multiplying through by \\(${la}\\) to get a three-term quadratic: \\(${quadL}\\), with \\(y = ${la}\\)`,
            `ddM1 for solving their quadratic`,
            `A1 for \\(${la} = ${yL[0]}\\) and \\(${yL[1]}\\)`,
            `M1 for using index form for at least one value: \\(x = ${a}^{y}\\)`,
            `A1 for \\(x = ${xL[0]}\\) and \\(x = ${xL[1]}\\) (exact)`
          ],
          explanation: `${rhs ? `First, \\(${logL(rhs.g ** rhs.v, rhs.g ** rhs.u)} = \\frac{${rhs.u}}{${rhs.v}}\\) (both numbers are powers of ${rhs.g}), so the right-hand side is \\(${K}\\). ` : ""}Change base: \\(${lx} = \\frac{1}{${la}}\\). Let \\(y = ${la}\\): \\(${p === 1 ? "" : p}y ${q < 0 ? "-" : "+"} \\frac{${Math.abs(q)}}{y} = ${K}\\). Multiply by \\(y\\): \\(${quadL}\\), which factorises to give \\(y = ${yL[0]}\\) or \\(y = ${yL[1]}\\). Then \\(x = ${a}^{y}\\): \\(x = ${xL[0]}\\) or \\(x = ${xL[1]}\\).`
        }
      ]
    };
  }
};
