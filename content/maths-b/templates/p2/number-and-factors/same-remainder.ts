// NPF5: smallest number with the same remainder for two (hard: three) divisors
// (pattern catalogue: number-and-factors.md). Marks as Pearson: M1 prime factorisations
// (or lists of multiples), A1 the LCM, A1 LCM + remainder.
import { defineTemplate } from "@/features/content/template";
import { factorise, gcd, indexLatex, lcm, numberSpec, primeSpec } from "../../../lib/number";

type Context = { items: string; groups: string; owner: string };

const CONTEXTS: Context[] = [
  { items: "books", groups: "piles", owner: "A library has" },
  { items: "chairs", groups: "rows", owner: "A hall has" },
  { items: "sweets", groups: "bags", owner: "A shop has" },
  { items: "tiles", groups: "boxes", owner: "A builder has" },
  { items: "plants", groups: "trays", owner: "A garden centre has" }
];

type Params = { divisors: number[]; r: number; context: number };

export default defineTemplate<Params>({
  id: "mb2-number-and-factors-same-remainder",
  subject: "maths-b",
  paper: 2,
  topic: "number-and-factors",
  specRefs: ["1B"],
  difficulties: ["medium", "hard"],
  status: "approved",
  modelledOn: "NPF5: least number leaving the same remainder when divided by two or three numbers",
  pick: (rng, difficulty) => {
    const count = difficulty === "hard" ? 3 : 2;
    const max = difficulty === "hard" ? 60 : 99;
    const h = rng.pick([4, 6, 8, 9, 10, 12]);
    const divisors = Array.from({ length: count }, () => h * rng.int(2, Math.floor(max / h)));
    return { divisors: divisors.sort((a, b) => a - b), r: rng.int(2, 9), context: rng.int(0, CONTEXTS.length - 1) };
  },
  accept: ({ divisors, r }) => {
    const l = divisors.reduce(lcm);
    const distinct = new Set(divisors).size === divisors.length;
    // no divisor divides another, they share a factor, remainder smaller than every divisor
    const noneDivides = divisors.every((a) => divisors.every((b) => a === b || b % a !== 0));
    return distinct && noneDivides && divisors.reduce(gcd) > 1 && r < divisors[0] && l <= 3000 && l < divisors.reduce((x, y) => x * y);
  },
  build: ({ divisors, r, context }) => {
    const c = CONTEXTS[context];
    const l = divisors.reduce(lcm);
    const n = l + r;
    const product = divisors.reduce((x, y) => x * y);
    const sizes = divisors.length === 2 ? `${divisors[0]} or ${divisors[1]}` : `${divisors[0]}, ${divisors[1]} or ${divisors[2]}`;
    const factorText = divisors.map((d) => `\\(${d} = ${indexLatex(factorise(d))}\\)`).join(", ");
    return {
      stem: `${c.owner} \\(N\\) ${c.items}.\nWhen the ${c.items} are put into ${c.groups} of ${sizes}, there are always ${r} ${c.items} left over.\n\\(N\\) is the smallest number for which this is true, and \\(N\\) is more than ${r}.`,
      parts: [
        {
          id: "a",
          label: "",
          stem: "Find the value of \\(N\\).\nShow your working clearly.",
          boxes: [
            {
              id: "working",
              label: `Working: ${divisors.join(", ")} as products of prime factors`,
              answer: { type: "tuple", items: divisors.map((d) => primeSpec(d)) }
            },
            { id: "lcm", label: `Working: the LCM of ${divisors.join(", ")}`, answer: numberSpec(l) },
            {
              id: "n",
              label: "\\(N =\\)",
              answer: numberSpec(n, "plain"),
              commonErrors: [
                { match: numberSpec(l), feedback: `${l} is the LCM: every one of those ${c.groups} would be full, with none left over. Add the ${r} left over.` },
                { match: numberSpec(product + r), feedback: `\\(${divisors.join(" \\times ")} + ${r}\\) works, but it isn't the smallest: use the LCM, not the product.` },
                ...divisors.map((d) => ({ match: numberSpec(d * r), feedback: `Multiplying ${d} by the remainder doesn't help: \\(N - ${r}\\) must be a multiple of every group size.` }))
              ].filter((e, i, all) => e.match.value !== n && all.findIndex((o) => o.match.value === e.match.value) === i)
            }
          ],
          rule: {
            kind: "final",
            final: "n",
            marks: 3,
            method: [
              { box: "working", marks: 1 },
              { box: "lcm", marks: 1 }
            ]
          },
          markScheme: [
            `M1 for ${factorText}`,
            `A1 for the LCM, \\(${indexLatex(factorise(l))} = ${l}\\)`,
            `A1 for ${n} cao`
          ],
          explanation: `\\(N - ${r}\\) has no ${c.items} left over for any of the group sizes, so it is a common multiple of ${divisors.join(", ")}. \\(N\\) is the smallest, so \\(N - ${r}\\) is the lowest common multiple. ${factorText}. The LCM takes the highest power of every prime: \\(${indexLatex(factorise(l))} = ${l}\\). So \\(N = ${l} + ${r} = ${n}\\).`
        }
      ]
    };
  }
});
