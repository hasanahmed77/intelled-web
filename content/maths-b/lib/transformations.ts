// Transformations of the plane as maps x ↦ Mx + t (patterns TR1–TR3): make them, combine them and
// describe the result as a single reflection, rotation, translation or enlargement.
export type Pt = [number, number];
/** x ↦ m·x + t with m a 2 × 2 matrix [[a, b], [c, d]]. */
export type Affine = { m: [[number, number], [number, number]]; t: Pt };

export type Mirror = { kind: "x"; k: number } | { kind: "y"; k: number } | { kind: "y=x"; c: number } | { kind: "y=-x"; c: number };

export type Description =
  | { kind: "reflection"; line: Mirror }
  | { kind: "rotation"; angle: 90 | 180 | 270; centre: Pt }
  | { kind: "translation"; vector: Pt }
  | { kind: "enlargement"; scale: number; centre: Pt };

const clean = (n: number) => (Math.abs(n) < 1e-9 ? 0 : Math.round(n * 1e9) / 1e9);

export const apply = (f: Affine, [x, y]: Pt): Pt => [clean(f.m[0][0] * x + f.m[0][1] * y + f.t[0]), clean(f.m[1][0] * x + f.m[1][1] * y + f.t[1])];

/** First `first`, then `second`. */
export function compose(second: Affine, first: Affine): Affine {
  const [a, b] = second.m;
  const [p, q] = first.m;
  return {
    m: [
      [clean(a[0] * p[0] + a[1] * q[0]), clean(a[0] * p[1] + a[1] * q[1])],
      [clean(b[0] * p[0] + b[1] * q[0]), clean(b[0] * p[1] + b[1] * q[1])]
    ],
    t: apply({ m: second.m, t: second.t }, first.t)
  };
}

/** The map that undoes f (f is never singular here). */
export function invert(f: Affine): Affine {
  const [[a, b], [c, d]] = f.m;
  const det = a * d - b * c;
  const m: Affine["m"] = [[clean(d / det), clean(-b / det)], [clean(-c / det), clean(a / det)]];
  const [tx, ty] = apply({ m, t: [0, 0] }, f.t);
  return { m, t: [clean(-tx), clean(-ty)] };
}

/** Rotation anticlockwise by angle (90, 180 or 270) about the centre. */
export function rotation(angle: 90 | 180 | 270, centre: Pt): Affine {
  const m: Affine["m"] = angle === 90 ? [[0, -1], [1, 0]] : angle === 180 ? [[-1, 0], [0, -1]] : [[0, 1], [-1, 0]];
  const moved = apply({ m, t: [0, 0] }, centre);
  return { m, t: [clean(centre[0] - moved[0]), clean(centre[1] - moved[1])] };
}

export function reflection(line: Mirror): Affine {
  switch (line.kind) {
    case "x":
      return { m: [[-1, 0], [0, 1]], t: [2 * line.k, 0] };
    case "y":
      return { m: [[1, 0], [0, -1]], t: [0, 2 * line.k] };
    case "y=x":
      // y = x + c
      return { m: [[0, 1], [1, 0]], t: [-line.c, line.c] };
    case "y=-x":
      // y = −x + c
      return { m: [[0, -1], [-1, 0]], t: [line.c, line.c] };
  }
}

export const translation = (v: Pt): Affine => ({ m: [[1, 0], [0, 1]], t: v });

export function enlargement(scale: number, centre: Pt): Affine {
  return { m: [[scale, 0], [0, scale]], t: [clean(centre[0] * (1 - scale)), clean(centre[1] * (1 - scale))] };
}

const same = (m: Affine["m"], n: Affine["m"]) => m[0][0] === n[0][0] && m[0][1] === n[0][1] && m[1][0] === n[1][0] && m[1][1] === n[1][1];

/** The single transformation f is, or null (a glide reflection, or nothing standard). */
export function describe(f: Affine): Description | null {
  const { m, t } = f;
  const [tx, ty] = t;
  if (same(m, [[1, 0], [0, 1]])) return tx === 0 && ty === 0 ? null : { kind: "translation", vector: [tx, ty] };
  for (const angle of [90, 180, 270] as const) {
    if (same(m, rotation(angle, [0, 0]).m)) {
      // centre c with (I − m)c = t
      const [[a, b], [c, d]] = [[1 - m[0][0], -m[0][1]], [-m[1][0], 1 - m[1][1]]];
      const det = a * d - b * c;
      return { kind: "rotation", angle, centre: [clean((d * tx - b * ty) / det), clean((a * ty - c * tx) / det)] };
    }
  }
  if (same(m, [[-1, 0], [0, 1]])) return ty === 0 ? { kind: "reflection", line: { kind: "x", k: clean(tx / 2) } } : null;
  if (same(m, [[1, 0], [0, -1]])) return tx === 0 ? { kind: "reflection", line: { kind: "y", k: clean(ty / 2) } } : null;
  if (same(m, [[0, 1], [1, 0]])) return tx + ty === 0 ? { kind: "reflection", line: { kind: "y=x", c: clean(ty) } } : null;
  if (same(m, [[0, -1], [-1, 0]])) return tx === ty ? { kind: "reflection", line: { kind: "y=-x", c: clean(tx) } } : null;
  if (m[0][1] === 0 && m[1][0] === 0 && m[0][0] === m[1][1] && m[0][0] !== 0) {
    const k = m[0][0];
    return { kind: "enlargement", scale: k, centre: [clean(tx / (1 - k)), clean(ty / (1 - k))] };
  }
  return null;
}

/** The mirror line as an equation for the marking engine and as LaTeX: "y = x + 2", "x = -3". */
export function lineText(line: Mirror): string {
  const c = (v: number) => (v === 0 ? "" : v > 0 ? ` + ${v}` : ` - ${-v}`);
  switch (line.kind) {
    case "x":
      return `x = ${line.k}`;
    case "y":
      return `y = ${line.k}`;
    case "y=x":
      return `y = x${c(line.c)}`;
    case "y=-x":
      return `y = -x${c(line.c)}`;
  }
}

/** A scale factor as text and LaTeX: 2, -2, 1/2 (\\frac{1}{2}), -1/3. */
export function scaleText(k: number): { text: string; tex: string } {
  if (Number.isInteger(k)) return { text: `${k}`, tex: `${k}` };
  const n = Math.round(1 / Math.abs(k));
  if (Math.abs(Math.abs(k) - 1 / n) < 1e-9) return { text: `${k < 0 ? "-" : ""}1/${n}`, tex: `${k < 0 ? "-" : ""}\\frac{1}{${n}}` };
  return { text: `${k}`, tex: `${k}` };
}

const ROT_WORDS: Record<90 | 180 | 270, string> = { 90: "90° anticlockwise", 180: "180°", 270: "90° clockwise" };

/** Words for a description, e.g. "a rotation of 90° clockwise about (2, -1)". */
export function words(d: Description): string {
  switch (d.kind) {
    case "reflection":
      return `a reflection in the line ${lineText(d.line)}`;
    case "rotation":
      return `a rotation of ${ROT_WORDS[d.angle]} about (${d.centre[0]}, ${d.centre[1]})`;
    case "translation":
      return `a translation by the vector (${d.vector[0]}, ${d.vector[1]})`;
    case "enlargement":
      return `an enlargement with scale factor ${scaleText(d.scale).text}, centre (${d.centre[0]}, ${d.centre[1]})`;
  }
}

/** True when the three points form a triangle with three different side lengths (no symmetry). */
export function scalene([a, b, c]: Pt[]): boolean {
  const d = (p: Pt, q: Pt) => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2;
  const [x, y, z] = [d(a, b), d(b, c), d(c, a)];
  const area = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]);
  return area !== 0 && x !== y && y !== z && z !== x;
}

const TYPE_ACCEPT: Record<Description["kind"], string[]> = {
  reflection: ["reflection", "a reflection", "reflect", "reflected"],
  rotation: ["rotation", "a rotation", "rotate", "rotated"],
  translation: ["translation", "a translation", "translate", "translated"],
  enlargement: ["enlargement", "an enlargement", "enlarge", "enlarged"]
};

const num = (v: number) => `${v}`;
const point = (p: Pt) => `(${num(p[0])}, ${num(p[1])})`;
const tuple = (p: Pt) => ({ type: "tuple" as const, items: [{ type: "number" as const, value: p[0] }, { type: "number" as const, value: p[1] }] });

/** Answer boxes, marks (B1 each) and mark-scheme lines for "describe fully": the type, then each detail. */
export function describeBoxes(d: Description) {
  const type = { id: "type", label: "Type of transformation:", answer: { type: "text" as const, accept: TYPE_ACCEPT[d.kind] } };
  const lines = [`B1 for ${d.kind}`];
  let details: Array<{ id: string; label: string; answer: ReturnType<typeof tuple> | { type: "text"; accept: string[] } | { type: "number"; value: number } | { type: "equation"; value: string; variables: string[] } | { type: "matrix"; rows: Array<Array<{ type: "number"; value: number }>> } }>;
  switch (d.kind) {
    case "reflection":
      details = [{ id: "line", label: "Equation of the mirror line:", answer: { type: "equation", value: lineText(d.line), variables: ["x", "y"] } }];
      lines.push(`B1 for \\(${lineText(d.line)}\\)`);
      break;
    case "rotation":
      details = [
        { id: "angle", label: "Angle, in degrees:", answer: { type: "number", value: d.angle === 180 ? 180 : 90 } },
        ...(d.angle === 180
          ? []
          : [{ id: "dir", label: "Direction (clockwise or anticlockwise):", answer: { type: "text" as const, accept: d.angle === 90 ? ["anticlockwise", "anti-clockwise", "counterclockwise", "counter-clockwise"] : ["clockwise"] } }]),
        { id: "centre", label: "Centre (coordinates):", answer: tuple(d.centre) }
      ];
      lines.push(`B1 for \\(${d.angle === 180 ? 180 : 90}^{\\circ}\\)`, ...(d.angle === 180 ? [] : [`B1 for ${d.angle === 90 ? "anticlockwise" : "clockwise"}`]), `B1 for centre \\(${point(d.centre)}\\)`);
      break;
    case "translation":
      details = [{ id: "vector", label: "Column vector:", answer: { type: "matrix", rows: [[{ type: "number", value: d.vector[0] }], [{ type: "number", value: d.vector[1] }]] } }];
      lines.push(`B1 for \\(\\begin{pmatrix} ${d.vector[0]} \\\\ ${d.vector[1]} \\end{pmatrix}\\)`);
      break;
    case "enlargement":
      details = [
        { id: "sf", label: "Scale factor:", answer: { type: "number", value: d.scale } },
        { id: "centre", label: "Centre (coordinates):", answer: tuple(d.centre) }
      ];
      lines.push(`B1 for scale factor \\(${scaleText(d.scale).tex}\\)`, `B1 for centre \\(${point(d.centre)}\\)`);
      break;
  }
  const boxes = [type, ...details];
  return { boxes, marks: Object.fromEntries(boxes.map((b) => [b.id, 1])) as Record<string, number>, total: boxes.length, markScheme: lines };
}

/** A point as an answer: a pair of numbers. */
export const pointSpec = tuple;
