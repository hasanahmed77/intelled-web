import { DASH, arrow, finish, path, stroke, text, type Drawing } from "./svg";

/** Energy level diagrams and reaction profiles: levels (0–100) for reactants, products and the peak. */
export type EnergyDiagram = {
  reactants: number;
  products: number;
  /** Written on the levels. */
  names: { reactants: string; products: string };
  /** Top of the curve; without it only the two levels are drawn. */
  peak?: number;
  /** Draws the peak as a level with this name instead of a curve: bonds broken, then made. */
  middle?: string;
  /** A second, dashed curve with this lower top. */
  peak2?: number;
  /** Vertical arrows between two heights, each with a letter or label. */
  arrows?: Array<{ from: "reactants" | "products" | "peak" | "peak2"; to: "reactants" | "products" | "peak" | "peak2"; label: string }>;
  xTitle?: string;
};

export function validateEnergy(e: EnergyDiagram): string[] {
  const problems: string[] = [];
  const top = Math.max(e.reactants, e.products);
  if (Math.abs(e.reactants - e.products) < 12) problems.push("the two levels are too close to compare");
  if ([e.reactants, e.products, e.peak ?? 50].some((v) => v < 5 || v > 100)) problems.push("levels run from 5 to 100");
  if (e.peak !== undefined && e.peak < top + 12) problems.push("the peak must be clearly above both levels");
  if (e.middle && (e.peak === undefined || e.peak2 !== undefined)) problems.push("a middle level needs a peak and no second curve");
  if (e.peak2 !== undefined && (e.peak === undefined || e.peak2 > e.peak - 12 || e.peak2 < top + 6)) problems.push("the second peak must lie between the levels and the first peak");
  return problems;
}

export function energyDrawing(e: EnergyDiagram): Drawing {
  const problems = validateEnergy(e);
  if (problems.length) throw new Error(`can't draw energy diagram: ${problems.join("; ")}`);
  const H = 200;
  const Y = (v: number) => 10 + H - (v / 100) * (H - 8);
  const [L, a, b, R] = [26, 122, 226, 312]; // axis, end of the first level, start of the second, right end
  const [yr, yp] = [Y(e.reactants), Y(e.products)];
  const heights = { reactants: yr, products: yp, peak: Y(e.peak ?? 0), peak2: Y(e.peak2 ?? 0) };
  // an arrow coming down to the products needs the space above that level
  const fromTop = (e.arrows ?? []).some((r) => r.from === "peak" && r.to === "products");
  const body = [
    arrow(L, 10 + H, L, 4),
    arrow(L, 10 + H, R + 8, 10 + H),
    text(10, 10 + H / 2, "energy", { rotate: -90 }),
    text((L + R) / 2, 28 + H, e.xTitle ?? "progress of reaction"),
    stroke(path("M", L + 10, yr, "L", a, yr, "M", b, yp, "L", R, yp), ' stroke-width="2.2"'),
    text((L + 10 + a) / 2, yr + 14, e.names.reactants, { size: 13 }),
    text((b + R) / 2, yp + (yp < yr && !fromTop ? -12 : 14), e.names.products, { size: 13 })
  ];
  const mid = (a + b) / 2;
  const hump = (top: number) => path("M", a, yr, "C", a + 26, yr, mid - 26, top, mid, top, "C", mid + 26, top, b - 26, yp, b, yp);
  if (e.middle) body.push(stroke(path("M", mid - 42, heights.peak, "L", mid + 42, heights.peak), ' stroke-width="2.2"'), text(mid, heights.peak + 14, e.middle, { size: 13 }));
  else if (e.peak !== undefined) body.push(stroke(hump(heights.peak), ' stroke-width="2"'));
  if (e.peak2 !== undefined) body.push(stroke(hump(heights.peak2), ` stroke-width="2"${DASH}`));
  // arrows stay clear of the curves: a rise to a top is measured over the level it starts from, with
  // the top carried across by a thin dashed line; level to level is beside the products
  const levels: string[] = [];
  const used = { left: 0, right: 0 };
  (e.arrows ?? []).forEach((r) => {
    const ends = [r.from, r.to];
    const toTop = ends.some((v) => v.startsWith("peak"));
    const onLeft = toTop && !ends.includes("products");
    const x = onLeft ? L + 24 + 38 * used.left++ : b + 16 + 38 * used.right++;
    for (const v of ends) {
      if (v === "reactants" && !onLeft) levels.push(path("M", a, yr, "L", x + 6, yr));
      if (v.startsWith("peak")) levels.push(path("M", mid + (e.middle ? (onLeft ? -42 : 42) : 0), heights[v], "L", x + (onLeft ? -6 : 6), heights[v]));
    }
    body.push(arrow(x, heights[r.from], x, heights[r.to]), text(x + 7, (heights[r.from] + heights[r.to]) / 2, r.label, { bold: true, anchor: "start", size: 15 }));
  });
  if (levels.length) body.push(stroke(levels.join(""), ' stroke-width="1" stroke-dasharray="3 3"'));
  return { width: R + 14, height: H + 40, body: body.join("") };
}

export function describeEnergy(e: EnergyDiagram): string {
  const where = { reactants: `the ${e.names.reactants} level`, products: `the ${e.names.products} level`, peak: e.middle ? `the ${e.middle} level` : e.peak2 === undefined ? "the top of the curve" : "the top of the solid curve", peak2: "the top of the dashed curve" };
  const parts = [`Diagram of energy against ${e.xTitle ?? "progress of reaction"}. On the left a level labelled ${e.names.reactants} at height ${e.reactants}; on the right a level labelled ${e.names.products} at height ${e.products}, on a scale of 0 to 100.`];
  if (e.middle) parts.push(`Between them is a level labelled ${e.middle} at height ${e.peak}.`);
  else if (e.peak !== undefined) parts.push(`A solid curve joins them, rising to a top at height ${e.peak}.`);
  if (e.peak2 !== undefined) parts.push(`A dashed curve joins them, rising to a top at height ${e.peak2}.`);
  for (const r of e.arrows ?? []) parts.push(`Arrow ${r.label} runs from ${where[r.from]} to ${where[r.to]}.`);
  return parts.join(" ");
}

export const renderEnergy = (e: EnergyDiagram) => finish(energyDrawing(e));
