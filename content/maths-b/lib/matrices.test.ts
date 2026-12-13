import { describe, expect, it } from "vitest";
import { add, det, inverse, matLatex, matSpec, mul } from "./matrices";

describe("matrices", () => {
  it("multiplies, adds and finds determinants", () => {
    expect(mul([[1, 2], [3, 4]], [[5], [6]])).toEqual([[17], [39]]);
    expect(mul([[1, 2]], [[1, 0], [0, 1]])).toEqual([[1, 2]]);
    expect(() => mul([[1, 2]], [[1, 2]])).toThrow();
    expect(add([[1, 2], [3, 4]], [[1, 1], [1, 1]], 2, -3)).toEqual([[-1, 1], [3, 5]]);
    expect(det([[2, 3], [1, 4]])).toBe(5);
  });

  it("inverts 2 × 2 matrices exactly", () => {
    expect(inverse([[2, 3], [1, 4]])).toEqual([[[4, 5], [-3, 5]], [[-1, 5], [2, 5]]]);
    expect(inverse([[3, 1], [5, 2]])).toEqual([[[2, 1], [-1, 1]], [[-5, 1], [3, 1]]]);
    expect(() => inverse([[1, 2], [2, 4]])).toThrow();
  });

  it("writes LaTeX and answer specs", () => {
    expect(matLatex([[1, [1, 2]], ["x", -3]])).toBe("\\begin{pmatrix} 1 & \\frac{1}{2} \\\\ x & -3 \\end{pmatrix}");
    const spec = matSpec([[1, [2, 4]], [{ type: "expression", value: "3*m", variables: ["m"] }, -1]]);
    expect(spec.rows[0][0]).toEqual({ type: "number", value: 1 });
    expect(spec.rows[1][0]).toEqual({ type: "expression", value: "3*m", variables: ["m"] });
    expect(spec.rows[0][1].type).not.toBe("expression");
  });
});

describe("standard transformations", () => {
  it("have matrices that send (1, 0) and (0, 1) to the right places", async () => {
    const { REFLECTIONS, ROTATIONS, enlargement } = await import("./matrices");
    // reflection in y = x swaps the coordinates
    expect(mul(REFLECTIONS[2].matrix, [[3], [5]])).toEqual([[5], [3]]);
    // 90° anticlockwise sends (1, 0) to (0, 1)
    expect(mul(ROTATIONS[0].matrix, [[1], [0]])).toEqual([[0], [1]]);
    // the clockwise turn undoes the anticlockwise one
    expect(mul(ROTATIONS[2].matrix, ROTATIONS[0].matrix)).toEqual([[1, 0], [0, 1]]);
    expect(enlargement(-2).words).toContain("\\(-2\\)");
    expect(enlargement(3).matrix).toEqual([[3, 0], [0, 3]]);
  });
});
