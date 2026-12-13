import { describe as group, expect, it } from "vitest";
import { apply, compose, describe, describeBoxes, enlargement, invert, pointSpec, scaleText, lineText, reflection, rotation, scalene, translation, words } from "./transformations";

group("transformations", () => {
  it("maps points", () => {
    expect(apply(rotation(90, [1, 2]), [3, 2])).toEqual([1, 4]);
    expect(apply(rotation(270, [0, 0]), [1, 0])).toEqual([0, -1]);
    expect(apply(reflection({ kind: "x", k: 2 }), [5, 1])).toEqual([-1, 1]);
    expect(apply(reflection({ kind: "y=x", c: 1 }), [3, 0])).toEqual([-1, 4]);
    expect(apply(reflection({ kind: "y=-x", c: 2 }), [0, 0])).toEqual([2, 2]);
    expect(apply(enlargement(3, [1, 1]), [2, 3])).toEqual([4, 7]);
    expect(apply(enlargement(0.5, [0, 0]), [4, 2])).toEqual([2, 1]);
  });

  it("describes single transformations", () => {
    expect(describe(rotation(90, [1, -2]))).toEqual({ kind: "rotation", angle: 90, centre: [1, -2] });
    expect(describe(reflection({ kind: "y", k: -3 }))).toEqual({ kind: "reflection", line: { kind: "y", k: -3 } });
    expect(describe(reflection({ kind: "y=-x", c: 4 }))).toEqual({ kind: "reflection", line: { kind: "y=-x", c: 4 } });
    expect(describe(enlargement(-2, [3, 0]))).toEqual({ kind: "enlargement", scale: -2, centre: [3, 0] });
    expect(describe(translation([0, 0]))).toBeNull();
  });

  it("combines and inverts", () => {
    // two reflections in parallel lines: a translation; in the axes: a half turn
    expect(describe(compose(reflection({ kind: "x", k: 3 }), reflection({ kind: "x", k: 1 })))).toEqual({ kind: "translation", vector: [4, 0] });
    expect(describe(compose(reflection({ kind: "y", k: 0 }), reflection({ kind: "x", k: 0 })))).toEqual({ kind: "rotation", angle: 180, centre: [0, 0] });
    expect(describe(compose(enlargement(2, [0, 0]), enlargement(3, [1, 0])))).toEqual({ kind: "enlargement", scale: 6, centre: [0.8, 0] });
    // a glide reflection is not a single standard transformation
    expect(describe(compose(translation([0, 2]), reflection({ kind: "x", k: 0 })))).toBeNull();
    expect(describe(invert(rotation(90, [2, 2])))).toEqual({ kind: "rotation", angle: 270, centre: [2, 2] });
    expect(describe(invert(enlargement(2, [1, 1])))).toEqual({ kind: "enlargement", scale: 0.5, centre: [1, 1] });
  });

  it("writes lines and words, and spots symmetric triangles", () => {
    expect(lineText({ kind: "y=x", c: -2 })).toBe("y = x - 2");
    expect(lineText({ kind: "y=-x", c: 0 })).toBe("y = -x");
    expect(lineText({ kind: "y", k: 1 })).toBe("y = 1");
    expect(words({ kind: "rotation", angle: 270, centre: [0, 1] })).toBe("a rotation of 90° clockwise about (0, 1)");
    expect(words({ kind: "translation", vector: [2, -1] })).toBe("a translation by the vector (2, -1)");
    expect(words({ kind: "enlargement", scale: 2, centre: [0, 0] })).toBe("an enlargement with scale factor 2, centre (0, 0)");
    expect(words({ kind: "reflection", line: { kind: "x", k: 1 } })).toBe("a reflection in the line x = 1");
    expect(scalene([[0, 0], [2, 0], [0, 1]])).toBe(true);
    expect(scalene([[0, 0], [2, 0], [1, 1]])).toBe(false);
    expect(scalene([[0, 0], [1, 1], [2, 2]])).toBe(false);
  });
});

group("describeBoxes", () => {
  it("gives a box per detail, one mark each", () => {
    expect(describeBoxes({ kind: "rotation", angle: 270, centre: [1, 2] }).boxes.map((b) => b.id)).toEqual(["type", "angle", "dir", "centre"]);
    expect(describeBoxes({ kind: "rotation", angle: 180, centre: [0, 0] }).total).toBe(3);
    expect(describeBoxes({ kind: "rotation", angle: 90, centre: [0, 0] }).markScheme).toContain("B1 for anticlockwise");
    expect(describeBoxes({ kind: "reflection", line: { kind: "y=x", c: 0 } }).markScheme[1]).toBe("B1 for \\(y = x\\)");
    expect(describeBoxes({ kind: "translation", vector: [3, -1] }).marks).toEqual({ type: 1, vector: 1 });
    expect(describeBoxes({ kind: "enlargement", scale: 0.5, centre: [0, 0] }).boxes[1].answer).toEqual({ type: "number", value: 0.5 });
    expect(pointSpec([1, 2]).items).toHaveLength(2);
  });
});

group("scaleText", () => {
  it("writes unit fractions as fractions", () => {
    expect(scaleText(3)).toEqual({ text: "3", tex: "3" });
    expect(scaleText(-0.5)).toEqual({ text: "-1/2", tex: "-\\frac{1}{2}" });
    expect(scaleText(1 / 3).text).toBe("1/3");
    expect(scaleText(0.4).text).toBe("0.4");
    expect(words({ kind: "enlargement", scale: 0.5, centre: [1, 1] })).toBe("an enlargement with scale factor 1/2, centre (1, 1)");
  });
});
