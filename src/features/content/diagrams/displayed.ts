import { finish, formulaText, line, path, r1, stroke, text, type Drawing } from "./svg";

/**
 * Displayed formulae (every atom and every bond drawn) and polymer repeat units, from a chain read
 * left to right. The description lists what each chain atom is joined to, never the compound's name.
 */

/** Joined above or below a chain atom. "=O" is a double bond; "CH3" and "OH" are drawn out in full. */
export type Branch = "H" | "F" | "Cl" | "Br" | "I" | "=O" | "CH3" | "OH" | "C6H5";
export type Unit = {
  /** The chain atom (default C). */
  a?: "C" | "O" | "N";
  up?: Branch;
  down?: Branch;
  /** Bonds to the next atom in the chain (default 1). */
  next?: 1 | 2;
};
export type Displayed = {
  chain: Unit[];
  /** What the two ends are joined to (default H); null leaves the end bare, as in the C of C=C chains. */
  left?: "H" | null;
  right?: "H" | null;
  /** Draws brackets with bonds through them and this label (usually "n"). */
  repeat?: string;
};

const PITCH = 38;
const GAP = 10; // from an atom's centre to the start of its bond
const VALENCY: Record<string, number> = { C: 4, O: 2, N: 3 };

const branchBonds = (b?: Branch) => (b === undefined ? 0 : b === "=O" ? 2 : 1);

/** Problems with the structure: every C must have four bonds, every O two. Empty if drawable. */
export function validateDisplayed(d: Displayed): string[] {
  const problems: string[] = [];
  d.chain.forEach((u, i) => {
    const a = u.a ?? "C";
    const before = i === 0 ? (d.repeat || d.left !== null ? 1 : 0) : d.chain[i - 1].next ?? 1;
    const after = i === d.chain.length - 1 ? (d.repeat || d.right !== null ? 1 : 0) : u.next ?? 1;
    const bonds = before + after + branchBonds(u.up) + branchBonds(u.down);
    if (bonds !== VALENCY[a]) problems.push(`${a} number ${i + 1} has ${bonds} bonds`);
  });
  return problems;
}

/** A bond from one atom's centre to another's, `order` lines, clear of the letters. */
function bond(x1: number, y1: number, x2: number, y2: number, order = 1): string {
  const l = Math.hypot(x2 - x1, y2 - y1);
  const [ux, uy] = [(x2 - x1) / l, (y2 - y1) / l];
  const offsets = order === 2 ? [-2.8, 2.8] : [0];
  return offsets
    .map((o) => line(x1 + ux * GAP - uy * o, y1 + uy * GAP + ux * o, x2 - ux * GAP - uy * o, y2 - uy * GAP + ux * o))
    .join("");
}

export function displayedDrawing(d: Displayed): Drawing {
  const problems = validateDisplayed(d);
  if (problems.length) throw new Error(`can't draw displayed formula: ${problems.join("; ")}`);
  const letters: string[] = [];
  const bonds: string[] = [];
  let [minX, maxX, minY, maxY] = [0, 0, 0, 0];
  const atom = (x: number, y: number, s: string) => {
    const group = /\d/.test(s);
    letters.push(group ? formulaText(x, y, s) : text(x, y, s, { size: 16 }));
    const half = group ? s.length * 9 : 6 + (s.length - 1) * 4.5;
    [minX, maxX, minY, maxY] = [Math.min(minX, x - half), Math.max(maxX, x + half), Math.min(minY, y - 9), Math.max(maxY, y + 9)];
  };
  const branch = (x: number, b: Branch | undefined, dir: 1 | -1) => {
    if (!b) return;
    if (b === "CH3") {
      // far enough out that its hydrogens clear the neighbours' own
      const y = dir * PITCH * 1.75;
      bonds.push(bond(x, 0, x, y), bond(x, y, x - PITCH * 0.9, y), bond(x, y, x + PITCH * 0.9, y), bond(x, y, x, y + dir * PITCH));
      atom(x, y, "C");
      atom(x - PITCH * 0.9, y, "H");
      atom(x + PITCH * 0.9, y, "H");
      atom(x, y + dir * PITCH, "H");
      return;
    }
    const y = dir * PITCH;
    bonds.push(bond(x, 0, x, y, branchBonds(b)));
    atom(x, y, b === "=O" || b === "OH" ? "O" : b);
    if (b === "OH") {
      bonds.push(bond(x, y, x, y + dir * PITCH));
      atom(x, y + dir * PITCH, "H");
    }
  };
  d.chain.forEach((u, i) => {
    const x = i * PITCH;
    atom(x, 0, u.a ?? "C");
    branch(x, u.up, -1);
    branch(x, u.down, 1);
    if (i < d.chain.length - 1) bonds.push(bond(x, 0, x + PITCH, 0, u.next ?? 1));
  });
  const end = (d.chain.length - 1) * PITCH;
  let extra = "";
  if (d.repeat) {
    const [top, bottom] = [minY - 4, maxY + 4];
    // a side group that sticks out past the chain keeps clear of the brackets at phone width too
    const [l, r] = [Math.min(-22, minX - 12), Math.max(end + 22, maxX + 12)];
    bonds.push(line(-GAP, 0, l - 12, 0), line(end + GAP, 0, r + 12, 0));
    extra =
      stroke(path("M", l + 7, top, "L", l, top, "L", l, bottom, "L", l + 7, bottom, "M", r - 7, top, "L", r, top, "L", r, bottom, "L", r - 7, bottom)) +
      text(r + 9, bottom - 2, d.repeat, { size: 16, italic: true });
    [minX, maxX, minY, maxY] = [l - 13, r + 18, top - 1, bottom + 6];
  } else {
    for (const [side, x, dx] of [["left", 0, -PITCH], ["right", end, PITCH]] as const) {
      if (d[side] === null) continue;
      bonds.push(bond(x, 0, x + dx, 0));
      atom(x + dx, 0, "H");
    }
  }
  return {
    width: maxX - minX,
    height: maxY - minY,
    body: `<g transform="translate(${r1(-minX)} ${r1(-minY)})">${stroke(bonds.join(""))}${extra}${letters.join("")}</g>`
  };
}

const BRANCH_WORDS: Record<Branch, string> = {
  H: "H", F: "F", Cl: "Cl", Br: "Br", I: "I", "=O": "O by a double bond", CH3: "a C that has three H atoms", OH: "an O that has an H atom", C6H5: "a C₆H₅ group"
};

export function describeDisplayed(d: Displayed): string {
  const name = (u: Unit) => u.a ?? "C";
  const atoms = d.chain.map((u, i) => {
    const joined = [
      ...(!d.repeat && i === 0 && d.left !== null ? ["H"] : []),
      ...[u.up, u.down].filter((b): b is Branch => Boolean(b)).map((b) => BRANCH_WORDS[b]),
      ...(!d.repeat && i === d.chain.length - 1 && d.right !== null ? ["H"] : [])
    ];
    return `${name(u)}${joined.length ? ` joined to ${joined.join(", ")}` : ""}`;
  });
  const links = d.chain.slice(0, -1).map((u) => (u.next === 2 ? "double bond" : "single bond"));
  const walk = atoms.map((a, i) => (i ? `then a ${links[i - 1]} to ${a}` : a)).join("; ");
  return `${d.repeat ? `Inside brackets, with a bond passing out through each side and ${d.repeat} at the bottom right` : "Structure"}, from left to right: ${walk}.`;
}

export const renderDisplayed = (d: Displayed) => finish(displayedDrawing(d));
