import { SOLID, circle, finish, line, panels, pointer, r1, rect, stroke, text, type Drawing } from "./svg";

/**
 * Particle and structure diagrams: states of matter, boxes of atoms and molecules, metals and
 * alloys, ionic lattices and giant covalent structures. Kinds of atom differ by shade and mark
 * (open, filled, dotted), never by colour. Positions are fixed or from a small hash, so the same
 * diagram is always the same markup.
 */

export type State = "solid" | "liquid" | "gas";
const BOX = 104;

/** Irregular but touching positions for a liquid, in particle radii. */
const LIQUID: Array<[number, number]> = [[1.05, 9.3], [3.15, 9.35], [5.2, 9.1], [7.35, 9.35], [9.35, 9.2], [1.75, 7.35], [4.0, 7.35], [6.35, 7.35], [8.75, 7.25], [1.05, 5.4], [3.1, 5.45], [5.2, 5.6], [7.3, 5.55], [9.3, 5.2]];
const GAS: Array<[number, number]> = [[1.6, 1.8], [7.7, 1.4], [4.6, 4.6], [8.5, 6.2], [1.9, 7.9], [6.1, 9.0]];

export function stateDrawing(state: State): Drawing {
  const r = BOX / 10.4;
  const at: Array<[number, number]> =
    state === "solid" ? Array.from({ length: 15 }, (_, i) => [1.05 + 2.05 * (i % 5), 9.35 - 2.05 * Math.floor(i / 5)]) : state === "liquid" ? LIQUID : GAS;
  return { width: BOX, height: BOX, body: rect(0, 0, BOX, BOX) + at.map(([x, y]) => circle(x * r, y * r, r - 0.6, ' stroke-width="1.2"')).join("") };
}

const STATE_WORDS: Record<State, string> = {
  solid: "circles in neat rows, each touching its neighbours, in the lower part of the box",
  liquid: "circles in no pattern, most of them touching, in the lower part of the box",
  gas: "a few circles far apart, spread through the whole box"
};
export const describeState = (state: State) => STATE_WORDS[state];

/** An atom's look: open circle, filled circle, or a circle with a dot. */
export type Look = "open" | "filled" | "dotted";
/** One particle: its atoms in a row (or bent for three, with the first in the middle). */
export type Particle = Look[];
const LOOK_WORDS: Record<Look, string> = { open: "white", filled: "black", dotted: "dotted" };

function atomMark(x: number, y: number, r: number, look: Look): string {
  return look === "filled" ? circle(x, y, r, SOLID) : circle(x, y, r, ' stroke-width="1.4"') + (look === "dotted" ? circle(x, y, 2, SOLID) : "");
}

/** Particles spread through a box, one to a cell of a 3 × 3 grid, turned at different angles. */
export function mixtureDrawing(particles: Particle[]): Drawing {
  if (particles.length > 9) throw new Error("a particle box holds at most 9 particles");
  const cell = 47;
  const cells = [0, 4, 8, 2, 6, 5, 1, 3, 7].slice(0, particles.length);
  const r = 7;
  const body = particles.map((p, i) => {
    const [cx, cy] = [(cells[i] % 3) * cell + cell / 2 + ((i * 7) % 5) - 2, Math.floor(cells[i] / 3) * cell + cell / 2 + ((i * 5) % 5) - 2];
    const angle = ((i * 47) % 180) * (Math.PI / 180);
    const spots: Array<[number, number]> =
      p.length === 1 ? [[0, 0]] : p.length === 2 ? [[-r, 0], [r, 0]] : p.length === 3 ? [[0, -3], [-1.75 * r, 5], [1.75 * r, 5]] : [];
    if (!spots.length) throw new Error("a particle has 1 to 3 atoms here");
    const turn = p.length === 1 ? 0 : angle;
    return spots
      .map(([x, y], k) => atomMark(cx + x * Math.cos(turn) - y * Math.sin(turn), cy + x * Math.sin(turn) + y * Math.cos(turn), r, p[k]))
      .join("");
  });
  return { width: 3 * cell, height: 3 * cell, body: rect(0, 0, 3 * cell, 3 * cell) + body.join("") };
}

export function describeMixture(particles: Particle[]): string {
  const kinds = new Map<string, number>();
  for (const p of particles) {
    const words = p.length === 1 ? `single ${LOOK_WORDS[p[0]]} circle` : `group of ${p.length} joined circles (${p.map((l) => LOOK_WORDS[l]).join(", ")})`;
    kinds.set(words, (kinds.get(words) ?? 0) + 1);
  }
  return [...kinds].map(([w, n]) => `${n} ${n === 1 ? w : w.replace("circle", "circles").replace(/^group/, "groups").replace("circless", "circles")}`).join(" and ");
}

/** Moves circles apart until none overlap; the same start always gives the same result. */
function settle(points: Array<{ x: number; y: number; r: number }>) {
  for (let step = 0; step < 300; step += 1) {
    points.forEach((p, i) =>
      points.slice(i + 1).forEach((q) => {
        const d = Math.hypot(q.x - p.x, q.y - p.y) || 1;
        const push = (p.r + q.r + 1 - d) / 2;
        if (push <= 0.01) return;
        const [ux, uy] = [((q.x - p.x) / d) * push, ((q.y - p.y) / d) * push];
        p.x -= ux; p.y -= uy; q.x += ux; q.y += uy;
      })
    );
  }
}

/** Rows of circles for a metal; `larger` puts bigger filled atoms at some places, pushing the rows out of line. */
export function metalDrawing({ larger = false }: { larger?: boolean } = {}): Drawing {
  const r = 11;
  const big = new Set(larger ? ["1/1", "3/2", "0/3"] : []);
  const atoms = Array.from({ length: 20 }, (_, i) => {
    const [c, row] = [i % 5, Math.floor(i / 5)];
    return { x: c * (2 * r + 1) + (row % 2 ? r : 0), y: row * (1.76 * r + 1), r: big.has(`${c}/${row}`) ? r + 5 : r };
  });
  if (larger) settle(atoms);
  const [x0, y0] = [Math.min(...atoms.map((p) => p.x - p.r)) - 1, Math.min(...atoms.map((p) => p.y - p.r)) - 1];
  return {
    width: Math.max(...atoms.map((p) => p.x + p.r)) - x0 + 1,
    height: Math.max(...atoms.map((p) => p.y + p.r)) - y0 + 1,
    body: atoms.map((p) => circle(p.x - x0, p.y - y0, p.r, p.r > r ? SOLID : ' stroke-width="1.3"')).join("")
  };
}

/** Positive ions in rows with small filled electrons between them, as many as the charges need; letters point to one of each. */
export function metallicLattice(labels: { ion?: string; electron?: string }, charge: "+" | "2+"): Drawing {
  const [gap, r, edge] = [48, 15, 32];
  const body: string[] = [];
  const at = (k: number) => edge + k * gap;
  for (let row = 0; row < 3; row += 1) for (let c = 0; c < 4; c += 1) body.push(circle(at(c), at(row), r, ' stroke-width="1.4"'), text(at(c), at(row), charge));
  // gaps between four ions, and at the edges; one electron in some, two in others
  const gaps: Array<[number, number]> = [];
  for (let row = -1; row < 3; row += 1) for (let c = -1; c < 4; c += 1) gaps.push([c, row]);
  const free = gaps.flatMap(([c, row], i) => {
    const turn = (c + 1 + 2 * (row + 1)) % 5;
    const [x, y] = [at(c + 0.5) + ((i * 7) % 9) - 4, at(row + 0.5) + ((i * 5) % 9) - 4];
    if (charge === "+") return turn < 3 ? [[x, y]] : [];
    return turn === 4 ? [[x, y], [x, y + 9]] : [[x, y]];
  });
  for (const [x, y] of free) body.push(circle(x, y, 2.8, SOLID));
  const right = at(3) + 52;
  if (labels.ion) body.push(pointer(labels.ion, [right, at(0)], [at(3) + r, at(0)], { size: 15, bold: true, anchor: "start" }));
  if (labels.electron) {
    const [ex, ey] = free.reduce((best, p) => (p[0] > best[0] && p[1] > at(0.7) && p[1] < at(2.7) ? p : best), [0, 0]);
    body.push(text(right, ey, labels.electron, { size: 15, bold: true, anchor: "start" }), stroke(line(right - 4, ey, ex + 3, ey), ' stroke-width=".8"'));
  }
  return { width: right + 14, height: at(2) + 32, body: body.join("") };
}

/** Ions in alternate places; sizes, signs and shade differ. */
export function ionicLattice(positive: string, negative: string): Drawing {
  const gap = 38;
  const body: string[] = [];
  for (let row = 0; row < 4; row += 1) for (let c = 0; c < 5; c += 1) {
    const pos = (row + c) % 2 === 0;
    const [x, y] = [21 + c * gap, 21 + row * gap];
    body.push(circle(x, y, pos ? 14 : 20, pos ? ' stroke-width="1.4"' : ' fill="currentColor" fill-opacity=".18"'), text(x, y, pos ? positive : negative, { size: 13 }));
  }
  return { width: 5 * gap + 4, height: 4 * gap + 4, body: body.join("") };
}

type P3 = [number, number, number];
/** Turns points about the vertical then tips them towards the viewer, giving flat positions and depth. */
function view(points: P3[], turn: number, tip: number, scale: number): Array<[number, number, number]> {
  const [ct, st, cp, sp] = [Math.cos(turn), Math.sin(turn), Math.cos(tip), Math.sin(tip)];
  return points.map(([x, y, z]) => {
    const [u, v] = [x * ct - y * st, x * st + y * ct];
    return [u * scale, -(z * cp - v * sp) * scale, v * cp + z * sp];
  });
}
function ballAndStick(flat: Array<[number, number, number]>, bonds: Array<[number, number]>, ball: (i: number) => string, dashed: Array<[number, number]> = []): Drawing {
  const xs = flat.map((p) => p[0]);
  const ys = flat.map((p) => p[1]);
  const [x0, y0] = [Math.min(...xs) - 8, Math.min(...ys) - 8];
  const seg = (list: Array<[number, number]>) => list.map(([a, b]) => line(flat[a][0], flat[a][1], flat[b][0], flat[b][1])).join("");
  return {
    width: Math.max(...xs) - x0 + 8,
    height: Math.max(...ys) - y0 + 8,
    body: `<g transform="translate(${r1(-x0)} ${r1(-y0)})">${stroke(seg(bonds), ' stroke-width="1.3"')}${dashed.length ? stroke(seg(dashed), ' stroke-width="1" stroke-dasharray="3 3"') : ""}${flat.map(([x, y], i) => `<circle cx="${r1(x)}" cy="${r1(y)}" ${ball(i)}/>`).join("")}</g>`
  };
}

const dist = (a: P3, b: P3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const within = (points: P3[], d: number): Array<[number, number]> => points.flatMap((p, i) => points.slice(i + 1).flatMap((q, j) => (Math.abs(dist(p, q) - d) < 0.05 ? [[i, i + 1 + j] as [number, number]] : [])));
const FILLED = 'r="5" fill="currentColor"';

/** A cage of the diamond lattice with the next atoms out: every inner atom shows its four bonds. */
function diamondPoints(): P3[] {
  const base: P3[] = [[0, 0, 0], [0.5, 0.5, 0], [0.5, 0, 0.5], [0, 0.5, 0.5]];
  const all: P3[] = [];
  for (let x = -1; x <= 1; x += 1) for (let y = -1; y <= 1; y += 1) for (let z = -1; z <= 1; z += 1) for (const [a, b, c] of base) all.push([a + x, b + y, c + z], [a + x + 0.25, b + y + 0.25, c + z + 0.25]);
  const centre: P3 = [0.25, 0.25, 0.25];
  const near = all.filter((p) => dist(p, centre) < 0.72);
  // stand it on a face: turn the (1,1,1) direction upright
  return near.map(([x, y, z]) => {
    const [a, b, c] = [x - centre[0], y - centre[1], z - centre[2]];
    return [(a - b) / Math.SQRT2, (a + b - 2 * c) / Math.sqrt(6), (a + b + c) / Math.sqrt(3)] as P3;
  });
}

export type Giant = "diamond" | "graphite" | "silicon dioxide" | "C60";

export function giantDrawing(kind: Giant): Drawing {
  if (kind === "diamond" || kind === "silicon dioxide") {
    const pts = diamondPoints();
    const bonds = within(pts, Math.sqrt(3) / 4);
    if (kind === "diamond") return ballAndStick(view(pts, 0.69, 0.5, 100), bonds, () => FILLED);
    const mids = bonds.map(([a, b]) => pts[a].map((v, k) => (v + pts[b][k]) / 2) as P3);
    // a small open circle (oxygen) half way along every bond, masked so the bond doesn't cross it
    const flat = view([...pts, ...mids], 0.69, 0.5, 124);
    const n = pts.length;
    const halves = bonds.flatMap(([a, b], i) => [[a, n + i], [b, n + i]] as Array<[number, number]>);
    const short = halves.map(([a, m]) => {
      const [p, q] = [flat[a], flat[m]];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      return line(p[0], p[1], q[0] - ((q[0] - p[0]) / l) * 4.5, q[1] - ((q[1] - p[1]) / l) * 4.5);
    });
    const d = ballAndStick(flat, [], (i) => (i < n ? 'r="6" fill="currentColor"' : 'r="4.5"'));
    return { ...d, body: d.body.replace(/<path d=""[^>]*\/>/, stroke(short.join(""), ' stroke-width="1.3"')) };
  }
  if (kind === "graphite") {
    const flat: Array<[number, number, number]> = [];
    const bonds: Array<[number, number]> = [];
    const dashed: Array<[number, number]> = [];
    const layer: P3[] = [];
    // two rows of three hexagons
    for (let cx = 0; cx < 3; cx += 1) for (let cy = 0; cy < 2; cy += 1) for (let k = 0; k < 6; k += 1) {
      const a = (Math.PI / 180) * (60 * k + 30);
      const p: P3 = [(cx + (cy % 2) / 2) * Math.sqrt(3) + Math.cos(a), cy * 1.5 + Math.sin(a), 0];
      if (!layer.some((q) => dist(p, q) < 0.1)) layer.push(p);
    }
    const flatLayer = view(layer, 0.12, 0.38, 25);
    const n = layer.length;
    for (let l = 0; l < 3; l += 1) {
      flat.push(...flatLayer.map(([x, y, z]) => [x, y + l * 52, z] as [number, number, number]));
      bonds.push(...within(layer, 1).map(([a, b]) => [a + l * n, b + l * n] as [number, number]));
      if (l) for (const i of [2, 7, 12]) dashed.push([i + (l - 1) * n, i + l * n]);
    }
    return ballAndStick(flat, bonds, () => 'r="3.6" fill="currentColor"', dashed);
  }
  // C60: a truncated icosahedron; only the near half is drawn, like a football
  const g = (1 + Math.sqrt(5)) / 2;
  const seeds: P3[] = [[0, 1, 3 * g], [1, 2 + g, 2 * g], [g, 2, 2 * g + 1]];
  const pts: P3[] = [];
  for (const s of seeds) for (const sx of [1, -1]) for (const sy of [1, -1]) for (const sz of [1, -1]) for (const shift of [0, 1, 2]) {
    const v = [s[0] * sx, s[1] * sy, s[2] * sz];
    const p: P3 = [v[shift % 3], v[(shift + 1) % 3], v[(shift + 2) % 3]];
    if (!pts.some((q) => dist(p, q) < 0.01)) pts.push(p);
  }
  const flat = view(pts, 0.2, 0.25, 13);
  const near = flat.map((p, i) => ({ p, i })).filter(({ p }) => p[2] < 0.6);
  const index = new Map(near.map(({ i }, k) => [i, k]));
  const bonds = within(pts, 2).filter(([a, b]) => index.has(a) && index.has(b)).map(([a, b]) => [index.get(a)!, index.get(b)!] as [number, number]);
  return ballAndStick(near.map(({ p }) => p), bonds, () => 'r="3" fill="currentColor"');
}

/** What each structure looks like, without its name or what follows from it. */
export const GIANT_WORDS: Record<Giant, string> = {
  diamond: "black balls joined by lines in three dimensions; every inner ball is joined to four others, and there are no layers",
  graphite: "three flat sheets of black balls joined in hexagons, one above another, each inner ball joined to three others in its sheet; dashed lines run between the sheets",
  "silicon dioxide": "black balls and smaller white balls in three dimensions; every inner black ball is joined to four white balls, and each white ball sits between two black ones",
  C60: "black balls joined in hexagons and pentagons that close up into a hollow ball"
};

export const renderParticlePanels = (items: Array<{ label: string; drawing: Drawing }>, columns = 2, under = false) => finish(panels(items, { columns, under }));
