// FC5: write a formula from a context and use it (pattern catalogue: formulae.md; May 2026 P2 Q1(a)).
// B1 for the formula (our box takes "C = ..." or just the expression); finding an unknown from the
// formula is M1 (a working box) A1; changing the subject is M1 A1.
// Easy: a fixed charge plus a rate. Medium: change from a note after buying two kinds of item, then
// change the subject. Hard: a rate in cents with the total in dollars (a unit change).
import { defineTemplate } from "@/features/content/template";
import type { ExpressionSpec, NumberSpec } from "@/features/marking/types";

type Params = { ctx: number; f: number; r: number; n: number; p: number; q: number; x: number; y: number };

const num = (value: number): NumberSpec => ({ type: "number", value });
const ex = (value: string, vars: string[], subject: string): ExpressionSpec => ({ type: "expression", value, variables: vars, subject });
const money = (v: number) => (Number.isInteger(v) ? `${v}` : v.toFixed(2));
const clean = (v: number) => Math.round(v * 1e6) / 1e6;

const RATES = [
  { who: "A taxi company", fixed: "a fixed charge", per: "kilometre", letter: "d", what: "a journey of \\(d\\) km", unit: "km" },
  { who: "A plumber", fixed: "a call-out charge", per: "hour", letter: "h", what: "a job that takes \\(h\\) hours", unit: "hours" },
  { who: "A bike hire shop", fixed: "a booking fee", per: "day", letter: "n", what: "hiring a bike for \\(n\\) days", unit: "days" }
];
const ITEMS = [
  ["pens", "notebooks"],
  ["mangoes", "melons"],
  ["bus tickets", "train tickets"]
];

export default defineTemplate<Params>({
  id: "mb2-formulae-formula-context",
  subject: "maths-b",
  paper: 2,
  topic: "formulae",
  specRefs: ["3B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "FC5: write a formula from a context, then use it",
  pick: (rng) => ({
    ctx: rng.int(0, 2),
    f: rng.int(4, 18), // fixed charge in half-dollars
    r: rng.int(5, 30), // rate in tenths of a dollar
    n: rng.int(3, 24),
    p: rng.int(3, 18), // price in quarters of a dollar
    q: rng.int(3, 18),
    x: rng.int(2, 9),
    y: rng.int(2, 9)
  }),
  accept: ({ r, p, q, x, y }, difficulty) => {
    if (difficulty === "medium") return p !== q && p !== 4 && q !== 4 && x !== y && (p * x + q * y) / 4 < 50 && (p * x + q * y) / 4 > 10;
    if (difficulty === "hard") return r % 5 !== 0;
    return r !== 10; // not $1 per unit ("1h")
  },
  build: ({ ctx, f, r, n, p, q, x, y }, difficulty) => {
    if (difficulty === "easy") {
      const c = RATES[ctx];
      const fixed = f / 2;
      const rate = r / 10;
      const L = c.letter;
      const total = clean(fixed + rate * n);
      return {
        stem: `${c.who} charges ${c.fixed} of $${money(fixed)} plus $${money(rate)} per ${c.per}.\nThe total charge for ${c.what} is $\\(C\\).`,
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: `Write down a formula for \\(C\\) in terms of \\(${L}\\).`,
            boxes: [
              {
                id: "ans",
                label: "\\(C =\\)",
                answer: ex(`${fixed} + ${rate}*${L}`, [L], "C"),
                commonErrors: [{ match: ex(`${rate} + ${fixed}*${L}`, [L], "C"), feedback: `The $${money(rate)} is charged for each ${c.per}, so it multiplies \\(${L}\\); the $${money(fixed)} is charged once.` }]
              }
            ],
            rule: { kind: "all", marks: 1 },
            markScheme: [`B1 for \\(C = ${fixed} + ${rate}${L}\\) oe`],
            explanation: `Each ${c.per} costs $${money(rate)}, so \\(${L}\\) of them cost \\(${rate}${L}\\) dollars. Add the fixed $${money(fixed)}: \\(C = ${fixed} + ${rate}${L}\\).`
          },
          {
            id: "b",
            label: "(b)",
            stem: `One customer's total charge was $${money(total)}. Find the value of \\(${L}\\).`,
            boxes: [
              { id: "work", label: `Working: \\(${rate}${L} =\\)`, answer: num(clean(total - fixed)) },
              { id: "ans", label: `\\(${L} =\\)`, answer: num(n) }
            ],
            rule: { kind: "final", final: "ans", marks: 2, method: [{ box: "work", marks: 1 }] },
            markScheme: [`M1 for \\(${rate}${L} = ${money(total)} - ${money(fixed)}\\) oe`, `A1 for ${n} cao`],
            explanation: `\\(${money(total)} = ${fixed} + ${rate}${L}\\), so \\(${rate}${L} = ${money(total)} - ${money(fixed)} = ${money(clean(total - fixed))}\\) and \\(${L} = ${money(clean(total - fixed))} \\div ${rate} = ${n}\\) ${c.unit}.`
          }
        ]
      };
    }

    if (difficulty === "medium") {
      const [one, two] = ITEMS[ctx];
      const P = p / 4;
      const Q = q / 4;
      const note = 50;
      const C = clean(note - P * x - Q * y);
      return {
        stem: `A shop sells ${one} for $${money(P)} each and ${two} for $${money(Q)} each.\nSara buys \\(a\\) ${one} and \\(b\\) ${two}. She pays with a $${note} note and gets $\\(C\\) change.`,
        parts: [
          {
            id: "a",
            label: "(a)",
            stem: "Write down a formula for \\(C\\) in terms of \\(a\\) and \\(b\\).",
            boxes: [
              {
                id: "ans",
                label: "\\(C =\\)",
                answer: ex(`${note} - ${P}*a - ${Q}*b`, ["a", "b"], "C"),
                commonErrors: [{ match: ex(`${P}*a + ${Q}*b`, ["a", "b"], "C"), feedback: `That is what she spends. Her change is $${note} minus what she spends.` }]
              }
            ],
            rule: { kind: "all", marks: 1 },
            markScheme: [`B1 for \\(C = ${note} - ${P}a - ${Q}b\\) oe`],
            explanation: `She spends \\(${P}a + ${Q}b\\) dollars, so her change is \\(C = ${note} - ${P}a - ${Q}b\\).`
          },
          {
            id: "b",
            label: "(b)",
            stem: "Make \\(a\\) the subject of your formula.",
            boxes: [
              { id: "work", label: `Working: \\(${P}a =\\)`, answer: ex(`${note} - ${Q}*b - C`, ["b", "C"], "a") },
              { id: "ans", label: "\\(a =\\)", answer: ex(`(${note} - ${Q}*b - C)/${P}`, ["b", "C"], "a") }
            ],
            rule: { kind: "final", final: "ans", marks: 2, method: [{ box: "work", marks: 1 }] },
            markScheme: [`M1 for \\(${P}a = ${note} - ${Q}b - C\\) oe`, `A1 for \\(a = \\frac{${note} - ${Q}b - C}{${P}}\\) oe`],
            explanation: `Add \\(${P}a\\) and subtract \\(C\\) on both sides: \\(${P}a = ${note} - ${Q}b - C\\). Divide by ${P}: \\(a = \\frac{${note} - ${Q}b - C}{${P}}\\).`
          },
          {
            id: "c",
            label: "(c)",
            stem: `Sam buys ${y} ${two} and some ${one}. He also pays with a $${note} note and gets $${money(C)} change.\nHow many ${one} does he buy?`,
            boxes: [{ id: "ans", answer: num(x) }],
            rule: { kind: "all", marks: 1 },
            markScheme: [`B1 for ${x} cao`],
            explanation: `\\(a = \\frac{${note} - ${Q} \\times ${y} - ${money(C)}}{${P}} = \\frac{${money(clean(note - Q * y - C))}}{${P}} = ${x}\\).`
          }
        ]
      };
    }

    // a monthly fee in dollars plus a rate in cents per unit; the total in dollars
    const fee = f + 5; // whole dollars
    const cents = r; // cents per minute, not a multiple of 5
    const minutes = n * 25;
    const T = clean(fee + (cents * minutes) / 100);
    return {
      stem: `A phone plan costs $${fee} a month plus ${cents} cents for each minute of calls.\nIn a month with \\(m\\) minutes of calls the total cost is $\\(T\\).\n(100 cents = $1)`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: "Write down a formula for \\(T\\) in terms of \\(m\\).",
          boxes: [
            {
              id: "ans",
              label: "\\(T =\\)",
              answer: ex(`${fee} + ${cents}*m/100`, ["m"], "T"),
              commonErrors: [{ match: ex(`${fee} + ${cents}*m`, ["m"], "T"), feedback: `\\(${cents}m\\) is in cents. Divide by 100 to change it to dollars before adding the $${fee}.` }]
            }
          ],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for \\(T = ${fee} + ${clean(cents / 100)}m\\) oe, e.g. \\(T = ${fee} + \\frac{${cents}m}{100}\\)`],
          explanation: `\\(m\\) minutes cost \\(${cents}m\\) cents, which is \\(\\frac{${cents}m}{100} = ${clean(cents / 100)}m\\) dollars. So \\(T = ${fee} + ${clean(cents / 100)}m\\).`
        },
        {
          id: "b",
          label: "(b)",
          stem: "Make \\(m\\) the subject of your formula.",
          boxes: [
            { id: "work", label: `Working: \\(${clean(cents / 100)}m =\\)`, answer: ex(`T - ${fee}`, ["T"], "m") },
            { id: "ans", label: "\\(m =\\)", answer: ex(`100*(T - ${fee})/${cents}`, ["T"], "m") }
          ],
          rule: { kind: "final", final: "ans", marks: 2, method: [{ box: "work", marks: 1 }] },
          markScheme: [`M1 for \\(${clean(cents / 100)}m = T - ${fee}\\) oe`, `A1 for \\(m = \\frac{100(T - ${fee})}{${cents}}\\) oe`],
          explanation: `Subtract ${fee}: \\(${clean(cents / 100)}m = T - ${fee}\\). Divide by ${clean(cents / 100)}: \\(m = \\frac{T - ${fee}}{${clean(cents / 100)}} = \\frac{100(T - ${fee})}{${cents}}\\).`
        },
        {
          id: "c",
          label: "(c)",
          stem: `One month the total cost was $${money(T)}. How many minutes of calls were made?`,
          boxes: [{ id: "ans", answer: num(minutes) }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${minutes} cao`],
          explanation: `\\(m = \\frac{100(${money(T)} - ${fee})}{${cents}} = \\frac{${clean(100 * (T - fee))}}{${cents}} = ${minutes}\\) minutes.`
        }
      ]
    };
  }
});
