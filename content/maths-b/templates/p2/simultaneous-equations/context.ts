// SE2: form and solve two linear equations from two purchases (pattern catalogue:
// simultaneous-equations.md; May 2026 P2 Q4).
// M1 the first equation, M1 the second (working boxes), M1 A1 both prices (a correct pair gets all 4).
// Easy: whole-dollar prices. Medium: prices in dollars and cents. Hard: cents, then the cost of a third
// order (5 marks).
import { defineTemplate } from "@/features/content/template";

type Params = { item: number; x: number; y: number; a1: number; b1: number; a2: number; b2: number; a3: number; b3: number };

const ITEMS: [string, string, string, string][] = [
  ["notebook", "notebooks", "pen", "pens"],
  ["adult ticket", "adult tickets", "child ticket", "child tickets"],
  ["kilogram of rice", "kilograms of rice", "kilogram of lentils", "kilograms of lentils"],
  ["cup of tea", "cups of tea", "samosa", "samosas"],
  ["bus ticket", "bus tickets", "train ticket", "train tickets"]
];

const money = (cents: number) => (cents % 100 === 0 ? `${cents / 100}` : (cents / 100).toFixed(2));
const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
const term = (k: number, v: string) => `${k === 1 ? "" : k}${v}`;
const DOLLAR = "$";

export default defineTemplate<Params>({
  id: "mb2-simultaneous-equations-context",
  subject: "maths-b",
  paper: 2,
  topic: "simultaneous-equations",
  specRefs: ["3H"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "SE2: form and solve simultaneous equations from two purchases",
  pick: (rng, difficulty) => ({
    item: rng.int(0, ITEMS.length - 1),
    x: difficulty === "easy" ? 100 * rng.int(2, 15) : 5 * rng.int(20, 300),
    y: difficulty === "easy" ? 100 * rng.int(1, 12) : 5 * rng.int(10, 200),
    a1: rng.int(1, 6),
    b1: rng.int(1, 6),
    a2: rng.int(1, 6),
    b2: rng.int(1, 6),
    a3: rng.int(1, 9),
    b3: rng.int(1, 9)
  }),
  accept: ({ x, y, a1, b1, a2, b2, a3, b3 }, difficulty) => {
    if (x === y || a1 * b2 - a2 * b1 === 0) return false;
    if (a1 === a2 || b1 === b2) return false;
    if (difficulty === "easy") return true;
    if (x % 100 === 0 && y % 100 === 0) return false;
    if (difficulty === "hard") return !(a3 === a1 && b3 === b1) && !(a3 === a2 && b3 === b2) && a3 + b3 >= 4;
    return true;
  },
  build: ({ item, x, y, a1, b1, a2, b2, a3, b3 }, difficulty) => {
    const [one1, many1, one2, many2] = ITEMS[item];
    const t1 = a1 * x + b1 * y;
    const t2 = a2 * x + b2 * y;
    const eq1 = `${term(a1, "x")} + ${term(b1, "y")} = ${money(t1)}`;
    const eq2 = `${term(a2, "x")} + ${term(b2, "y")} = ${money(t2)}`;
    const v = (k: number) => k / 100;
    const boxes = [
      { id: "eq1", label: "Working: an equation for the first order", answer: { type: "equation" as const, value: `${a1}x + ${b1}y = ${v(t1)}`, variables: ["x", "y"] } },
      { id: "eq2", label: "Working: an equation for the second order", answer: { type: "equation" as const, value: `${a2}x + ${b2}y = ${v(t2)}`, variables: ["x", "y"] } },
      { id: "px", label: `Cost of one ${one1} in dollars:`, answer: { type: "number" as const, value: v(x) } },
      { id: "py", label: `Cost of one ${one2} in dollars:`, answer: { type: "number" as const, value: v(y) } }
    ];
    let stem =
      `One ${one1} costs \\(x\\) dollars and one ${one2} costs \\(y\\) dollars.\n` +
      `${count(a1, one1, many1)} and ${count(b1, one2, many2)} cost ${DOLLAR}${money(t1)} in total.\n` +
      `${count(a2, one1, many1)} and ${count(b2, one2, many2)} cost ${DOLLAR}${money(t2)} in total.\n`;
    const explanation =
      `\\(${eq1}\\)\n\\(${eq2}\\)\n` +
      `Multiply so the \\(x\\) (or \\(y\\)) terms match, subtract to eliminate one letter, then substitute back.\n` +
      `\\(x = ${money(x)}\\) and \\(y = ${money(y)}\\)`;
    if (difficulty !== "hard") {
      stem += "Work out the cost of one of each.\nShow clear algebraic working.";
      return {
        stem,
        parts: [
          {
            id: "a",
            label: "",
            stem: "",
            boxes,
            rule: { kind: "final", final: ["px", "py"], marks: 4, method: [{ box: "eq1", marks: 1 }, { box: "eq2", marks: 1 }] },
            markScheme: [`M1 for \\(${eq1}\\)`, `M1 for \\(${eq2}\\)`, `M1 A1 for ${DOLLAR}${money(x)} and ${DOLLAR}${money(y)} (all the marks for both)`],
            explanation
          }
        ]
      };
    }
    const t3 = a3 * x + b3 * y;
    stem += `Work out the total cost of ${count(a3, one1, many1)} and ${count(b3, one2, many2)}.\nShow clear algebraic working.`;
    return {
      stem,
      parts: [
        {
          id: "a",
          label: "",
          stem: "",
          boxes: [...boxes, { id: "ans", label: "Total cost in dollars:", answer: { type: "number", value: v(t3) } }],
          rule: { kind: "final", final: "ans", marks: 5, method: [{ box: "eq1", marks: 1 }, { box: "eq2", marks: 1 }, { box: "px", marks: 1 }, { box: "py", marks: 1 }] },
          markScheme: [`M1 for \\(${eq1}\\)`, `M1 for \\(${eq2}\\)`, `A1 for ${DOLLAR}${money(x)}, A1 for ${DOLLAR}${money(y)}`, `B1 for ${DOLLAR}${money(t3)} (all the marks for the correct total)`],
          explanation: `${explanation}\nTotal: \\(${a3} \\times ${money(x)} + ${b3} \\times ${money(y)} = ${money(t3)}\\) dollars.`
        }
      ]
    };
  }
});
