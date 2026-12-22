// Contexts for the S1 Normal distribution questions: [who, what, unit, means, standard deviations].
export const NORMAL = [
  { intro: "The masses of packets of rice, in grams, are Normally distributed", one: "a packet", many: "packets", unit: "grams", mu: [400, 1000], sd: [4, 20], less: "less than", more: "more than" },
  { intro: "The heights of trees in a wood, in cm, are Normally distributed", one: "a tree", many: "trees", unit: "cm", mu: [500, 900], sd: [20, 60], less: "less than", more: "more than" },
  { intro: "The times that workers take to travel to an office, in minutes, are Normally distributed", one: "a journey", many: "journeys", unit: "minutes", mu: [30, 60], sd: [4, 9], less: "less than", more: "more than" },
  { intro: "The lengths of metal rods from a machine, in mm, are Normally distributed", one: "a rod", many: "rods", unit: "mm", mu: [150, 300], sd: [2, 8], less: "less than", more: "more than" },
  { intro: "The volumes of juice in bottles, in ml, are Normally distributed", one: "a bottle", many: "bottles", unit: "ml", mu: [250, 760], sd: [3, 12], less: "less than", more: "more than" }
] as const;
/** Φ(z) printed to 4 d.p., as in the table. */
export const four = (p: number) => p.toFixed(4);
/** P(Z > z) in words of the percentage points table. */
export const pct = (p: number) => `${Number((p * 100).toFixed(2))}%`;
