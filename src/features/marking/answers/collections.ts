import { wrong, CORRECT, type CheckResult, type ItemSpec, type MatrixSpec, type SetSpec, type TupleSpec } from "@/features/marking/types";

type ItemChecker = (spec: ItemSpec, raw: string) => CheckResult;

/** Splits on commas that aren't inside brackets: "1, f(2,3), 4" -> 3 parts. */
export function splitTopLevel(text: string, separator = ","): string[] {
  const parts: string[] = [];
  let depth = 0;
  let current = "";
  for (const ch of text) {
    if ("([{".includes(ch)) depth += 1;
    if (")]}".includes(ch)) depth -= 1;
    if (ch === separator && depth === 0) {
      parts.push(current);
      current = "";
    } else {
      current += ch;
    }
  }
  parts.push(current);
  return parts.map((p) => p.trim());
}

/** Removes one pair of surrounding brackets if they wrap the whole text. */
function stripOuter(text: string, pairs: string[]): string {
  const t = text.trim();
  for (const pair of pairs) {
    if (t.startsWith(pair[0]) && t.endsWith(pair[1])) {
      // only if the opening bracket closes at the very end
      let depth = 0;
      for (let i = 0; i < t.length; i += 1) {
        if (t[i] === pair[0]) depth += 1;
        if (t[i] === pair[1]) depth -= 1;
        if (depth === 0 && i < t.length - 1) return t;
      }
      return t.slice(1, -1).trim();
    }
  }
  return t;
}

function listFrom(input: string | string[], brackets: string[]): string[] | null {
  if (Array.isArray(input)) return input.map((s) => s.trim());
  const inner = stripOuter(input.replace(/\\left|\\right/g, "").replace(/\\\{/g, "{").replace(/\\\}/g, "}"), brackets);
  if (!inner) return [];
  return splitTopLevel(inner);
}

const isEmptySet = (raw: string) => /^\s*(∅|\{\s*\}|\\emptyset|\\varnothing|empty)\s*$/i.test(raw);

/** How many items a student listed ("4, 12" -> 2; blank or ∅ -> 0), whether or not they're right. */
export function countListed(raw: string): number {
  const t = raw.trim();
  if (!t || isEmptySet(t)) return 0;
  const inner = stripOuter(t.replace(/\\\{/g, "{").replace(/\\\}/g, "}"), ["{}"]);
  return splitTopLevel(inner).filter(Boolean).length;
}

/** Unordered: each student item must match a different expected item. */
export function checkSet(spec: SetSpec, input: string | string[], checkItem: ItemChecker): CheckResult {
  if (typeof input === "string" && !input.trim()) return wrong("empty");
  const items = typeof input === "string" && isEmptySet(input) ? [] : listFrom(input, ["{}"]);
  if (!items || items.some((i) => !i)) return wrong("unreadable");
  if (items.length !== spec.items.length) return wrong("count");

  const used = new Array(spec.items.length).fill(false);
  const assign = (i: number): boolean => {
    if (i === items.length) return true;
    for (let j = 0; j < spec.items.length; j += 1) {
      if (!used[j] && checkItem(spec.items[j], items[i]).correct) {
        used[j] = true;
        if (assign(i + 1)) return true;
        used[j] = false;
      }
    }
    return false;
  };
  return assign(0) ? CORRECT : wrong("wrong");
}

/** Ordered list, e.g. coordinates (3, -2) or a column vector. */
export function checkTuple(spec: TupleSpec, input: string | string[], checkItem: ItemChecker): CheckResult {
  if (typeof input === "string" && !input.trim()) return wrong("empty");
  if (Array.isArray(input) && input.every((s) => !s.trim())) return wrong("empty");
  const items = listFrom(input, ["()", "[]", "{}"]);
  if (!items || items.some((i) => !i)) return wrong("unreadable");
  if (items.length !== spec.items.length) return wrong("count");
  return items.every((item, i) => checkItem(spec.items[i], item).correct) ? CORRECT : wrong("wrong");
}

/** Accepts a grid of boxes, "[[1,2],[3,4]]", or rows separated by ";" or "\\". */
export function parseMatrix(input: string | string[][]): string[][] | null {
  if (Array.isArray(input)) return input.map((row) => row.map((c) => c.trim()));
  const t = input.trim().replace(/\\begin\{[pb]matrix\}|\\end\{[pb]matrix\}/g, "");
  const outer = stripOuter(t, ["[]", "()"]);
  let rows: string[];
  if (/^\s*[[(]/.test(outer)) {
    rows = splitTopLevel(outer).map((r) => stripOuter(r, ["[]", "()"]));
  } else {
    rows = outer.split(/;|\\\\/).map((r) => r.trim());
  }
  const grid = rows.map((r) => (r.includes(",") || r.includes("&") ? r.split(/[,&]/) : r.split(/\s+/)).map((c) => c.trim()));
  return grid.every((r) => r.every(Boolean)) ? grid : null;
}

export function checkMatrix(spec: MatrixSpec, input: string | string[][], checkItem: ItemChecker): CheckResult {
  if (typeof input === "string" && !input.trim()) return wrong("empty");
  if (Array.isArray(input) && input.every((r) => r.every((c) => !c.trim()))) return wrong("empty");
  const grid = parseMatrix(input);
  if (!grid) return wrong("unreadable");
  if (grid.length !== spec.rows.length || grid.some((row, i) => row.length !== spec.rows[i].length)) {
    return wrong("count");
  }
  return grid.every((row, i) => row.every((cell, j) => checkItem(spec.rows[i][j], cell).correct))
    ? CORRECT
    : wrong("wrong");
}
