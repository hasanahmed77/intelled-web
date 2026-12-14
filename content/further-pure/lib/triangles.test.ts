import { describe, expect, it } from "vitest";
import { f1, td1, td2, td3 } from "./triangles";

type C = ReturnType<typeof td1.build>;
const val = (c: C, part: number, id: string) => (c.parts[part].boxes.find((b) => b.id === id)!.answer as { value: number | string }).value;

describe("triangles and 3D", () => {
  it("rounds to 1 dp", () => {
    expect(f1(44.36645)).toBe("44.4");
  });
  it("ambiguous case: both angles", () => {
    const c = td1.build({ form: 0, a: 9, b: 10, C: 0, A: 39, B: 0 }, "medium");
    expect(val(c, 0, "acute") as number).toBeCloseTo(44.37, 2);
    expect(val(c, 0, "obtuse") as number).toBeCloseTo(135.63, 2);
  });
  it("cosine rule as a quadratic with 120°", () => {
    const c = td1.build({ form: 1, a: 15, b: 9, C: 0, A: 0, B: 0 }, "hard");
    expect(val(c, 0, "quad")).toBe("x^2 + 9*x - 144 = 0");
    expect(val(c, 1, "x")).toBe("(-9 + sqrt(657))/2");
  });
  it("two possible areas", () => {
    const c = td2.build({ a: 10, b: 0, c: 12, C: 0, A: 43 }, "hard");
    expect(val(c, 0, "big") as number).toBeCloseTo(59.43, 1);
    expect(val(c, 0, "small") as number).toBeCloseTo(12.40, 1);
  });
  it("angle between two faces of a square pyramid", () => {
    const c = td3.build({ l: 9, w: 0, h: 11 }, "hard");
    expect(val(c, 0, "ax") as number).toBeCloseTo(8.417, 2);
    expect(val(c, 1, "angle") as number).toBeCloseTo(98.24, 1);
  });
});
