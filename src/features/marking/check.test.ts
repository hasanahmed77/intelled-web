import { describe, expect, it } from "vitest";
import { parseMatrix, splitTopLevel } from "@/features/marking/answers/collections";
import { canonicalAnswer, checkAnswer, validateSpec } from "@/features/marking/check";
import type { AnswerSpec } from "@/features/marking/types";

const yes = { correct: true };
const no = (reason: string) => ({ correct: false, reason });

describe("splitTopLevel", () => {
  it("ignores commas inside brackets", () => {
    expect(splitTopLevel("1, (2, 3), {4, 5}")).toEqual(["1", "(2, 3)", "{4, 5}"]);
  });
});

describe("checkAnswer dispatch", () => {
  it("routes single-box types", () => {
    expect(checkAnswer({ type: "number", value: 3 }, "3")).toEqual(yes);
    expect(checkAnswer({ type: "exact", value: "sqrt(2)" }, "√2")).toEqual(yes);
    expect(checkAnswer({ type: "expression", value: "2x", variables: ["x"] }, "x+x")).toEqual(yes);
    expect(checkAnswer({ type: "equation", value: "y=x", variables: ["x", "y"] }, "x=y")).toEqual(yes);
    expect(checkAnswer({ type: "inequality", variable: "x", value: "x>1" }, "1<x")).toEqual(yes);
  });

  it("rejects box shapes that don't fit the type", () => {
    expect(checkAnswer({ type: "number", value: 3 }, ["3"])).toEqual(no("unreadable"));
    expect(checkAnswer({ type: "equation", value: "y=x", variables: ["x", "y"] }, ["y=x"])).toEqual(no("unreadable"));
    expect(checkAnswer({ type: "inequality", variable: "x", value: "x>1" }, ["x>1"])).toEqual(no("unreadable"));
    expect(checkAnswer({ type: "set", items: [] }, [["1"]])).toEqual(no("unreadable"));
    expect(checkAnswer({ type: "tuple", items: [] }, [["1"]])).toEqual(no("unreadable"));
    expect(checkAnswer({ type: "matrix", rows: [] }, ["1"])).toEqual(no("unreadable"));
  });
});

describe("text", () => {
  const spec: AnswerSpec = { type: "text", accept: ["Isosceles", "isosceles triangle"] };
  it("ignores case, spacing and a full stop", () => {
    expect(checkAnswer(spec, "  isosceles.")).toEqual(yes);
    expect(checkAnswer(spec, "ISOSCELES   TRIANGLE")).toEqual(yes);
    expect(checkAnswer(spec, "scalene")).toEqual(no("wrong"));
    expect(checkAnswer(spec, "")).toEqual(no("empty"));
  });
});

describe("sets", () => {
  const spec: AnswerSpec = {
    type: "set",
    items: [
      { type: "number", value: 2 },
      { type: "number", value: 3 },
      { type: "number", value: 5 }
    ]
  };

  it("ignores order and accepts common notations", () => {
    expect(checkAnswer(spec, "{2, 3, 5}")).toEqual(yes);
    expect(checkAnswer(spec, "5, 2, 3")).toEqual(yes);
    expect(checkAnswer(spec, "\\{3,5,2\\}")).toEqual(yes);
    expect(checkAnswer(spec, ["3", "2", "5"])).toEqual(yes);
  });

  it("explains wrong sets", () => {
    expect(checkAnswer(spec, "{2, 3}")).toEqual(no("count"));
    expect(checkAnswer(spec, "{2, 3, 7}")).toEqual(no("wrong"));
    expect(checkAnswer(spec, "{2, 2, 3}")).toEqual(no("wrong"));
    expect(checkAnswer(spec, "{2, , 3}")).toEqual(no("unreadable"));
    expect(checkAnswer(spec, "")).toEqual(no("empty"));
  });

  it("handles the empty set", () => {
    const empty: AnswerSpec = { type: "set", items: [] };
    expect(checkAnswer(empty, "∅")).toEqual(yes);
    expect(checkAnswer(empty, "{ }")).toEqual(yes);
    expect(checkAnswer(empty, "\\emptyset")).toEqual(yes);
    expect(checkAnswer(empty, "{1}")).toEqual(no("count"));
  });

  it("matches items that could fit several expected items", () => {
    const tricky: AnswerSpec = {
      type: "set",
      items: [
        { type: "number", value: 2, accuracy: { kind: "range", min: 1, max: 3 } },
        { type: "number", value: 2 }
      ]
    };
    // "2" must go to the exact item and "1.5" to the range, whichever order they're typed
    expect(checkAnswer(tricky, "2, 1.5")).toEqual(yes);
    expect(checkAnswer(tricky, "1.5, 2")).toEqual(yes);
  });
});

describe("tuples", () => {
  const point: AnswerSpec = {
    type: "tuple",
    items: [
      { type: "number", value: 3 },
      { type: "number", value: -2 }
    ]
  };

  it("checks order and accepts brackets or separate boxes", () => {
    expect(checkAnswer(point, "(3, -2)")).toEqual(yes);
    expect(checkAnswer(point, "3, −2")).toEqual(yes);
    expect(checkAnswer(point, ["3", "-2"])).toEqual(yes);
    expect(checkAnswer(point, "(-2, 3)")).toEqual(no("wrong"));
    expect(checkAnswer(point, "(3)")).toEqual(no("count"));
    expect(checkAnswer(point, "(3,)")).toEqual(no("unreadable"));
    expect(checkAnswer(point, "")).toEqual(no("empty"));
    expect(checkAnswer(point, ["", ""])).toEqual(no("empty"));
  });

  it("keeps brackets that don't wrap the whole answer", () => {
    const pair: AnswerSpec = {
      type: "tuple",
      items: [
        { type: "expression", value: "x+1", variables: ["x"] },
        { type: "expression", value: "x+2", variables: ["x"] }
      ]
    };
    expect(checkAnswer(pair, "(x+1), (x+2)")).toEqual(yes);
  });
});

describe("matrices", () => {
  const spec: AnswerSpec = {
    type: "matrix",
    rows: [
      [{ type: "number", value: 1 }, { type: "number", value: 2 }],
      [{ type: "number", value: 3 }, { type: "number", value: 4 }]
    ]
  };

  it("reads grids and common written forms", () => {
    expect(checkAnswer(spec, [["1", "2"], ["3", "4"]])).toEqual(yes);
    expect(checkAnswer(spec, "[[1, 2], [3, 4]]")).toEqual(yes);
    expect(checkAnswer(spec, "1 2; 3 4")).toEqual(yes);
    expect(checkAnswer(spec, "\\begin{pmatrix}1 & 2 \\\\ 3 & 4\\end{pmatrix}")).toEqual(yes);
  });

  it("explains wrong matrices", () => {
    expect(checkAnswer(spec, [["1", "2"], ["4", "3"]])).toEqual(no("wrong"));
    expect(checkAnswer(spec, "1 2 3; 4 5 6")).toEqual(no("count"));
    expect(checkAnswer(spec, [["", ""], ["", ""]])).toEqual(no("empty"));
    expect(checkAnswer(spec, "")).toEqual(no("empty"));
    expect(checkAnswer(spec, "1,; 3 4")).toEqual(no("unreadable"));
  });

  it("parses grids", () => {
    expect(parseMatrix("(1, 2), (3, 4)")).toEqual([["1", "2"], ["3", "4"]]);
  });
});

describe("canonicalAnswer", () => {
  const specs: AnswerSpec[] = [
    { type: "number", value: 12.5, units: ["cm"] },
    { type: "exact", value: "2sqrt(3)", simplestSurd: true },
    { type: "expression", value: "(x+1)(x-2)", variables: ["x"], form: "factorised" },
    { type: "equation", value: "y = 2x + 3", variables: ["x", "y"] },
    { type: "inequality", variable: "x", value: "-2 < x <= 5" },
    { type: "text", accept: ["obtuse"] },
    { type: "set", items: [{ type: "number", value: 1 }, { type: "exact", value: "1/3" }] },
    { type: "tuple", items: [{ type: "number", value: 3 }, { type: "number", value: -2 }] },
    { type: "matrix", rows: [[{ type: "number", value: 0 }, { type: "number", value: -1 }], [{ type: "number", value: 1 }, { type: "number", value: 0 }]] }
  ];
  it.each(specs.map((s) => [s.type, s] as const))("%s canonical answer marks as correct", (_type, spec) => {
    expect(checkAnswer(spec, canonicalAnswer(spec))).toEqual(yes);
  });
});

describe("validateSpec", () => {
  it("accepts usable specs", () => {
    const specs: AnswerSpec[] = [
      { type: "number", value: 3 },
      { type: "exact", value: "2sqrt(3)" },
      { type: "expression", value: "x^2+1", variables: ["x"] },
      { type: "equation", value: "y=2x", variables: ["x", "y"] },
      { type: "inequality", variable: "x", value: "x > 2" },
      { type: "text", accept: ["yes"] },
      { type: "set", items: [{ type: "number", value: 1 }] },
      { type: "matrix", rows: [[{ type: "exact", value: "1/2" }]] }
    ];
    for (const spec of specs) expect(validateSpec(spec), spec.type).toEqual([]);
  });

  it("reports broken specs", () => {
    expect(validateSpec({ type: "number", value: Infinity })).toEqual(["number value isn't finite"]);
    expect(validateSpec({ type: "exact", value: "sqrt(" })).toEqual(['can\'t parse "sqrt("']);
    expect(validateSpec({ type: "exact", value: "sqrt(-2)" })).toEqual(['"sqrt(-2)" isn\'t a real number']);
    expect(validateSpec({ type: "expression", value: "x+y", variables: ["x"] })).toEqual([
      '"x+y" uses y, not listed as variables'
    ]);
    expect(validateSpec({ type: "expression", value: "2x", variables: ["x"], subject: "x" })).toEqual(["the subject x can't also be a variable"]);
    expect(validateSpec({ type: "equation", value: "y 2x", variables: ["x", "y"] })).toEqual(['"y 2x" needs exactly one =']);
    expect(validateSpec({ type: "inequality", variable: "x", value: "x ~ 2" })).toEqual(['can\'t parse inequality "x ~ 2"']);
    expect(validateSpec({ type: "tuple", items: [{ type: "exact", value: "(" }] })).toHaveLength(1);
    expect(validateSpec({ type: "matrix", rows: [[{ type: "exact", value: "(" }]] })).toHaveLength(1);
  });
});

describe("units (M-17)", () => {
  it("checks, shows and validates unit answers", () => {
    expect(checkAnswer({ type: "unit", accept: ["N"] }, "N")).toEqual({ correct: true });
    expect(checkAnswer({ type: "unit", accept: ["N"] }, ["N"])).toEqual({ correct: false, reason: "unreadable" });
    expect(canonicalAnswer({ type: "unit", accept: ["N", "kg m/s^2"] })).toBe("N");
    expect(validateSpec({ type: "unit", accept: ["N"] })).toEqual([]);
    expect(validateSpec({ type: "unit", accept: ["zz"] })).toEqual(['can\'t read the unit "zz"']);
    expect(validateSpec({ type: "unit", accept: [] })).toEqual(["unit needs at least one accepted unit"]);
  });

  it("validates a number's unit", () => {
    expect(validateSpec({ type: "number", value: 1, unit: { accept: ["J"] } })).toEqual([]);
    expect(validateSpec({ type: "number", value: 1, unit: { accept: ["J"] }, units: ["J"] })).toEqual(["unit and units can't both be set"]);
    expect(validateSpec({ type: "number", value: 1, unit: { accept: [] } })).toEqual(["unit needs at least one accepted unit"]);
    expect(validateSpec({ type: "number", value: 1, unit: { accept: ["qq"] } })).toEqual(['can\'t read the unit "qq"']);
    expect(validateSpec({ type: "number", value: 1, alternatives: [Infinity] })).toEqual(["alternative values must be finite"]);
    expect(checkAnswer({ type: "number", value: 2, unit: { accept: ["m"] } }, canonicalAnswer({ type: "number", value: 2, unit: { accept: ["m"] } }))).toEqual({ correct: true });
  });
});
