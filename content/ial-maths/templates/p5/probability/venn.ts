// PB1: Venn diagrams with counts and probabilities (pattern catalogue: probability.md).
// Spec: 5F Elementary probability, sample spaces and Venn diagrams; 5G Independence and conditional probability.
import { defineTemplate } from "@/features/content/template";
import { describeVenn, renderVenn } from "@/features/content/diagrams/venn";
import { Q, type Pattern } from "../../../lib/common";
import { clearSf, prob, probL, tidy } from "../../../lib/stats";

/**
 * easy: two groups: complete the diagram with counts, then one probability.
 * medium: three events with two unknown probabilities, from P(A) and the total.
 * hard: two unknowns from a conditional probability, then another conditional probability.
 */
type Params = { r: number[]; n: number; ctx: number; ask: number };

const CTX = [
  { who: "students", A: "study art", B: "study biology", a: "A", b: "B", both: "study both", only: "study art but not biology", any: "study at least one of the two subjects", one: "study only one of the two subjects" },
  { who: "tourists", A: "visited the castle", B: "visited the museum", a: "C", b: "M", both: "visited both", only: "visited the castle but not the museum", any: "visited at least one of the two places", one: "visited only one of the two places" },
  { who: "adults", A: "own a dog", B: "own a cat", a: "D", b: "C", both: "own both", only: "own a dog but not a cat", any: "own at least one of the two pets", one: "own only one of the two pets" },
  { who: "workers", A: "drink tea", B: "drink coffee", a: "T", b: "C", both: "drink both", only: "drink tea but not coffee", any: "drink at least one of the two drinks", one: "drink only one of the two drinks" },
  { who: "teenagers", A: "play football", B: "play tennis", a: "F", b: "T", both: "play both", only: "play football but not tennis", any: "play at least one of the two sports", one: "play only one of the two sports" }
];
const pc = (x: number) => tidy(x / 100);

const pattern: Pattern<Params> = {
  // r: seven regions A, B, C, AB, AC, BC, ABC in hundredths (medium, hard) or counts (easy)
  pick: (rng) => ({ r: [0, 1, 2, 3, 4, 5, 6].map(() => rng.int(3, 18)), n: rng.pick([50, 60, 75, 80, 100, 120]), ctx: rng.int(0, 4), ask: rng.int(0, 2) }),
  accept(v, difficulty) {
    const [a, b, c, ab, ac, bc, abc] = v.r;
    if (difficulty === "easy") return a + b + ab + 3 < v.n && a !== b;
    const none = 100 - (a + b + c + ab + ac + bc + abc);
    if (none < 4 || a === bc) return false;
    if (difficulty === "medium") return true;
    // hard: events A, B only, with regions a, ab, b + c, none2
    const B = ab + b, nA = 100 - a - ab;
    return clearSf(ab / B, 3) && clearSf(b / nA, 3) && nA - b > 4 && a !== b && Q(ab, B)[1] <= 12 && Q(ab, B)[1] > 1;
  },
  build(v, difficulty) {
    const [a, b, c, ab, ac, bc, abc] = v.r;
    if (difficulty === "easy") {
      const t = CTX[v.ctx], n = v.n, none = n - a - b - ab, sets = [t.a, t.b], key = t.a + t.b;
      const asks = [{ q: t.only, k: a, L: `the part of \\(${t.a}\\) outside \\(${t.b}\\)` }, { q: t.any, k: a + b + ab, L: "all three regions inside the circles" }, { q: t.one, k: a + b, L: "the two parts outside the overlap but inside a circle" }][v.ask];
      return {
        stem: `There are ${n} ${t.who} in a survey. ${a + ab} of them ${t.A}, ${b + ab} ${t.B} and ${ab} ${t.both}.`,
        parts: [
          {
            id: "a", label: "(a)", stem: `Complete the Venn diagram with the number of ${t.who} in each region. \\(${t.a}\\) is the set of those who ${t.A}, and \\(${t.b}\\) is the set of those who ${t.B}.`,
            boxes: [{ id: "v", label: "", answer: { type: "venn", sets, layout: "overlap", regions: Object.fromEntries([[t.a, a], [t.b, b], [key, ab], ["none", none]].map(([k, x]) => [k, { type: "number" as const, value: x as number }])) } }],
            rule: { kind: "regions", box: "v", marks: 3, partial: [{ minCorrect: 3, marks: 2 }, { minCorrect: 2, marks: 1 }] },
            markScheme: ["B3 (3 marks) for all four regions right (2 marks for three, 1 mark for two)"],
            explanation: `Start with the overlap, \\(${ab}\\). Then \\(${a + ab} - ${ab} = ${a}\\) and \\(${b + ab} - ${ab} = ${b}\\). Outside both circles there are \\(${n} - ${a} - ${ab} - ${b} = ${none}\\).`
          },
          {
            id: "b", label: "(b)", stem: `One of the ${t.who} is chosen at random. Find the probability that they ${asks.q}.`, boxes: [{ id: "p", label: "Probability:", answer: prob(Q(asks.k, n)) }], rule: { kind: "all", marks: 1 },
            markScheme: [`B1 (1 mark) for \\(\\frac{${asks.k}}{${n}}\\)`], explanation: `This is ${asks.L}: \\(\\frac{${asks.k}}{${n}}${Q(asks.k, n)[1] === n ? "" : ` = ${probL(Q(asks.k, n))}`}\\).`
          }
        ]
      };
    }
    if (difficulty === "medium") {
      const none = 100 - (a + b + c + ab + ac + bc + abc), PA = a + ab + ac + abc;
      const draw = { sets: ["A", "B", "C"], layout: "overlap" as const, values: { A: "x", B: `${pc(b)}`, C: `${pc(c)}`, AB: `${pc(ab)}`, AC: `${pc(ac)}`, BC: "y", ABC: `${pc(abc)}`, none: `${pc(none)}` } };
      const asks = [{ q: "P(A \\cup B)", k: 100 - none - c, how: "every region inside \\(A\\) or \\(B\\)" }, { q: "P(B' \\cap C)", k: c + ac, how: "the regions inside \\(C\\) but outside \\(B\\)" }, { q: "P((A \\cup C)')", k: b + none, how: "the regions outside both \\(A\\) and \\(C\\)" }][v.ask];
      return {
        stem: `The Venn diagram shows three events, \\(A\\), \\(B\\) and \\(C\\), and their probabilities. \\(x\\) and \\(y\\) are probabilities, and \\(P(A) = ${pc(PA)}\\).`,
        diagram: { svg: renderVenn(draw), alt: describeVenn(draw) },
        parts: [
          { id: "a", label: "(a)", stem: "Find the values of \\(x\\) and \\(y\\).", boxes: [{ id: "x", label: "\\(x =\\)", answer: prob(Q(a, 100)) }, { id: "y", label: "\\(y =\\)", answer: prob(Q(bc, 100)) }], rule: { kind: "each", marks: { x: 1, y: 2 } }, markScheme: [`B1 (1 mark) for \\(x = ${pc(a)}\\)`, `M1 A1 (2 marks) for using a total of 1 to get \\(y = ${pc(bc)}\\)`], explanation: `The regions inside \\(A\\) add up to \\(${pc(PA)}\\), so \\(x = ${pc(PA)} - ${pc(ab)} - ${pc(ac)} - ${pc(abc)} = ${pc(a)}\\). All the regions add up to \\(1\\), so \\(y = 1 - ${pc(100 - bc)} = ${pc(bc)}\\).` },
          { id: "b", label: "(b)", stem: `Find \\(${asks.q}\\).`, boxes: [{ id: "p", label: `\\(${asks.q} =\\)`, answer: prob(Q(asks.k, 100)) }], rule: { kind: "all", marks: 2 }, markScheme: ["M1 (on the paper) for adding the right regions", `A1 (2 marks) for \\(${pc(asks.k)}\\)`], explanation: `Add ${asks.how}: \\(${pc(asks.k)}\\).` }
        ]
      };
    }
    // hard: P(A only) known, P(A|B) and P(B) known → x = P(A∩B), y = P(B only)
    const B = ab + b, none = 100 - a - ab - b, r = Q(ab, B), nA = 100 - a - ab;
    const draw = { sets: ["A", "B"], layout: "overlap" as const, values: { A: `${pc(a)}`, AB: "x", B: "y", none: "z" } };
    return {
      stem: `The Venn diagram shows two events, \\(A\\) and \\(B\\), and their probabilities. \\(x\\), \\(y\\) and \\(z\\) are probabilities. \\(P(B) = ${pc(B)}\\) and \\(P(A \\mid B) = \\frac{${r[0]}}{${r[1]}}\\).`,
      diagram: { svg: renderVenn(draw), alt: describeVenn(draw) },
      parts: [
        { id: "a", label: "(a)", stem: "Find the values of \\(x\\), \\(y\\) and \\(z\\).", boxes: [{ id: "x", label: "\\(x =\\)", answer: prob(Q(ab, 100)) }, { id: "y", label: "\\(y =\\)", answer: prob(Q(b, 100)) }, { id: "z", label: "\\(z =\\)", answer: prob(Q(none, 100)) }], rule: { kind: "each", marks: { x: 2, y: 1, z: 1 } }, markScheme: [`M1 A1 (2 marks) for \\(\\frac{x}{${pc(B)}} = \\frac{${r[0]}}{${r[1]}}\\), so \\(x = ${pc(ab)}\\)`, `B1 (1 mark) for \\(y = ${pc(b)}\\)`, `B1 (1 mark) for \\(z = ${pc(none)}\\)`], explanation: `\\(P(A \\mid B) = \\frac{P(A \\cap B)}{P(B)}\\), so \\(x = \\frac{${r[0]}}{${r[1]}} \\times ${pc(B)} = ${pc(ab)}\\). Then \\(y = ${pc(B)} - ${pc(ab)} = ${pc(b)}\\), and \\(z = 1 - ${pc(a)} - ${pc(B)} = ${pc(none)}\\).` },
        { id: "b", label: "(b)", stem: "Find \\(P(B \\mid A')\\). Give a fraction, or a decimal to 3 significant figures.", boxes: [{ id: "p", label: "\\(P(B \\mid A') =\\)", answer: prob(Q(b, nA)) }], rule: { kind: "all", marks: 2 }, markScheme: [`M1 (on the paper) for \\(\\frac{y}{y + z} = \\frac{${pc(b)}}{${pc(nA)}}\\)`, `A1 (2 marks) for \\(${probL(Q(b, nA))}\\)`], explanation: `Only look outside \\(A\\), where the total is \\(${pc(b)} + ${pc(none)} = ${pc(nA)}\\). The part of this in \\(B\\) is \\(${pc(b)}\\). So \\(P(B \\mid A') = \\frac{${pc(b)}}{${pc(nA)}} = ${probL(Q(b, nA))}\\).` }
      ]
    };
  }
};

export default defineTemplate<Params>({
  id: "is1-probability-venn",
  subject: "ial-maths", paper: 5, topic: "probability", specRefs: ["5F", "5G"],
  difficulties: ["easy", "medium", "hard"], status: "approved",
  modelledOn: "PB1: Venn diagrams with counts and probabilities",
  ...pattern
});
