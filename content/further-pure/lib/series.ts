// Arithmetic and geometric series (pattern catalogue: content/further-pure/analysis/patterns/series.md),
// patterns SR1–SR6. Shared by Paper 1 and Paper 2.
import type { QuestionContent } from "@/features/content/template";
import type { ExactSpec } from "@/features/marking/types";
import { equation, joinTerms, num, sf3, type Pattern } from "./logs";
import { polyL, polyText } from "./quadratics";
import { add, div, latex, mul, neg, pow, Q, sub, text, type Q as Rat } from "./rational";
import { quotient, quotientExpr, quotientLatex } from "./surds";

const exact = (a: Rat): ExactSpec => ({ type: "exact", value: text(a), simplestFraction: true, decimalOk: true });
const sign = (rng: { bool(): boolean }) => (rng.bool() ? 1 : -1);
/** Sum of an AP: n/2 (2a + (n − 1)d). */
const apSum = (a: number, d: number, n: number) => (n * (2 * a + (n - 1) * d)) / 2;
/** "pr + q" in LaTeX. */
const linR = (p: number, q: number, v = "r") => joinTerms([[p, v], [q, ""]]);
/** First terms of a sequence, "5 + 9 + 13 + \ldots". */
const seriesL = (terms: Rat[]) => `${terms.map(latex).join(" + ").replace(/\+ -/g, "- ")} + \\ldots`;

// ---------------------------------------------------------------------------
// SR1 · Evaluate a sum in Σ notation
// ---------------------------------------------------------------------------

/**
 * easy:   Σ_{r=1}^{n} (pr + q)
 * medium: Σ_{r=m}^{n} (pr + q), or Σ_{r=1}^{∞} k(u/v)^r
 * hard:   the greatest n with Σ_{r=1}^{n} (pr + q) < L
 */
type SR1 = { p: number; q: number; m: number; n: number; geo: boolean; k: number; u: number; v: number; extra: number };

export const sr1: Pattern<SR1> = {
  pick(rng, difficulty) {
    return {
      p: rng.int(2, 9),
      q: rng.int(-6, 9),
      m: difficulty === "medium" ? rng.int(10, 30) : 1,
      n: difficulty === "hard" ? rng.int(12, 40) : rng.int(15, 60),
      geo: difficulty === "medium" && rng.bool(),
      k: rng.int(2, 20),
      u: rng.int(1, 5) * sign(rng),
      v: rng.int(2, 7),
      extra: rng.int(1, 9)
    };
  },
  accept(v, difficulty) {
    if (v.p + v.q === 0) return false;
    if (difficulty === "medium" && v.geo) return Math.abs(v.u) < v.v && Q(v.u, v.v)[1] === v.v;
    if (difficulty === "medium") return v.n - v.m >= 10;
    if (difficulty === "hard") {
      const below = apSum(v.p + v.q, v.p, v.n);
      const above = apSum(v.p + v.q, v.p, v.n + 1);
      return v.q > -v.p && below > 0 && above - below > v.extra;
    }
    return true;
  },
  build(v, difficulty): QuestionContent {
    const { p, q, n } = v;
    if (difficulty === "medium" && v.geo) {
      const r = Q(v.u, v.v);
      const a = mul(Q(v.k), r);
      const S = div(a, sub(Q(1), r));
      const ratio = v.u < 0 ? `\\left(-\\frac{${-v.u}}{${v.v}}\\right)` : `\\left(\\frac{${v.u}}{${v.v}}\\right)`;
      return {
        stem: "",
        parts: [
          {
            id: "a",
            label: "",
            stem: `Find the exact value of \\(\\sum_{r=1}^{\\infty} ${v.k}${ratio}^{r}\\).`,
            boxes: [
              { id: "first", label: "Working: the first term", answer: exact(a) },
              { id: "sum", label: "Sum:", answer: exact(S), commonErrors: [{ match: exact(div(Q(v.k), sub(Q(1), r))), feedback: "The sum starts at \\(r = 1\\), so the first term is \\(" + `${v.k} \\times ${latex(r)}` + "\\), not \\(" + v.k + "\\)." }] }
            ],
            rule: { kind: "final", final: "sum", marks: 3, method: [{ box: "first", marks: 1 }] },
            markScheme: [`B1 for \\(a = ${latex(a)}\\) and \\(r = ${latex(r)}\\)`, `M1 for \\(\\frac{a}{1 - r}\\)`, `A1 for \\(${latex(S)}\\)`],
            explanation: `This is a geometric series with first term \\(a = ${v.k} \\times ${latex(r)} = ${latex(a)}\\) and common ratio \\(r = ${latex(r)}\\). As \\(|r| < 1\\), \\(S_{\\infty} = \\frac{a}{1 - r} = \\frac{${latex(a)}}{${latex(sub(Q(1), r))}} = ${latex(S)}\\).`
          }
        ]
      };
    }
    const first = p * v.m + q;
    const count = n - v.m + 1;
    const last = p * n + q;
    if (difficulty !== "hard") {
      const S = apSum(first, p, count);
      return {
        stem: "",
        parts: [
          {
            id: "a",
            label: "",
            stem: `Find the value of \\(\\sum_{r=${v.m}}^{${n}} (${linR(p, q)})\\).`,
            boxes: [
              { id: "count", label: "Working: the number of terms", answer: num(count), commonErrors: v.m > 1 ? [{ match: num(count - 1), feedback: `From \\(r = ${v.m}\\) to \\(r = ${n}\\) there are \\(${n} - ${v.m} + 1 = ${count}\\) terms.` }] : [] },
              { id: "sum", label: "Sum:", answer: num(S) }
            ],
            rule: { kind: "final", final: "sum", marks: 3, method: [{ box: "count", marks: 1 }] },
            markScheme: [`B1 for ${count} terms, first term \\(${first}\\), common difference \\(${p}\\)`, `M1 for \\(\\frac{${count}}{2}(${first} + ${last})\\) or \\(\\frac{n}{2}(2a + (n - 1)d)\\)`, `A1 for \\(${S}\\)`],
            explanation: `The terms form an arithmetic series: first term \\(${p} \\times ${v.m} ${q < 0 ? "-" : "+"} ${Math.abs(q)} = ${first}\\), last term \\(${last}\\), and \\(${count}\\) terms. Sum \\(= \\frac{${count}}{2}(${first} + ${last}) = ${S}\\).`
          }
        ]
      };
    }
    // hard: S_n = (p/2) n² + (q + p/2) n
    const below = apSum(p + q, p, n);
    const L = below + v.extra;
    const Sn = [Q(p, 2), Q(2 * q + p, 2)];
    const SnText = `${text(Sn[0])}*n^2 + ${text(Sn[1])}*n`;
    const SnL = `${latex(Sn[0])}n^{2} ${Sn[1][0] < 0 ? "-" : "+"} ${latex([Math.abs(Sn[1][0]), Sn[1][1]])}n`;
    return {
      stem: "",
      parts: [
        {
          id: "a",
          label: "",
          stem: `Find the greatest value of \\(n\\) for which \\(\\sum_{r=1}^{n} (${linR(p, q)}) < ${L}\\).`,
          boxes: [
            { id: "sn", label: "Working: the sum in terms of \\(n\\)", answer: { type: "expression", value: SnText, variables: ["n"] } },
            { id: "n", label: "\\(n =\\)", answer: num(n), commonErrors: [{ match: num(n + 1), feedback: `Check: the sum to \\(n = ${n + 1}\\) is \\(${apSum(p + q, p, n + 1)}\\), which is not less than \\(${L}\\).` }] }
          ],
          rule: { kind: "final", final: "n", marks: 4, method: [{ box: "sn", marks: 2 }] },
          markScheme: [`M1 for \\(\\frac{n}{2}(2 \\times ${p + q} + (n - 1) \\times ${p})\\)`, `A1 for \\(${SnL}\\)`, `M1 for solving \\(${SnL} = ${L}\\) (or trying values)`, `A1 for \\(n = ${n}\\)`],
          explanation: `The first term is \\(${p + q}\\) and the common difference is \\(${p}\\), so the sum is \\(\\frac{n}{2}(${2 * (p + q)} + ${p}(n - 1)) = ${SnL}\\). The positive root of \\(${SnL} = ${L}\\) lies between \\(${n}\\) and \\(${n + 1}\\): the sum to \\(${n}\\) terms is \\(${below}\\) and to \\(${n + 1}\\) terms is \\(${apSum(p + q, p, n + 1)}\\). The greatest \\(n\\) is \\(${n}\\).`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// SR2 · An arithmetic series from two conditions
// ---------------------------------------------------------------------------

/**
 * easy:   U_j and U_k given; find a, d and S_N
 * medium: S_m and U_k given; find a, d and U_N
 * hard:   S_n = αn² + βn given; find a, d and U_n
 */
type SR2 = { a: number; d: number; j: number; k: number; N: number; al: number; be: number };

export const sr2: Pattern<SR2> = {
  pick(rng) {
    return { a: rng.int(-10, 30), d: rng.int(1, 9) * sign(rng), j: rng.int(2, 6), k: rng.int(7, 15), N: rng.int(20, 50), al: rng.int(1, 6), be: rng.int(-8, 10) };
  },
  accept(v, difficulty) {
    if (difficulty === "hard") return v.be !== 0 && v.al + v.be !== 0;
    return v.a !== 0 && v.a !== v.d;
  },
  build(v, difficulty): QuestionContent {
    const { j, k, N } = v;
    if (difficulty === "hard") {
      const { al, be } = v;
      const a = al + be;
      const d = 2 * al;
      const SnL = `${al === 1 ? "" : al}n^{2} ${be < 0 ? "-" : "+"} ${Math.abs(be) === 1 ? "" : Math.abs(be)}n`;
      const unText = joinTerms([[d, "n"], [be - al, ""]]);
      return {
        stem: `For an arithmetic series, \\(S_{n} = ${SnL}\\) gives the total of its first \\(n\\) terms.`,
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: "Find the first term and the common difference.",
            boxes: [
              { id: "a", label: "First term \\(a =\\)", answer: num(a) },
              { id: "d", label: "Common difference \\(d =\\)", answer: num(d) }
            ],
            rule: { kind: "each", marks: { a: 1, d: 2 } },
            markScheme: [`B1 for \\(a = S_{1} = ${a}\\)`, `M1 for \\(S_{2} - S_{1}\\) (or comparing with \\(\\frac{n}{2}(2a + (n - 1)d)\\))`, `A1 for \\(d = ${d}\\)`],
            explanation: `\\(a = S_{1} = ${a}\\). \\(S_{2} = ${4 * al + 2 * be}\\), so the second term is \\(${4 * al + 2 * be} - ${a} = ${a + d}\\) and \\(d = ${d}\\).`
          },
          {
            id: "b",
            label: "(b)",
            stem: "Find an expression for the \\(n\\)th term, \\(U_{n}\\), in terms of \\(n\\).",
            boxes: [{ id: "un", label: "\\(U_{n} =\\)", answer: { type: "expression", value: unText, variables: ["n"] } }],
            rule: { kind: "all", marks: 2 },
            markScheme: [`M1 for \\(a + (n - 1)d\\) or \\(S_{n} - S_{n-1}\\)`, `A1 for \\(${joinTerms([[d, "n"], [be - al, ""]])}\\)`],
            explanation: `\\(U_{n} = a + (n - 1)d = ${a} + ${d}(n - 1) = ${joinTerms([[d, "n"], [be - al, ""]])}\\).`
          }
        ]
      };
    }
    const { a, d } = v;
    const U = (n: number) => a + (n - 1) * d;
    const medium = difficulty === "medium";
    const m = j + 2;
    const fact1 = medium ? `the sum of the first \\(${m}\\) terms is \\(${apSum(a, d, m)}\\)` : `the ${ordinal(j)} term is \\(${U(j)}\\)`;
    const eq1 = medium ? `${m}a + ${(m * (m - 1)) / 2}d = ${apSum(a, d, m)}` : `a + ${j - 1}d = ${U(j)}`;
    const askL = medium ? `the ${ordinal(N)} term` : `the sum of the first \\(${N}\\) terms`;
    const askVal = medium ? U(N) : apSum(a, d, N);
    return {
      stem: `In an arithmetic series, ${fact1} and the ${ordinal(k)} term is \\(${U(k)}\\).`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: "Find the first term and the common difference.",
          boxes: [
            { id: "a", label: "First term \\(a =\\)", answer: num(a) },
            { id: "d", label: "Common difference \\(d =\\)", answer: num(d) }
          ],
          rule: { kind: "final", final: ["a", "d"], marks: 4, method: [] },
          markScheme: [`M1 for \\(${eq1.replace(/(\d+)a/, "$1a").replace(/ 1d/, " d")}\\)`, `M1 for \\(a + ${k - 1}d = ${U(k)}\\)`, `M1 for solving the two equations`, `A1 for \\(a = ${a}\\) and \\(d = ${d}\\)`],
          explanation: `${medium ? `\\(S_{${m}} = \\frac{${m}}{2}(2a + ${m - 1}d)\\) gives \\(${eq1}\\)` : `\\(U_{${j}} = a + ${j - 1}d = ${U(j)}\\)`}, and \\(U_{${k}} = a + ${k - 1}d = ${U(k)}\\). Solving: \\(a = ${a}\\), \\(d = ${d}\\).`
        },
        {
          id: "b",
          label: "(b)",
          stem: `Find ${askL}.`,
          boxes: [{ id: "ans", label: "", answer: num(askVal), ft: undefined }],
          rule: { kind: "all", marks: 2 },
          markScheme: [medium ? `M1 for \\(a + ${N - 1}d\\)` : `M1 for \\(\\frac{${N}}{2}(2a + ${N - 1}d)\\)`, `A1 for \\(${askVal}\\)`],
          explanation: medium ? `\\(U_{${N}} = ${a} + ${N - 1} \\times ${d < 0 ? `(${d})` : d} = ${askVal}\\).` : `\\(S_{${N}} = \\frac{${N}}{2}(2 \\times ${a < 0 ? `(${a})` : a} + ${N - 1} \\times ${d < 0 ? `(${d})` : d}) = ${askVal}\\).`
        }
      ]
    };
  }
};

function ordinal(n: number): string {
  const s = n % 100 >= 11 && n % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10] ?? "th";
  return `${n}${s}`;
}

// ---------------------------------------------------------------------------
// SR3 · A geometric series from two conditions
// ---------------------------------------------------------------------------

/**
 * easy:   U_j and U_(j+3) given, integer r
 * medium: U_j and U_(j+2) given, fractional r, its sign given
 * hard:   S_2 and S_4 given, r² from S_4/S_2 = 1 + r², its sign given
 */
type SR3 = { a: number; u: number; v: number; j: number };

export const sr3: Pattern<SR3> = {
  pick(rng, difficulty) {
    if (difficulty === "easy") return { a: rng.int(1, 9) * sign(rng), u: rng.pick([-3, -2, 2, 3]), v: 1, j: rng.int(1, 3) };
    return { a: rng.int(2, 12) * (difficulty === "hard" ? 1 : sign(rng)), u: rng.int(1, 4) * sign(rng), v: rng.int(2, 5), j: rng.int(1, 3) };
  },
  accept(v, difficulty) {
    if (difficulty === "easy") return true;
    const r = Q(v.u, v.v);
    if (r[1] !== v.v) return false;
    const a = Q(v.a * v.v ** 4); // scale so terms stay whole
    return difficulty === "medium" ? Math.abs(a[0]) <= 2000 : true;
  },
  build(v, difficulty): QuestionContent {
    const r = Q(v.u, v.v);
    // a chosen so the terms used are whole: medium/hard scale by v^(power)
    const scale = difficulty === "easy" ? 1 : v.v ** (difficulty === "medium" ? v.j + 1 : 3);
    const a = Q(v.a * scale);
    const U = (n: number) => mul(a, pow(r, n - 1));
    const signText = r[0] < 0 ? "negative" : "positive";
    if (difficulty === "hard") {
      const S2 = mul(a, add(Q(1), r));
      const S4 = mul(S2, add(Q(1), pow(r, 2)));
      return {
        stem: `In a geometric series the sum of the first two terms is \\(${latex(S2)}\\) and the sum of the first four terms is \\(${latex(S4)}\\). The common ratio is ${signText}.`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "Find the common ratio and the first term.",
            boxes: [
              { id: "r2", label: "Working: \\(r^{2} =\\)", answer: exact(pow(r, 2)) },
              { id: "r", label: "\\(r =\\)", answer: exact(r), commonErrors: [{ match: exact(neg(r)), feedback: `\\(r^{2} = ${latex(pow(r, 2))}\\) has two square roots; the question says the ratio is ${signText}.` }] },
              { id: "a", label: "\\(a =\\)", answer: exact(a) }
            ],
            rule: { kind: "final", final: ["r", "a"], marks: 6, method: [{ box: "r2", marks: 3 }] },
            markScheme: [
              `M1 for \\(a(1 + r) = ${latex(S2)}\\) and \\(a(1 + r + r^{2} + r^{3}) = ${latex(S4)}\\)`,
              `M1 for \\(\\frac{S_{4}}{S_{2}} = 1 + r^{2}\\)`,
              `A1 for \\(r^{2} = ${latex(pow(r, 2))}\\)`,
              `A1 for \\(r = ${latex(r)}\\)`,
              `M1 for substituting into \\(a(1 + r) = ${latex(S2)}\\)`,
              `A1 for \\(a = ${latex(a)}\\)`
            ],
            explanation: `\\(S_{4} = a(1 + r)(1 + r^{2})\\) and \\(S_{2} = a(1 + r)\\), so \\(1 + r^{2} = \\frac{${latex(S4)}}{${latex(S2)}}\\) and \\(r^{2} = ${latex(pow(r, 2))}\\). The ratio is ${signText}: \\(r = ${latex(r)}\\). Then \\(a = \\frac{${latex(S2)}}{1 + r} = ${latex(a)}\\).`
          }
        ]
      };
    }
    const gap = difficulty === "easy" ? 3 : 2;
    const j = v.j;
    const k = j + gap;
    return {
      stem: `The ${ordinal(j)} term of a geometric series is \\(${latex(U(j))}\\) and the ${ordinal(k)} term is \\(${latex(U(k))}\\).${difficulty === "medium" ? ` The common ratio is ${signText}.` : ""}`,
      parts: [
        {
          id: "a",
          label: "",
          stem: "Find the common ratio and the first term.",
          boxes: [
            { id: "r", label: "\\(r =\\)", answer: exact(r), commonErrors: difficulty === "medium" ? [{ match: exact(neg(r)), feedback: `\\(r^{2} = ${latex(pow(r, 2))}\\) has two square roots; the question says the ratio is ${signText}.` }] : [{ match: exact(div(Q(1), r)), feedback: `Divide the later term by the earlier one: \\(r^{${gap}} = \\frac{U_{${k}}}{U_{${j}}}\\).` }] },
            { id: "a", label: "\\(a =\\)", answer: exact(a) }
          ],
          rule: { kind: "each", marks: { r: 2, a: 2 } },
          markScheme: [`M1 for \\(r^{${gap}} = \\frac{${latex(U(k))}}{${latex(U(j))}}\\)`, `A1 for \\(r = ${latex(r)}\\)`, `M1 for \\(ar^{${j - 1}} = ${latex(U(j))}\\)`, `A1 for \\(a = ${latex(a)}\\)`],
          explanation: `\\(\\frac{ar^{${k - 1}}}{ar^{${j - 1}}} = r^{${gap}} = \\frac{${latex(U(k))}}{${latex(U(j))}} = ${latex(pow(r, gap))}\\), so \\(r = ${latex(r)}\\)${difficulty === "medium" ? ` (the ${signText} root)` : ""}. Then \\(a = \\frac{${latex(U(j))}}{${j === 1 ? "1" : `(${latex(r)})^{${j - 1}}`}} = ${latex(a)}\\).`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// SR4 · Sum to infinity
// ---------------------------------------------------------------------------

/**
 * easy:   a and r = u/v given
 * medium: the first two terms given, r negative
 * hard:   r = 1/√c: rationalise the sum to infinity
 */
type SR4 = { a: number; u: number; v: number; c: number };

export const sr4: Pattern<SR4> = {
  pick(rng, difficulty) {
    return { a: rng.int(2, 40), u: difficulty === "medium" ? -rng.int(1, 6) : rng.int(1, 6), v: rng.int(2, 9), c: rng.pick([2, 3, 5, 6, 7]) };
  },
  accept(v, difficulty) {
    if (difficulty === "hard") return true;
    return Math.abs(v.u) < v.v && Q(v.u, v.v)[1] === v.v && (difficulty === "easy" || (v.a * v.u) % v.v === 0 || true);
  },
  build(v, difficulty): QuestionContent {
    if (difficulty === "hard") {
      const { a, c } = v;
      // a / (1 − 1/√c) = a√c/(√c − 1) = a(c + √c)/(c − 1)
      const S = quotient(a * c, a, c, c - 1);
      return {
        stem: `A geometric series has first term \\(${a}\\) and common ratio \\(\\frac{1}{\\sqrt{${c}}}\\).`,
        parts: [
          {
            id: "a",
            label: "",
            stem: "Find the sum to infinity, giving your answer in the form \\(\\frac{p + q\\sqrt{" + c + "}}{s}\\) with integers \\(p\\), \\(q\\) and \\(s\\), simplified.",
            boxes: [{ id: "sum", label: "\\(S_{\\infty} =\\)", answer: { type: "exact", value: quotientExpr(S) } }],
            rule: { kind: "all", marks: 3 },
            markScheme: [`M1 for \\(\\frac{${a}}{1 - \\frac{1}{\\sqrt{${c}}}}\\)`, `M1 for multiplying by \\(\\frac{\\sqrt{${c}} + 1}{\\sqrt{${c}} + 1}\\)`, `A1 for \\(${quotientLatex(S)}\\)`],
            explanation: `\\(|r| < 1\\), so \\(S_{\\infty} = \\frac{${a}}{1 - \\frac{1}{\\sqrt{${c}}}} = \\frac{${a}\\sqrt{${c}}}{\\sqrt{${c}} - 1}\\). Multiply the top and bottom by \\(\\sqrt{${c}} + 1\\): \\(\\frac{${a}(${c} + \\sqrt{${c}})}{${c - 1}} = ${quotientLatex(S)}\\).`
          }
        ]
      };
    }
    const r = Q(v.u, v.v);
    const a = Q(v.a);
    const S = div(a, sub(Q(1), r));
    const wrong = div(a, sub(r, Q(1)));
    const medium = difficulty === "medium";
    const second = mul(a, r);
    return {
      stem: medium ? `The first two terms of a geometric series are \\(${v.a}\\) and \\(${latex(second)}\\).` : `A geometric series has first term \\(${v.a}\\) and common ratio \\(${latex(r)}\\).`,
      parts: [
        {
          id: "a",
          label: "",
          stem: "Find the sum to infinity of the series.",
          boxes: [
            ...(medium ? [{ id: "r", label: "Working: the common ratio", answer: exact(r) }] : []),
            { id: "sum", label: "\\(S_{\\infty} =\\)", answer: exact(S), commonErrors: [{ match: exact(wrong), feedback: "The sum to infinity is \\(\\frac{a}{1 - r}\\), not \\(\\frac{a}{r - 1}\\)." }] }
          ],
          rule: medium ? { kind: "final", final: "sum", marks: 3, method: [{ box: "r", marks: 1 }] } : { kind: "all", marks: 2 },
          markScheme: [...(medium ? [`B1 for \\(r = ${latex(r)}\\)`] : []), `M1 for \\(\\frac{${v.a}}{1 - (${latex(r)})}\\)`, `A1 for \\(${latex(S)}\\)`],
          explanation: `${medium ? `\\(r = \\frac{${latex(second)}}{${v.a}} = ${latex(r)}\\). ` : ""}\\(|r| < 1\\), so the series converges: \\(S_{\\infty} = \\frac{a}{1 - r} = \\frac{${v.a}}{${latex(sub(Q(1), r))}} = ${latex(S)}\\).`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// SR5 · The least n, by logarithms (or a quadratic)
// ---------------------------------------------------------------------------

/**
 * easy:   GP, U_n < K with 0 < r < 1
 * medium: GP, S_n > K with 0 < r < 1 (K below the sum to infinity)
 * hard:   AP, S_n > K (a quadratic in n)
 */
type SR5 = { a: number; rp: number; K: number; d: number };

const RATIOS = [0.6, 0.65, 0.7, 0.75, 0.8, 0.85, 0.9, 0.95];

function sr5Bound(v: SR5, difficulty: string): number {
  const r = v.rp;
  if (difficulty === "easy") return 1 + Math.log(v.K / v.a) / Math.log(r);
  if (difficulty === "medium") return Math.log(1 - (v.K * (1 - r)) / v.a) / Math.log(r);
  // d/2 n² + (a − d/2) n − K = 0
  const A = v.d / 2;
  const B = v.a - v.d / 2;
  return (-B + Math.sqrt(B * B + 4 * A * v.K)) / (2 * A);
}

export const sr5: Pattern<SR5> = {
  pick(rng, difficulty) {
    const a = difficulty === "hard" ? rng.int(2, 30) : rng.pick([50, 80, 100, 120, 200, 250, 400, 500, 1000]);
    const rp = rng.pick(RATIOS);
    const K = difficulty === "easy" ? rng.pick([0.5, 1, 2, 3, 5, 10]) : difficulty === "medium" ? Math.round((a / (1 - rp)) * rng.pick([0.9, 0.95, 0.98, 0.99])) : rng.int(5, 80) * 50;
    return { a, rp, K, d: rng.int(2, 9) };
  },
  accept(v, difficulty) {
    if (difficulty === "easy" && v.K >= v.a) return false;
    if (difficulty === "medium" && v.K >= v.a / (1 - v.rp)) return false;
    const b = sr5Bound(v, difficulty);
    const frac = b - Math.floor(b);
    return b > 3 && b < 200 && frac > 0.05 && frac < 0.95;
  },
  build(v, difficulty): QuestionContent {
    const bound = sr5Bound(v, difficulty);
    const n = Math.floor(bound) + 1;
    const { a, rp: r, K, d } = v;
    if (difficulty === "hard") {
      const SnL = `${latex(Q(d, 2))}n^{2} + ${latex(Q(2 * a - d, 2))}n`.replace("+ -", "- ");
      return {
        stem: `An arithmetic series has first term \\(${a}\\) and common difference \\(${d}\\).`,
        parts: [
          {
            id: "a",
            label: "",
            stem: `Work out how many terms are needed before the total exceeds \\(${K}\\) for the first time.`,
            boxes: [
              { id: "bound", label: "Working: the positive root of \\(S_{n} = " + K + "\\), to 3 significant figures", answer: sf3(bound) },
              { id: "n", label: "\\(n =\\)", answer: num(n), commonErrors: [{ match: num(n - 1), feedback: `\\(n\\) must be greater than ${bound.toPrecision(3)}: round up.` }] }
            ],
            rule: { kind: "final", final: "n", marks: 4, method: [{ box: "bound", marks: 3 }] },
            markScheme: [`M1 for \\(\\frac{n}{2}(${2 * a} + ${d}(n - 1)) > ${K}\\)`, `M1 for \\(${SnL} - ${K} > 0\\) solved as a quadratic`, `A1 for \\(n > ${bound.toPrecision(3)}\\)`, `A1 for \\(n = ${n}\\)`],
            explanation: `\\(S_{n} = \\frac{n}{2}(${2 * a} + ${d}(n - 1)) = ${SnL}\\). Solving \\(${SnL} = ${K}\\), the positive root is \\(n = ${bound.toPrecision(3)}\\). \\(n\\) is a whole number greater than this: \\(n = ${n}\\).`
          }
        ]
      };
    }
    const easy = difficulty === "easy";
    const rhs = easy ? K / a : 1 - (K * (1 - r)) / a;
    return {
      stem: `A geometric series has first term \\(${a}\\) and common ratio \\(${r}\\).`,
      parts: [
        {
          id: "a",
          label: "",
          stem: easy ? `Use logarithms to find the smallest value of \\(n\\) for which the \\(n\\)th term is less than \\(${K}\\).` : `Using logarithms, work out how many terms are needed before the total exceeds \\(${K}\\) for the first time.`,
          boxes: [
            { id: "bound", label: "Working: the bound on \\(n\\), to 3 significant figures", answer: sf3(bound) },
            { id: "n", label: "\\(n =\\)", answer: num(n), commonErrors: [{ match: num(n - 1), feedback: `\\(n\\) must be greater than ${bound.toPrecision(3)}: round up.` }] }
          ],
          rule: { kind: "final", final: "n", marks: easy ? 4 : 5, method: [{ box: "bound", marks: easy ? 3 : 4 }] },
          markScheme: [
            easy ? `M1 for \\(${a} \\times ${r}^{n - 1} < ${K}\\)` : `M1 for \\(\\frac{${a}(1 - ${r}^{n})}{1 - ${r}} > ${K}\\)`,
            ...(easy ? [] : [`M1 for \\(${r}^{n} < ${Number(rhs.toPrecision(4))}\\)`]),
            `M1 for taking logs, reversing the inequality when dividing by \\(\\log ${r} < 0\\)`,
            `A1 for \\(n > ${bound.toPrecision(3)}\\)`,
            `A1 for \\(n = ${n}\\)`
          ],
          explanation: easy
            ? `\\(${a} \\times ${r}^{n - 1} < ${K}\\), so \\(${r}^{n - 1} < ${Number(rhs.toPrecision(4))}\\). Taking logs, \\((n - 1)\\log ${r} < \\log ${Number(rhs.toPrecision(4))}\\); \\(\\log ${r}\\) is negative, so dividing reverses the sign: \\(n - 1 > ${(bound - 1).toPrecision(3)}\\), \\(n > ${bound.toPrecision(3)}\\). The smallest whole \\(n\\) is \\(${n}\\).`
            : `\\(\\frac{${a}(1 - ${r}^{n})}{1 - ${r}} > ${K}\\) gives \\(1 - ${r}^{n} > ${Number((1 - rhs).toPrecision(4))}\\), so \\(${r}^{n} < ${Number(rhs.toPrecision(4))}\\). Taking logs and dividing by \\(\\log ${r} < 0\\) reverses the sign: \\(n > ${bound.toPrecision(3)}\\). The least number of terms is \\(${n}\\).`
        }
      ]
    };
  }
};

// ---------------------------------------------------------------------------
// SR6 · An equation linking sums and terms
// ---------------------------------------------------------------------------

/**
 * AP with first term a and difference d.
 * easy:   which term equals V (linear in n)
 * medium: how many terms sum to V (quadratic, one root rejected)
 * hard:   S_(2n) − k U_n = V (quadratic, one root rejected)
 */
type SR6 = { a: number; d: number; n: number; k: number };

export const sr6: Pattern<SR6> = {
  pick(rng) {
    return { a: rng.int(1, 15), d: rng.int(2, 9), n: rng.int(6, 30), k: rng.int(2, 6) };
  },
  accept(v, difficulty) {
    if (difficulty === "easy") return true;
    const q = sr6Quadratic(v, difficulty);
    const [A, B, C] = q;
    const disc = B * B - 4 * A * C;
    const other = (-B - Math.sqrt(disc)) / (2 * A);
    // the other root is not a positive whole number
    return !(other > 0 && Math.abs(other - Math.round(other)) < 1e-9) && Math.abs(C) < 20000;
  },
  build(v, difficulty): QuestionContent {
    const { a, d, n, k } = v;
    const terms = [Q(a), Q(a + d), Q(a + 2 * d)];
    const stem = `An arithmetic series is \\(${seriesL(terms)}\\)`;
    if (difficulty === "easy") {
      const V = a + (n - 1) * d;
      return {
        stem: `${stem}.`,
        parts: [
          {
            id: "a",
            label: "",
            stem: `Which term of the series is equal to \\(${V}\\)?`,
            boxes: [{ id: "n", label: "\\(n =\\)", answer: num(n), commonErrors: [{ match: num(n - 1), feedback: "The \\(n\\)th term is \\(a + (n - 1)d\\): don't forget the 1." }] }],
            rule: { kind: "all", marks: 2 },
            markScheme: [`M1 for \\(${a} + ${d}(n - 1) = ${V}\\)`, `A1 for \\(n = ${n}\\)`],
            explanation: `\\(a = ${a}\\), \\(d = ${d}\\). \\(${a} + ${d}(n - 1) = ${V}\\) gives \\(n - 1 = ${n - 1}\\), so it is term \\(${n}\\).`
          }
        ]
      };
    }
    const q = sr6Quadratic(v, difficulty);
    const g = q.reduce((p, x) => hcf(p, x), 0) || 1;
    const qd = q.map((x) => x / g);
    const hard = difficulty === "hard";
    const V = hard ? apSum(a, d, 2 * n) - k * (a + (n - 1) * d) : apSum(a, d, n);
    return {
      stem: `${stem}.${hard ? ` The sum of the first \\(m\\) terms is \\(S_{m}\\) and the \\(m\\)th term is \\(U_{m}\\).` : ""}`,
      parts: [
        {
          id: "a",
          label: "",
          stem: hard ? `Given that \\(S_{2n} - ${k}U_{n} = ${V}\\), find the value of \\(n\\).` : `The sum of the first \\(n\\) terms is \\(${V}\\). Find \\(n\\).`,
          boxes: [
            { id: "quad", label: "Working: the quadratic in \\(n\\)", answer: equation(`${polyText(qd, "n")} = 0`, ["n"]) },
            { id: "n", label: "\\(n =\\)", answer: num(n) }
          ],
          rule: { kind: "final", final: "n", marks: hard ? 5 : 4, method: [{ box: "quad", marks: hard ? 3 : 2 }] },
          markScheme: [
            hard ? `M1 for \\(S_{2n} = \\frac{2n}{2}(${2 * a} + ${d}(2n - 1))\\) and \\(U_{n} = ${a} + ${d}(n - 1)\\)` : `M1 for \\(\\frac{n}{2}(${2 * a} + ${d}(n - 1)) = ${V}\\)`,
            ...(hard ? [`M1 for substituting into \\(S_{2n} - ${k}U_{n} = ${V}\\)`] : []),
            `A1 for \\(${polyL(qd, "n")} = 0\\)`,
            `M1 for solving their quadratic`,
            `A1 for \\(n = ${n}\\) only (the other root is not a positive whole number)`
          ],
          explanation: `${hard ? `\\(S_{2n} = n(${2 * a} + ${d}(2n - 1))\\) and \\(U_{n} = ${a} + ${d}(n - 1)\\). Substituting into \\(S_{2n} - ${k}U_{n} = ${V}\\)` : `\\(\\frac{n}{2}(${2 * a} + ${d}(n - 1)) = ${V}\\)`} and simplifying: \\(${polyL(qd, "n")} = 0\\). Its roots are \\(n = ${n}\\) and a value that is not a positive whole number, so \\(n = ${n}\\).`
        }
      ]
    };
  }
};

const hcf = (x: number, y: number): number => (y ? hcf(y, x % y) : Math.abs(x));

/** The quadratic in n, as integer coefficients [A, B, C] with A > 0. */
function sr6Quadratic(v: SR6, difficulty: string): [number, number, number] {
  const { a, d, n, k } = v;
  if (difficulty === "hard") {
    // n(2a + d(2n − 1)) − k(a + d(n − 1)) = V → 2d n² + (2a − d − kd) n − k a + k d − V = 0
    const V = apSum(a, d, 2 * n) - k * (a + (n - 1) * d);
    return [2 * d, 2 * a - d - k * d, -k * a + k * d - V];
  }
  // n/2 (2a + d(n − 1)) = V → d n² + (2a − d) n − 2V = 0
  return [d, 2 * a - d, -2 * apSum(a, d, n)];
}
