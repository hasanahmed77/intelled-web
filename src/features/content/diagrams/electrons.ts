import { SOLID, circle, finish, path, r1, row, stroke, text, type Drawing } from "./svg";

/**
 * Electron diagrams: whole atoms with their shells, ions in square brackets, and dot-and-cross
 * diagrams of covalent molecules (outer shells only). Dots and crosses are different shapes, so
 * nothing depends on colour. The descriptions say how many dots and crosses are where, as a
 * sighted student would see, never how many pairs, the charge or the name.
 */

export type Mark = "dot" | "cross";

const electron = (x: number, y: number, mark: Mark) =>
  mark === "dot" ? circle(x, y, 3.6, SOLID) : stroke(path("M", x - 3.5, y - 3.5, "L", x + 3.5, y + 3.5, "M", x - 3.5, y + 3.5, "L", x + 3.5, y - 3.5), ' stroke-width="1.8"');

const RAD = Math.PI / 180;
/** Screen position at an angle (degrees, anticlockwise from the right). */
const polar = (x: number, y: number, r: number, degrees: number): [number, number] => [x + r * Math.cos(degrees * RAD), y - r * Math.sin(degrees * RAD)];

/** Where `n` electrons go on a shell: one at each compass point, then paired up; two together on the first shell. */
function slots(n: number, r: number, first = false): number[] {
  const half = (6.5 / r) / RAD;
  if (first) return n === 1 ? [90] : [90 + half, 90 - half];
  if (n > 8) throw new Error("a shell in these diagrams holds at most 8 electrons");
  const compass = [90, 0, 270, 180];
  return Array.from({ length: n }, (_, i) => (n > 4 + (i % 4) ? compass[i % 4] + (i < 4 ? half : -half) : compass[i % 4]));
}

export type Atom = {
  /** Electrons in each shell, inside first. */
  shells: number[];
  /** Written in the middle: a symbol ("Mg", "X"), or left out for a filled nucleus. */
  centre?: string;
  mark?: Mark;
};

const FIRST = 24;
const STEP = 19;

export function atomDrawing(atom: Atom): Drawing {
  if (!atom.shells.length || atom.shells.length > 4) throw new Error("an atom needs 1 to 4 shells");
  const outer = FIRST + STEP * (atom.shells.length - 1);
  const c = outer + 5;
  const mark = atom.mark ?? "cross";
  const body = [atom.centre ? text(c, c, atom.centre, { size: 15, bold: true }) : circle(c, c, 7, SOLID)];
  atom.shells.forEach((n, i) => {
    const r = FIRST + STEP * i;
    body.push(circle(c, c, r, ' stroke-width="1"'));
    for (const a of slots(n, r, i === 0)) body.push(electron(...polar(c, c, r, a), mark));
  });
  return { width: 2 * c, height: 2 * c, body: body.join("") };
}

const NTH = ["first (inner)", "second", "third", "fourth"];
const many = (n: number, what: string) => `${n} ${what}${n === 1 ? "" : what.endsWith("s") ? "es" : "s"}`;

export function describeAtom(atom: Atom): string {
  return `${atom.centre ? `An atom labelled ${atom.centre}` : "An atom with its nucleus in the middle"}. Electrons are drawn as ${atom.mark === "dot" ? "dots" : "crosses"} on ${atom.shells.length === 1 ? "one shell" : `${atom.shells.length} shells`}: ${atom.shells.map((n, i) => `${n} on the ${NTH[i]} shell`).join(", ")}.`;
}

export type Ion = {
  symbol: string;
  /** Outer shell: the atom's own electrons, then those it gained. Both 0 draws an empty shell. */
  own: number;
  gained?: number;
  mark?: Mark;
  /** As printed outside the bracket, e.g. "2+"; left out when the student has to give it. */
  charge?: string;
};

/** One ion's outer shell in square brackets. */
export function ionDrawing(ion: Ion): Drawing {
  const r = 34;
  const c = r + 14;
  const mark = ion.mark ?? "dot";
  const other: Mark = mark === "dot" ? "cross" : "dot";
  const all = ion.own + (ion.gained ?? 0);
  const body = [text(c, c, ion.symbol, { size: 16, bold: true }), circle(c, c, r, ' stroke-width="1"')];
  slots(all, r).forEach((a, i) => body.push(electron(...polar(c, c, r, a), i < ion.own ? mark : other)));
  const [top, bottom, left, right] = [3, 2 * c - 3, 4, 2 * c - 4];
  body.push(stroke(path("M", left + 7, top, "L", left, top, "L", left, bottom, "L", left + 7, bottom, "M", right - 7, top, "L", right, top, "L", right, bottom, "L", right - 7, bottom)));
  if (ion.charge) body.push(text(right + 5, 9, ion.charge, { size: 16, anchor: "start" }));
  return { width: 2 * c + (ion.charge ? 24 : 0), height: 2 * c, body: body.join("") };
}

export function describeIon(ion: Ion): string {
  const mark = ion.mark ?? "dot";
  const names = mark === "dot" ? ["dot", "cross"] : ["cross", "dot"];
  const parts = [ion.own ? many(ion.own, names[0]) : "", ion.gained ? many(ion.gained, names[1]) : ""].filter(Boolean);
  return `${ion.symbol} in square brackets with ${parts.length ? parts.join(" and ") : "no electrons"} on its outer shell${ion.charge ? `, and the charge ${ion.charge} outside the bracket` : ""}`;
}

export type Molecule = {
  atoms: Array<{ symbol: string; mark: Mark; /** Directions (degrees) of electrons not in a bond, two at each. */ lone?: number[] }>;
  /** Each bond places atom `b` at `angle` from atom `a`; the first atom is the starting point. */
  bonds: Array<{ a: number; b: number; angle: number; pairs: 1 | 2 | 3 }>;
};

const radius = (symbol: string) => (symbol === "H" ? 32 : 41);
const OVERLAP = 27;

/** Problems that would draw the wrong chemistry or an unreadable figure. Empty if drawable. */
export function validateMolecule(m: Molecule): string[] {
  const problems: string[] = [];
  const placed = new Set([0]);
  for (const b of m.bonds) {
    if (!placed.has(b.a)) problems.push(`bond ${b.a}–${b.b} starts from an atom not placed yet`);
    if (placed.has(b.b) || !m.atoms[b.b]) problems.push(`bond ${b.a}–${b.b} doesn't place a new atom`);
    placed.add(b.b);
    if (m.atoms[b.a] && m.atoms[b.b] && m.atoms[b.a].mark === m.atoms[b.b].mark) problems.push(`bonded atoms ${b.a} and ${b.b} need different marks`);
  }
  if (placed.size !== m.atoms.length) problems.push("every atom needs a bond");
  m.atoms.forEach((atom, i) => {
    const bonded = m.bonds.reduce((s, b) => s + (b.a === i || b.b === i ? b.pairs * 2 : 0), 0);
    const total = bonded + 2 * (atom.lone?.length ?? 0);
    if (total !== (atom.symbol === "H" ? 2 : 8)) problems.push(`${atom.symbol} (atom ${i}) has ${total} outer electrons`);
  });
  return problems;
}

export function moleculeDrawing(m: Molecule): Drawing {
  const problems = validateMolecule(m);
  if (problems.length) throw new Error(`can't draw molecule: ${problems.join("; ")}`);
  const at: Array<[number, number]> = [[0, 0]];
  const out: string[] = [];
  const shapes: string[] = [];
  for (const b of m.bonds) {
    const [ra, rb] = [radius(m.atoms[b.a].symbol), radius(m.atoms[b.b].symbol)];
    const [ax, ay] = at[b.a];
    at[b.b] = polar(ax, ay, ra + rb - OVERLAP, b.angle);
    // each shared pair is a dot and a cross side by side along the bond; pairs stacked across it
    const middle = ra - OVERLAP / 2;
    for (let k = 0; k < b.pairs; k += 1) {
      const across = (k - (b.pairs - 1) / 2) * 13;
      for (const [along, mark] of [[-6, m.atoms[b.a].mark], [6, m.atoms[b.b].mark]] as const) {
        const [x, y] = polar(ax, ay, middle + along, b.angle);
        const [nx, ny] = polar(0, 0, across, b.angle + 90);
        out.push(electron(x + nx, y + ny, mark));
      }
    }
  }
  m.atoms.forEach((atom, i) => {
    const [x, y] = at[i];
    const r = radius(atom.symbol);
    // hydrogen's circle is small, so its symbol sits away from the shared electrons
    const bondTo = atom.symbol === "H" ? m.bonds.find((b) => b.a === i || b.b === i) : undefined;
    const away = bondTo ? polar(0, 0, bondTo.b === i ? 8 : -8, bondTo.angle) : [0, 0];
    shapes.push(circle(x, y, r, ' stroke-width="1.2"'), text(x + away[0], y + away[1], atom.symbol, { size: 16, bold: true }));
    for (const a of atom.lone ?? []) {
      const half = (6 / (r - 9)) / RAD;
      out.push(electron(...polar(x, y, r - 9, a + half), atom.mark), electron(...polar(x, y, r - 9, a - half), atom.mark));
    }
  });
  const reach = m.atoms.map((atom, i) => ({ x: at[i][0], y: at[i][1], r: radius(atom.symbol) + 2 }));
  const [x0, y0] = [Math.min(...reach.map((p) => p.x - p.r)), Math.min(...reach.map((p) => p.y - p.r))];
  const [x1, y1] = [Math.max(...reach.map((p) => p.x + p.r)), Math.max(...reach.map((p) => p.y + p.r))];
  return { width: x1 - x0, height: y1 - y0, body: `<g transform="translate(${r1(-x0)} ${r1(-y0)})">${shapes.join("")}${out.join("")}</g>` };
}

export function describeMolecule(m: Molecule): string {
  const overlaps = m.bonds.map((b) => `the overlap between ${m.atoms[b.a].symbol} and ${m.atoms[b.b].symbol} has ${many(b.pairs, "dot")} and ${many(b.pairs, "cross")}`);
  const own = m.atoms.filter((a) => a.lone?.length).map((a) => `${a.symbol} has ${many(2 * a.lone!.length, a.mark)} outside any overlap`);
  return `Overlapping circles show the outer shells of ${m.atoms.map((a) => a.symbol).join(", ")}: ${[...overlaps, ...own].join("; ")}.`;
}

export const renderAtoms = (atoms: Atom[]) => finish(row(atoms.map(atomDrawing), 24));
export const renderIons = (ions: Ion[]) => finish(row(ions.map(ionDrawing), 14));
export const renderMolecule = (m: Molecule) => finish(moleculeDrawing(m));
