import { describe, expect, it } from "vitest";
import { rc1, rc2 } from "./rates";
import { Q } from "./rational";

const box = (c: ReturnType<typeof rc1.build>, part: number, id: string) => c.parts[part].boxes.find((b) => b.id === id)!.answer;

describe("connected rates", () => {
  it("sphere: dr/dt = A / (4r²)", () => {
    const c = rc1.build({ form: 0, k: 1, p: 1, q: 1, rate: 36, H: 3, lam: Q(1) }, "medium");
    expect(box(c, 0, "r")).toMatchObject({ value: 3 });
    expect(box(c, 0, "rate")).toMatchObject({ value: "1" });
  });
  it("cone with surface radius h/2: V = πh³/12, dA/dt = 2A/h π", () => {
    const c = rc1.build({ form: 0, k: 1, p: 1, q: 1, rate: 8, H: 4, lam: Q(1, 2) }, "hard");
    expect(box(c, 0, "v")).toMatchObject({ value: "(1/12)*pi*h^3" });
    expect(box(c, 0, "rate")).toMatchObject({ value: "2" });
    expect(box(c, 1, "srate")).toMatchObject({ value: "(4)*pi" });
  });
});

describe("percentage change", () => {
  it("y = ax^n changes by about n·p %", () => {
    const c = rc2.build({ a: 3, n: Q(3, 2), b: 1, k: 1, m: 1, p: 4 }, "easy");
    expect(box(c, 0, "pct")).toMatchObject({ value: "6" });
  });
  it("y = x^m e^{kx} changes by about p(kx + m) %", () => {
    const c = rc2.build({ a: 3, n: Q(2), b: 1, k: 2, m: 2, p: 3 }, "hard");
    expect(box(c, 0, "pct")).toMatchObject({ value: "3*(2*x + 2)" });
  });
});
