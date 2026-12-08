// IS1: the exact value of a number to a zero, negative or fractional power (pattern
// catalogue: indices-and-surds.md). Two parts, B1 each; an answer left as a power is
// the right value in the wrong form.
import { defineTemplate, type Difficulty, type QuestionPart } from "@/features/content/template";
import type { ExactSpec } from "@/features/marking/types";
import type { Rng } from "@/shared/lib/rng";
import { fracLatex, fractionSpec, reduce } from "../../../lib/surds";

/** (num/den)^(p/q), written with a base whose q-th root is whole. */
type Item = { num: number; den: number; p: number; q: number };

type Params = { items: Item[] };

const pow = (x: number, n: number) => x ** n;

/** Easy: zero power, a whole negative power, or a square or cube root as a power. */
function easyItem(rng: Rng, kind: number): Item {
  if (kind === 0) return { num: rng.int(2, 30), den: 1, p: 0, q: 1 };
  if (kind === 1) return { num: rng.int(2, 12), den: 1, p: -rng.int(1, 2), q: 1 };
  if (kind === 2) return { num: pow(rng.int(2, 15), 2), den: 1, p: 1, q: 2 };
  return { num: pow(rng.int(2, 6), 3), den: 1, p: 1, q: 3 };
}

/** Medium: a whole number to a power m/n or −m/n. */
function mediumItem(rng: Rng, negative: boolean): Item {
  const q = rng.pick([2, 3, 4]);
  const p = q === 2 ? rng.pick([3, 3, 5]) : q === 3 ? rng.pick([2, 4]) : 3;
  // keep the answer under about 1000
  const root = q === 2 ? rng.int(2, p === 5 ? 3 : 9) : q === 3 ? rng.int(2, p === 4 ? 4 : 6) : rng.int(2, 3);
  return { num: pow(root, q), den: 1, p: negative ? -p : p, q };
}

/** Hard: a fraction to a negative power, whole or fractional. */
function hardItem(rng: Rng, fractional: boolean): Item {
  const q = fractional ? rng.pick([2, 3]) : 1;
  const top = rng.int(1, q === 3 ? 5 : 9);
  const bottom = rng.int(2, q === 3 ? 5 : 9);
  const p = q === 1 ? -rng.int(2, 3) : -rng.pick(q === 2 ? [1, 3] : [1, 2]);
  return { num: pow(top, q), den: pow(bottom, q), p, q };
}

function pickItems(rng: Rng, difficulty: Difficulty): Item[] {
  if (difficulty === "easy") {
    const kinds = rng.shuffle([0, 1, 2, 3]).slice(0, 2);
    return kinds.map((k) => easyItem(rng, k));
  }
  if (difficulty === "medium") return [mediumItem(rng, false), mediumItem(rng, true)];
  return [hardItem(rng, false), hardItem(rng, true)];
}

const root = (n: number, q: number) => Math.round(n ** (1 / q));

/** The value as a reduced fraction [top, bottom]. */
function valueOf({ num, den, p, q }: Item): [number, number] {
  const [a, b] = [root(num, q), root(den, q)];
  const m = Math.abs(p);
  return p >= 0 ? reduce(pow(a, m), pow(b, m)) : reduce(pow(b, m), pow(a, m));
}

const baseLatex = ({ num, den }: Item) => (den === 1 ? `${num}` : `\\left(${fracLatex(num, den)}\\right)`);
const itemLatex = (item: Item) => `${baseLatex(item)}^{${fracLatex(item.p, item.q)}}`;

function steps(item: Item): string {
  const { num, den, p, q } = item;
  const [top, bottom] = valueOf(item);
  const answer = fracLatex(top, bottom);
  if (p === 0) return `Anything (except 0) to the power 0 is 1: \\(${itemLatex(item)} = 1\\).`;
  const m = Math.abs(p);
  const rootName = q === 2 ? "square root" : q === 3 ? "cube root" : `${q}th root`;
  const flip = p < 0 ? `A negative power means one over (flip the fraction): ` : "";
  const power = m === 1 && q === 1 ? "" : `^{${fracLatex(m, q)}}`;
  const flipped = den === 1 ? `\\frac{1}{${num}${power}}` : num === 1 ? `${den}${power}` : `\\left(${fracLatex(den, num)}\\right)${power}`;
  const parts: string[] = [];
  if (p < 0) parts.push(`${flip}\\(${itemLatex(item)} = ${flipped}\\).`);
  if (q > 1) {
    const rootText = den === 1 ? `the ${rootName} of ${num} is ${root(num, q)}` : `the ${rootName}s of ${num} and ${den} are ${root(num, q)} and ${root(den, q)}`;
    parts.push(`The denominator ${q} of the power means a ${rootName}: ${rootText}.`);
  }
  if (m > 1) parts.push(`Then raise to the power ${m}.`);
  parts.push(`So \\(${itemLatex(item)} = ${answer}\\).`);
  return parts.join(" ");
}

function mistakes(item: Item): Array<{ value: [number, number]; feedback: string }> {
  const { num, den, p, q } = item;
  const [top, bottom] = valueOf(item);
  const list: Array<{ value: [number, number]; feedback: string }> = [];
  if (p === 0) list.push({ value: [0, 1], feedback: "A power of 0 gives 1, not 0." });
  if (p < 0) {
    list.push({ value: [-top, bottom], feedback: "A negative power doesn't make the number negative: it means one over (the reciprocal)." });
    list.push({ value: [bottom, top], feedback: "Remember the negative power: it flips the fraction." });
  }
  if (q > 1 || Math.abs(p) > 1) {
    list.push({
      value: reduce(num * p, den * q),
      feedback:
        q === 1
          ? `The power isn't a multiplier: a power of ${Math.abs(p)} means ${Math.abs(p)} copies multiplied together.`
          : `The power isn't a multiplier: \\(${fracLatex(p, q)}\\) means take a root and raise to a power, not multiply by \\(${fracLatex(p, q)}\\).`
    });
  }
  return list.filter((e, i, all) => {
    const [a, b] = reduce(e.value[0], e.value[1]);
    return !(a === top && b === bottom) && all.findIndex((o) => reduce(o.value[0], o.value[1]).join() === `${a},${b}`) === i;
  });
}

export default defineTemplate<Params>({
  id: "mb1-indices-and-surds-evaluate-powers",
  subject: "maths-b",
  paper: 1,
  topic: "indices-and-surds",
  specRefs: ["1C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "IS1: exact value of a number to a zero, negative or fractional power",
  pick: (rng, difficulty) => ({ items: pickItems(rng, difficulty) }),
  accept: ({ items }, difficulty) => {
    // hard bases are fractions in their lowest terms, and cubes stay small
    if (difficulty === "hard" && items.some(({ num, den, p, q }) => den === 1 || reduce(num, den)[1] !== den || (q === 1 && Math.abs(p) === 3 && Math.max(num, den) > 5))) return false;
    const values = items.map((item) => valueOf(item));
    // two different questions with different answers, and nothing trivially 1 except a zero power
    return items[0].num !== items[1].num && values[0].join() !== values[1].join() && items.every((item, i) => item.p === 0 || values[i].join() !== "1,1");
  },
  build: ({ items }) => {
    const parts: QuestionPart[] = items.map((item, i) => {
      const [top, bottom] = valueOf(item);
      const answer: ExactSpec = fractionSpec(top, bottom);
      return {
        id: i === 0 ? "a" : "b",
        label: i === 0 ? "(a)" : "(b)",
        stem: `Find the value of \\(${itemLatex(item)}\\).`,
        boxes: [
          {
            id: "answer",
            answer,
            commonErrors: mistakes(item).map((e) => ({ match: fractionSpec(e.value[0], e.value[1]), feedback: e.feedback }))
          }
        ],
        rule: { kind: "all", marks: 1 },
        markScheme: [`B1 for \\(${fracLatex(top, bottom)}\\) cao (a whole number or a fraction in its simplest form, not left as a power)`],
        explanation: steps(item)
      };
    });
    return {
      stem: "Do not use a calculator. Give each answer as a whole number or as a fraction in its simplest form.",
      parts
    };
  }
});
