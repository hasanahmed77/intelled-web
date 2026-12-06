import { checkSet } from "@/features/marking/answers/collections";
import {
  CORRECT,
  wrong,
  type CheckResult,
  type ItemSpec,
  type RegionResults,
  type VennLayout,
  type VennSpec
} from "@/features/marking/types";

type ItemChecker = (spec: ItemSpec, raw: string) => CheckResult;

/** Region keys for a layout, e.g. ["A", "B", "AB", "none"] for two overlapping sets. */
export function vennRegionKeys(sets: readonly string[], layout: VennLayout): string[] {
  const [a, b, c] = sets;
  if (layout === "nested") return sets.length === 2 ? [a, `${a}${b}`, "none"] : [];
  if (layout === "row") return sets.length === 3 ? [a, `${a}${b}`, b, `${b}${c}`, c, "none"] : [];
  if (sets.length === 2) return [a, b, `${a}${b}`, "none"];
  if (sets.length === 3) return [a, b, c, `${a}${b}`, `${a}${c}`, `${b}${c}`, `${a}${b}${c}`, "none"];
  return [];
}

/** Problems with a Venn spec's shape (content errors). */
export function validateVenn(spec: VennSpec): string[] {
  const problems: string[] = [];
  if (spec.sets.length < 2 || spec.sets.length > 3) problems.push("a Venn diagram needs 2 or 3 sets");
  if (spec.sets.some((s) => !/^[A-Z]$/.test(s))) problems.push("set labels must be single capital letters");
  if (new Set(spec.sets).size !== spec.sets.length) problems.push("set labels must be different");
  if (spec.layout === "row" && spec.sets.length !== 3) problems.push("a row layout needs 3 sets");
  if (spec.layout === "nested" && spec.sets.length !== 2) problems.push("a nested layout needs 2 sets");
  const expected = vennRegionKeys(spec.sets, spec.layout);
  const given = Object.keys(spec.regions);
  for (const key of expected) if (!given.includes(key)) problems.push(`missing region ${key}`);
  for (const key of given) if (!expected.includes(key)) problems.push(`region ${key} isn't in this layout`);
  return problems;
}

function asRegions(input: string | Record<string, string>): Record<string, string> | null {
  if (typeof input !== "string") return input;
  // a written answer like {"A": "1, 2", ...} is also accepted
  try {
    const parsed = JSON.parse(input) as unknown;
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) return parsed as Record<string, string>;
  } catch {
    // fall through
  }
  return input.trim() ? null : {};
}

/**
 * Marks each region. Element regions: blank means "no elements". Count
 * regions: blank is wrong, not zero (as in Pearson mark schemes).
 */
export function checkVenn(spec: VennSpec, input: string | Record<string, string>, checkItem: ItemChecker): CheckResult {
  const responses = asRegions(input);
  if (responses === null) return wrong("unreadable");
  const keys = Object.keys(spec.regions);
  if (keys.every((k) => !(responses[k] ?? "").trim())) {
    // an all-blank diagram is only right if every region should be empty
    const allEmptySets = keys.every((k) => spec.regions[k].type === "set" && (spec.regions[k] as { items: unknown[] }).items.length === 0);
    if (!allEmptySets) return { correct: false, reason: "empty", regions: Object.fromEntries(keys.map((k) => [k, false])) };
  }

  const regions: RegionResults = {};
  for (const key of keys) {
    const region = spec.regions[key];
    const raw = (responses[key] ?? "").trim();
    if (region.type === "set") {
      regions[key] = checkSet(region, raw === "" ? "{}" : raw, checkItem).correct;
    } else {
      regions[key] = raw !== "" && checkItem(region, raw).correct;
    }
  }
  const allCorrect = Object.values(regions).every(Boolean);
  return allCorrect ? { ...CORRECT, regions } : { correct: false, reason: "wrong", regions };
}
