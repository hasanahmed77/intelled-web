// FC6: use a given formula (pattern catalogue: formulae.md; written for Paper 2 from spec 3B).
// Each method mark has a working box (a value part of the way through), answers to 3 s.f.
// Easy: substitute to find the subject (M1 A1). Medium: find a letter that isn't the subject
// (M1 for its square or the rearranged value, A1). Hard: change the subject (M1 A1), then use it (B1).
import { defineTemplate } from "@/features/content/template";
import type { ExpressionSpec, NumberSpec } from "@/features/marking/types";

type Params = { formula: number; i: number; j: number; k: number };

const sf3 = (value: number): NumberSpec => ({ type: "number", value, accuracy: { kind: "sf", sf: 3 } });
const exact = (value: number): NumberSpec => ({ type: "number", value });
const ex = (value: string, vars: string[], subject: string): ExpressionSpec => ({ type: "expression", value, variables: vars, subject });
const r3 = (v: number) => Number(v.toPrecision(3));
/** "Working: \\(v^{2} =\\)" -> "v^{2}" */
const inner = (label: string) => label.replace("Working: \\(", "").replace(" =\\)", "");
const show = (v: number) => (Number.isInteger(v) ? `${v}` : `${Number(v.toPrecision(6))}`);

/**
 * Each formula: what it is, its values from the picks, and for each difficulty what we ask.
 * Values are kept to 1–2 decimal places so the question reads cleanly.
 */
const FORMULAE = [
  {
    // E = ½ m v²
    name: "The kinetic energy, \\(E\\) joules, of an object of mass \\(m\\) kg moving at \\(v\\) m/s is given by \\(E = \\frac{1}{2}mv^{2}\\)",
    values: (i: number, j: number) => ({ m: 0.5 * (i + 2), v: 1.5 + 0.5 * j }),
    find: (s: { m: number; v: number }) => ({ given: `\\(m = ${show(s.m)}\\) and \\(v = ${show(s.v)}\\)`, ask: "\\(E\\)", step: { label: "Working: \\(v^{2} =\\)", value: s.v * s.v }, value: 0.5 * s.m * s.v * s.v, ms: `\\(\\frac{1}{2} \\times ${show(s.m)} \\times ${show(s.v)}^{2}\\)` }),
    other: (s: { m: number; v: number }) => {
      const E = r3(0.5 * s.m * s.v * s.v);
      return { given: `\\(E = ${show(E)}\\) and \\(m = ${show(s.m)}\\)`, ask: "\\(v\\)", step: { label: "Working: \\(v^{2} =\\)", value: (2 * E) / s.m }, value: Math.sqrt((2 * E) / s.m), ms: `\\(v^{2} = \\frac{2 \\times ${show(E)}}{${show(s.m)}}\\)` };
    },
    subject: { letter: "v", vars: ["E", "m"], value: "sqrt(2E/m)", latex: "\\sqrt{\\frac{2E}{m}}", step: { label: "Working: \\(v^{2} =\\)", value: "2E/m", latex: "\\frac{2E}{m}" }, use: (s: { m: number; v: number }) => ({ given: `\\(E = ${show(r3(0.5 * s.m * s.v * s.v) * 10)}\\) and \\(m = ${show(s.m)}\\)`, value: Math.sqrt((2 * r3(0.5 * s.m * s.v * s.v) * 10) / s.m) }) }
  },
  {
    // V = π r² h
    name: "The volume, \\(V\\) cm³, of a cylinder with radius \\(r\\) cm and height \\(h\\) cm is given by \\(V = \\pi r^{2}h\\)",
    values: (i: number, j: number) => ({ r: 1.5 + 0.5 * i, h: 4 + j }),
    find: (s: { r: number; h: number }) => ({ given: `\\(r = ${show(s.r)}\\) and \\(h = ${show(s.h)}\\)`, ask: "\\(V\\)", step: { label: "Working: \\(r^{2} =\\)", value: s.r * s.r }, value: Math.PI * s.r * s.r * s.h, ms: `\\(\\pi \\times ${show(s.r)}^{2} \\times ${show(s.h)}\\)` }),
    other: (s: { r: number; h: number }) => {
      const V = r3(Math.PI * s.r * s.r * s.h);
      return { given: `\\(V = ${show(V)}\\) and \\(h = ${show(s.h)}\\)`, ask: "\\(r\\)", step: { label: "Working: \\(r^{2} =\\)", value: V / (Math.PI * s.h) }, value: Math.sqrt(V / (Math.PI * s.h)), ms: `\\(r^{2} = \\frac{${show(V)}}{\\pi \\times ${show(s.h)}}\\)` };
    },
    subject: { letter: "r", vars: ["V", "h"], value: "sqrt(V/(pi*h))", latex: "\\sqrt{\\frac{V}{\\pi h}}", step: { label: "Working: \\(r^{2} =\\)", value: "V/(pi*h)", latex: "\\frac{V}{\\pi h}" }, use: (s: { r: number; h: number }) => ({ given: `\\(V = ${show(r3(Math.PI * s.r * s.r * s.h) * 2)}\\) and \\(h = ${show(s.h)}\\)`, value: Math.sqrt((r3(Math.PI * s.r * s.r * s.h) * 2) / (Math.PI * s.h)) }) }
  },
  {
    // v² = u² + 2as
    name: "An object has initial speed \\(u\\) m/s and constant acceleration \\(a\\) m/s². After travelling \\(s\\) metres its speed is \\(v\\) m/s, where \\(v^{2} = u^{2} + 2as\\)",
    values: (i: number, j: number) => ({ u: 2 + i, a: 0.5 + 0.5 * j, s: 10 + 5 * ((i + j) % 4) }),
    find: (s: { u: number; a: number; s: number }) => ({ given: `\\(u = ${show(s.u)}\\), \\(a = ${show(s.a)}\\) and \\(s = ${show(s.s)}\\)`, ask: "\\(v\\)", step: { label: "Working: \\(v^{2} =\\)", value: s.u * s.u + 2 * s.a * s.s }, value: Math.sqrt(s.u * s.u + 2 * s.a * s.s), ms: `\\(v^{2} = ${show(s.u)}^{2} + 2 \\times ${show(s.a)} \\times ${show(s.s)}\\)` }),
    other: (s: { u: number; a: number; s: number }) => {
      const v = r3(Math.sqrt(s.u * s.u + 2 * s.a * s.s)) + 0.5;
      return { given: `\\(v = ${show(v)}\\), \\(u = ${show(s.u)}\\) and \\(s = ${show(s.s)}\\)`, ask: "\\(a\\)", step: { label: "Working: \\(2as =\\)", value: v * v - s.u * s.u }, value: (v * v - s.u * s.u) / (2 * s.s), ms: `\\(2 \\times a \\times ${show(s.s)} = ${show(v)}^{2} - ${show(s.u)}^{2}\\)` };
    },
    subject: { letter: "u", vars: ["v", "a", "s"], value: "sqrt(v^2 - 2a*s)", latex: "\\sqrt{v^{2} - 2as}", step: { label: "Working: \\(u^{2} =\\)", value: "v^2 - 2a*s", latex: "v^{2} - 2as" }, use: (s: { u: number; a: number; s: number }) => { const v = r3(Math.sqrt(s.u * s.u + 2 * s.a * s.s)) + 1; return { given: `\\(v = ${show(v)}\\), \\(a = ${show(s.a)}\\) and \\(s = ${show(s.s)}\\)`, value: Math.sqrt(v * v - 2 * s.a * s.s) }; } }
  }
] as const;

export default defineTemplate<Params>({
  id: "mb2-formulae-use-formulae",
  subject: "maths-b",
  paper: 2,
  topic: "formulae",
  specRefs: ["3B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "FC6: substitute into a given formula, find a letter that isn't the subject, change the subject and use it",
  pick: (rng) => ({ formula: rng.int(0, FORMULAE.length - 1), i: rng.int(0, 8), j: rng.int(0, 8), k: rng.int(0, 1) }),
  build: ({ formula, i, j }, difficulty) => {
    const F = FORMULAE[formula];
    const s = F.values(i, j) as any;

    if (difficulty === "easy" || difficulty === "medium") {
      const q = difficulty === "easy" ? F.find(s) : F.other(s);
      return {
        stem: `${F.name}.`,
        parts: [
          {
            id: "a",
            label: "",
            stem: `Work out the value of ${q.ask} when ${q.given}.\nGive your answer correct to 3 significant figures.`,
            boxes: [
              { id: "work", label: q.step.label, answer: Number.isInteger(q.step.value) ? exact(q.step.value) : sf3(q.step.value) },
              { id: "ans", label: q.ask.replace("\\)", " =\\)"), answer: sf3(q.value) }
            ],
            rule: { kind: "final", final: "ans", marks: 2, method: [{ box: "work", marks: 1 }] },
            markScheme: [`M1 for a correct substitution, e.g. ${q.ms}`, `A1 for ${r3(q.value)} (awrt)`],
            explanation: `Substitute: ${q.ms}, so \\(${inner(q.step.label)} = ${show(r3(q.step.value))}\\).\nSo ${q.ask.replace("\\)", ` = ${show(r3(q.value))}\\)`)} to 3 s.f.`
          }
        ]
      };
    }

    const sub = F.subject;
    const use = sub.use(s);
    return {
      stem: `${F.name}.`,
      parts: [
        {
          id: "a",
          label: "(a)",
          stem: `Make \\(${sub.letter}\\) the subject of the formula. \\(${sub.letter}\\) is positive.`,
          boxes: [
            { id: "work", label: sub.step.label, answer: { type: "expression", value: sub.step.value, variables: [...sub.vars] } },
            { id: "ans", label: `\\(${sub.letter} =\\)`, answer: ex(sub.value, [...sub.vars], sub.letter) }
          ],
          rule: { kind: "final", final: "ans", marks: 2, method: [{ box: "work", marks: 1 }] },
          markScheme: [`M1 for \\(${inner(sub.step.label)} = ${sub.step.latex}\\)`, `A1 for \\(${sub.letter} = ${sub.latex}\\) oe`],
          explanation: `Rearrange: \\(${inner(sub.step.label)} = ${sub.step.latex}\\).\nTake the positive square root: \\(${sub.letter} = ${sub.latex}\\).`
        },
        {
          id: "b",
          label: "(b)",
          stem: `Find the value of \\(${sub.letter}\\) when ${use.given}.\nGive your answer correct to 3 significant figures.`,
          boxes: [{ id: "ans", label: `\\(${sub.letter} =\\)`, answer: sf3(use.value) }],
          rule: { kind: "all", marks: 1 },
          markScheme: [`B1 for ${r3(use.value)} (awrt)`],
          explanation: `Substitute into \\(${sub.letter} = ${sub.latex}\\): \\(${sub.letter} = ${show(r3(use.value))}\\) to 3 s.f.`
        }
      ]
    };
  }
});
