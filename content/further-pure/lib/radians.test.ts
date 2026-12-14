import { describe, expect, it } from "vitest";
import { fmt3, rd1, rd2, rd3 } from "./radians";
import { Q } from "./rational";

type C = ReturnType<typeof rd1.build>;
const box = (c: C, part: number, id: string) => c.parts[part].boxes.find((b) => b.id === id)!.answer;

describe("radians", () => {
  it("formats 3 s.f.", () => {
    expect(fmt3(85.05)).toBe("85.1");
    expect(fmt3(137.16)).toBe("137");
  });
  it("sector from perimeter and area: the root with θ < 1", () => {
    const c = rd1.build({ form: 0, r: 17, t: 0, P: 0, r2: 4 }, "hard");
    expect(box(c, 0, "quad")).toMatchObject({ value: "r^2 - 21*r + 68 = 0" });
    expect(box(c, 1, "theta")).toMatchObject({ value: "8/17" });
  });
  it("area greater than perimeter gives r > 2(2 + θ)/θ", () => {
    const c = rd2.build({ th: Q(6, 5), a: 5, b: 20 }, "hard");
    expect(box(c, 0, "range")).toMatchObject({ value: "16/3 < r < 20" });
  });
  it("exact segment area and perimeter for a right angle at the centre", () => {
    const c = rd3.build({ r: 10, t: 0, d: 0, chord: 1 }, "hard");
    expect(box(c, 1, "area")).toMatchObject({ value: "25*pi - 50" });
    expect(box(c, 2, "perim")).toMatchObject({ value: "5*pi + 10*sqrt(2)" });
  });
  it("overlap of two circles of radius 10, centres 14 apart", () => {
    const c = rd3.build({ r: 10, t: 0, d: 14, chord: 0 }, "medium");
    expect((box(c, 1, "area") as { value: number }).value).toBeCloseTo(59.1, 1);
  });
});
