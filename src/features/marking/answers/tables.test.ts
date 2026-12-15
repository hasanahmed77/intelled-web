import { describe, expect, it } from "vitest";
import {
  canonicalOrder,
  canonicalTickTable,
  checkMatch,
  checkOrder,
  checkSelect,
  checkTickTable,
  tickedIds,
  validateMatch,
  validateOrder,
  validateSelect,
  validateTickTable
} from "@/features/marking/answers/tables";
import { canonicalAnswer, checkAnswer, validateSpec } from "@/features/marking/check";
import { markPart, validatePart, type MarkablePart } from "@/features/marking/mark";
import type { MatchSpec, OrderSpec, SelectSpec, TickTableSpec } from "@/features/marking/types";

const variables: TickTableSpec = {
  type: "tick-table",
  mode: "one",
  columns: [
    { id: "independent", text: "independent" },
    { id: "dependent", text: "dependent" },
    { id: "control", text: "control" }
  ],
  rows: [
    { id: "length", text: "length of wire", ticks: ["independent"] },
    { id: "current", text: "current", ticks: ["dependent"] },
    { id: "temperature", text: "temperature", ticks: ["control"] },
    { id: "voltage", text: "voltage of supply", ticks: ["control"] }
  ]
};

const stops: TickTableSpec = {
  type: "tick-table",
  mode: "any",
  columns: [
    { id: "alpha", text: "alpha" },
    { id: "beta", text: "beta" },
    { id: "gamma", text: "gamma" }
  ],
  rows: [
    { id: "paper", text: "paper", ticks: ["alpha"] },
    { id: "aluminium", text: "aluminium", ticks: ["alpha", "beta"] },
    { id: "air", text: "a few cm of air", ticks: [] }
  ]
};

describe("tick tables (M-14)", () => {
  it("marks one tick per row, and a row with two ticks scores 0", () => {
    const all = canonicalTickTable(variables);
    expect(checkTickTable(variables, all)).toEqual({ correct: true, regions: { length: true, current: true, temperature: true, voltage: true } });
    const r = checkTickTable(variables, { ...all, length: "independent,dependent", current: "control" });
    expect(r).toEqual({ correct: false, reason: "wrong", regions: { length: false, current: false, temperature: true, voltage: true } });
    expect(checkTickTable(variables, {})).toMatchObject({ correct: false, reason: "empty" });
  });

  it("marks any-number rows exactly, including a row with no ticks", () => {
    expect(checkAnswer(stops, canonicalAnswer(stops))).toMatchObject({ correct: true });
    expect(checkTickTable(stops, { paper: "alpha", aluminium: "beta", air: "gamma" }).regions).toEqual({ paper: true, aluminium: false, air: false });
    expect(checkTickTable(stops, { paper: "alpha", aluminium: "beta, alpha" }).correct).toBe(true);
  });

  it("validates the table", () => {
    expect(validateSpec(variables)).toEqual([]);
    expect(validateTickTable({ ...variables, rows: [{ id: "x", text: "x", ticks: ["independent", "control"] }] })).toEqual(["row x needs exactly one tick"]);
    expect(validateTickTable({ ...stops, rows: [{ id: "x", text: "x", ticks: ["delta"] }] })).toEqual(["row x ticks delta, which isn't a column"]);
    expect(validateTickTable({ ...stops, columns: [{ id: "A", text: " " }], rows: [] })).toEqual([
      "needs at least 2 column",
      'column id "A" must be lowercase words joined by -',
      "column A needs text",
      "needs at least 1 row"
    ]);
    expect(validateTickTable({ ...stops, rows: [{ id: "x", text: "x", ticks: [] }, { id: "x", text: "y", ticks: [] }] })).toEqual(["row ids must be different"]);
  });

  it("reads ticks as a list or a comma string", () => {
    expect(tickedIds(" a, b,,a ")).toEqual(["a", "b"]);
    expect(tickedIds(["b", " c "])).toEqual(["b", "c"]);
  });

  it("takes a mark per row or Pearson's bands through the regions rule", () => {
    // all 4 rows = 3 marks, 3 rows = 2, 2 rows = 1
    const part: MarkablePart = {
      id: "a",
      boxes: [{ id: "t", answer: variables }],
      rule: { kind: "regions", box: "t", marks: 3, partial: [{ minCorrect: 3, marks: 2 }, { minCorrect: 2, marks: 1 }] }
    };
    expect(validatePart(part)).toEqual([]);
    const all = canonicalTickTable(variables);
    expect(markPart(part, { t: all }).awarded).toBe(3);
    expect(markPart(part, { t: { ...all, length: "dependent" } }).awarded).toBe(2);
    expect(markPart(part, { t: { ...all, length: "dependent", current: "" } }).awarded).toBe(1);
    expect(markPart(part, { t: { length: "dependent" } }).awarded).toBe(0);
    expect(validatePart({ ...part, rule: { ...part.rule, partial: [{ minCorrect: 4, marks: 2 }] } as MarkablePart["rule"] })[0]).toMatch(/go down/);
  });

  it("refuses a non-record input", () => {
    expect(checkAnswer(variables, "independent")).toEqual({ correct: false, reason: "unreadable" });
  });
});

const select: SelectSpec = {
  type: "select",
  answers: ["infrared", "microwaves"],
  options: [
    { id: "infrared", text: "infrared" },
    { id: "microwaves", text: "microwaves" },
    { id: "gamma", text: "gamma rays" },
    { id: "x-rays", text: "X-rays" },
    { id: "alpha", text: "alpha particles" }
  ]
};

describe("select all that apply (M-14)", () => {
  it("needs exactly the right ticks for full marks", () => {
    expect(checkSelect(select, ["infrared", "microwaves"])).toEqual({ correct: true, regions: { infrared: true, microwaves: true }, score: 2 });
    expect(checkAnswer(select, canonicalAnswer(select))).toMatchObject({ correct: true });
    expect(checkSelect(select, "infrared")).toEqual({ correct: false, reason: "wrong", regions: { infrared: true, microwaves: false }, score: 1 });
  });

  it("cancels a right tick for each wrong one", () => {
    expect(checkSelect(select, ["infrared", "microwaves", "gamma"]).score).toBe(1);
    expect(checkSelect(select, ["infrared", "gamma", "alpha"]).score).toBe(0);
    expect(checkSelect(select, [])).toMatchObject({ correct: false, reason: "empty", score: 0 });
    expect(checkSelect(select, ["ultraviolet"])).toEqual({ correct: false, reason: "unreadable" });
  });

  it("marks with the regions rule using the score", () => {
    const part: MarkablePart = {
      id: "a",
      boxes: [{ id: "s", answer: select }],
      rule: { kind: "regions", box: "s", marks: 2, partial: [{ minCorrect: 1, marks: 1 }] }
    };
    expect(validatePart(part)).toEqual([]);
    expect(markPart(part, { s: ["infrared", "microwaves"] }).awarded).toBe(2);
    expect(markPart(part, { s: ["infrared", "microwaves", "gamma"] }).awarded).toBe(1);
    expect(markPart(part, { s: ["infrared", "gamma"] }).awarded).toBe(0);
    expect(markPart(part, { s: ["infrared", "gamma"] }).boxes[0].score).toBe(0);
  });

  it("validates", () => {
    expect(validateSpec(select)).toEqual([]);
    expect(validateSelect({ ...select, answers: [] })).toEqual(["select needs at least one right option"]);
    expect(validateSelect({ ...select, answers: ["infrared", "infrared", "uv"] })).toEqual([
      "select answers must be different",
      "the answer uv isn't one of the options"
    ]);
  });
});

const hr: MatchSpec = {
  type: "match",
  left: [
    { id: "sun", text: "the Sun" },
    { id: "white-dwarf", text: "a white dwarf" },
    { id: "red-giant", text: "a red giant" }
  ],
  right: [
    { id: "main-sequence", text: "main sequence" },
    { id: "bottom-left", text: "bottom left" },
    { id: "top-right", text: "top right" },
    { id: "top-left", text: "top left" }
  ],
  answer: { sun: "main-sequence", "white-dwarf": "bottom-left", "red-giant": "top-right" }
};

describe("matching (M-14)", () => {
  it("marks each link", () => {
    expect(checkAnswer(hr, canonicalAnswer(hr))).toMatchObject({ correct: true });
    expect(checkMatch(hr, { sun: "main-sequence", "white-dwarf": "top-left" })).toEqual({
      correct: false,
      reason: "wrong",
      regions: { sun: true, "white-dwarf": false, "red-giant": false }
    });
    expect(checkMatch(hr, {})).toMatchObject({ reason: "empty" });
  });

  it("validates", () => {
    expect(validateSpec(hr)).toEqual([]);
    expect(validateMatch({ ...hr, answer: { sun: "middle", ghost: "top-left" } })).toEqual([
      "left item sun matches middle, which isn't a right item",
      "left item white-dwarf has no match",
      "left item red-giant has no match",
      "a match is given for unknown left item ghost"
    ]);
  });
});

const life: OrderSpec = {
  type: "order",
  items: [
    { id: "nebula", text: "nebula" },
    { id: "protostar", text: "protostar" },
    { id: "main-sequence", text: "main sequence star" },
    { id: "red-giant", text: "red giant" }
  ],
  answer: ["nebula", "protostar", "main-sequence", "red-giant"]
};

describe("ordering (M-14)", () => {
  it("marks each item's position", () => {
    expect(canonicalOrder(life)).toEqual({ nebula: "1", protostar: "2", "main-sequence": "3", "red-giant": "4" });
    expect(checkAnswer(life, canonicalAnswer(life))).toMatchObject({ correct: true });
    expect(checkOrder(life, { nebula: "1", protostar: "3", "main-sequence": "2", "red-giant": " 4 " }).regions).toEqual({
      nebula: true,
      protostar: false,
      "main-sequence": false,
      "red-giant": true
    });
    expect(checkOrder(life, { nebula: "first" }).regions?.nebula).toBe(false);
    expect(checkOrder(life, {})).toMatchObject({ reason: "empty" });
  });

  it("validates", () => {
    expect(validateSpec(life)).toEqual([]);
    expect(validateOrder({ ...life, answer: ["nebula", "nebula", "protostar", "red-giant"] })).toEqual(["the order must list every item exactly once"]);
  });
});

describe("inputs and rules for every item type", () => {
  it("refuses the wrong kind of input", () => {
    expect(checkAnswer(select, { a: "b" })).toEqual({ correct: false, reason: "unreadable" });
    expect(checkAnswer(hr, "sun")).toEqual({ correct: false, reason: "unreadable" });
    expect(checkAnswer(life, ["nebula"])).toEqual({ correct: false, reason: "unreadable" });
  });

  it("marks matching and ordering with the regions rule", () => {
    const match: MarkablePart = { id: "a", boxes: [{ id: "m", answer: hr }], rule: { kind: "regions", box: "m", marks: 2, partial: [{ minCorrect: 2, marks: 1 }] } };
    expect(validatePart(match)).toEqual([]);
    expect(markPart(match, { m: { sun: "main-sequence", "white-dwarf": "bottom-left" } }).awarded).toBe(1);
    const order: MarkablePart = { id: "a", boxes: [{ id: "o", answer: life }], rule: { kind: "regions", box: "o", marks: 1, partial: [] } };
    expect(validatePart(order)).toEqual([]);
    expect(markPart(order, { o: canonicalOrder(life) }).awarded).toBe(1);
    const notItems: MarkablePart = { id: "a", boxes: [{ id: "n", answer: { type: "number", value: 1 } }], rule: { kind: "regions", box: "n", marks: 1, partial: [] } };
    expect(validatePart(notItems)).toEqual(["part a: regions box n isn't marked item by item"]);
  });
});
