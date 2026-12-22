import { canonicalAlgebra, checkEquation, checkExpression } from "@/features/marking/answers/algebra";
import { canonicalChemistry, checkChemistry, validateChemistry } from "@/features/marking/answers/chemistry";
import { checkChoice, validateChoice } from "@/features/marking/answers/choice";
import {
  canonicalOrder,
  canonicalTickTable,
  checkMatch,
  checkOrder,
  checkSelect,
  checkTickTable,
  validateMatch,
  validateOrder,
  validateSelect,
  validateTickTable
} from "@/features/marking/answers/tables";
import { canonicalGaps, checkGaps, validateGaps } from "@/features/marking/answers/gaps";
import { canonicalLayout, checkLayout, validateLayout } from "@/features/marking/answers/layout";
import { checkFormula, validateFormula } from "@/features/marking/answers/formula";
import { checkMatrix, checkSet, checkTuple } from "@/features/marking/answers/collections";
import { canonicalExact, checkExact } from "@/features/marking/answers/exact";
import { canonicalInequality, checkInequality, parseInequality, parseLinearInequality } from "@/features/marking/answers/inequality";
import { canonicalNumber, checkNumber, checkUnit } from "@/features/marking/answers/number";
import { unitOf } from "@/features/marking/units";
import { canonicalIrrational, checkIrrational } from "@/features/marking/answers/irrational";
import { checkVenn, validateVenn } from "@/features/marking/answers/venn";
import { checkWritten, validateWritten } from "@/features/marking/answers/written";
import { evalReal, parseMath, symbolsIn } from "@/features/marking/expr";
import {
  CORRECT,
  wrong,
  type AnswerInput,
  type AnswerSpec,
  type CheckResult,
  type ItemSpec,
  type TextSpec
} from "@/features/marking/types";

function normalizeText(s: string): string {
  return s.normalize("NFKC").toLowerCase().replace(/\s+/g, " ").trim().replace(/\.$/, "");
}

function checkText(spec: TextSpec, raw: string): CheckResult {
  if (!raw.trim()) return wrong("empty");
  const answer = normalizeText(raw);
  return spec.accept.some((a) => normalizeText(a) === answer) ? CORRECT : wrong("wrong");
}

function checkItem(spec: ItemSpec, raw: string): CheckResult {
  switch (spec.type) {
    case "number":
      return checkNumber(spec, raw);
    case "exact":
      return checkExact(spec, raw);
    case "expression":
      return checkExpression(spec, raw);
    case "text":
      return checkText(spec, raw);
  }
}

const isNamed = (input: AnswerInput): input is Record<string, string> =>
  typeof input === "object" && !Array.isArray(input);
const asText = (input: AnswerInput): string | null => (typeof input === "string" ? input : null);
const asList = (input: AnswerInput): string | string[] | null =>
  typeof input === "string"
    ? input
    : Array.isArray(input) && input.every((x) => typeof x === "string")
      ? (input as string[])
      : null;

/**
 * Checks one answer box. Deterministic: same spec and input, same result.
 * Throws only if the spec itself is broken (a content error, caught by content checks).
 */
export function checkAnswer(spec: AnswerSpec, input: AnswerInput): CheckResult {
  switch (spec.type) {
    case "layout":
      return isNamed(input) ? checkLayout(spec, input) : input === "" ? checkLayout(spec, {}) : wrong("unreadable");
    case "number":
    case "exact":
    case "expression":
    case "text": {
      const text = asText(input);
      return text === null ? wrong("unreadable") : checkItem(spec, text);
    }
    case "equation": {
      const text = asText(input);
      return text === null ? wrong("unreadable") : checkEquation(spec, text);
    }
    case "inequality": {
      const text = asText(input);
      return text === null ? wrong("unreadable") : checkInequality(spec, text);
    }
    case "irrational": {
      const text = asText(input);
      return text === null ? wrong("unreadable") : checkIrrational(spec, text);
    }
    case "set": {
      const list = asList(input);
      return list === null ? wrong("unreadable") : checkSet(spec, list, checkItem);
    }
    case "tuple": {
      const list = asList(input);
      return list === null ? wrong("unreadable") : checkTuple(spec, list, checkItem);
    }
    case "matrix": {
      if (typeof input !== "string" && !(Array.isArray(input) && input.every((r) => Array.isArray(r)))) {
        return wrong("unreadable");
      }
      return checkMatrix(spec, input as string | string[][], checkItem);
    }
    case "venn": {
      if (typeof input !== "string" && !isNamed(input)) return wrong("unreadable");
      return checkVenn(spec, input, checkItem);
    }
    case "written": {
      const text = asText(input);
      return text === null ? wrong("unreadable") : checkWritten(spec, text);
    }
    case "unit": {
      const text = asText(input);
      return text === null ? wrong("unreadable") : checkUnit(spec, text);
    }
    case "choice": {
      const text = asText(input);
      return text === null ? wrong("unreadable") : checkChoice(spec, text);
    }
    case "select": {
      const list = asList(input);
      return list === null ? wrong("unreadable") : checkSelect(spec, list);
    }
    case "tick-table":
      return isNamed(input) ? checkTickTable(spec, input) : wrong("unreadable");
    case "match":
      return isNamed(input) ? checkMatch(spec, input) : wrong("unreadable");
    case "order":
      return isNamed(input) ? checkOrder(spec, input) : wrong("unreadable");
    case "gaps":
      return isNamed(input) ? checkGaps(spec, input) : wrong("unreadable");
    case "formula": {
      const text = asText(input);
      return text === null ? wrong("unreadable") : checkFormula(spec, text);
    }
    case "chem-formula":
    case "chem-equation":
    case "word-equation":
    case "electron-config": {
      const text = asText(input);
      return text === null ? wrong("unreadable") : checkChemistry(spec, text);
    }
  }
}

function canonicalItem(spec: ItemSpec): string {
  switch (spec.type) {
    case "number":
      return canonicalNumber(spec);
    case "exact":
      return canonicalExact(spec);
    case "expression":
      return canonicalAlgebra(spec);
    case "text":
      return spec.accept[0];
  }
}

/**
 * An input that should mark as correct for this spec. Used to self-check
 * generated questions and to show the correct answer.
 */
export function canonicalAnswer(spec: AnswerSpec): AnswerInput {
  switch (spec.type) {
    case "layout":
      return canonicalLayout(spec);
    case "number":
    case "exact":
    case "expression":
    case "text":
      return canonicalItem(spec);
    case "equation":
      return canonicalAlgebra(spec);
    case "inequality":
      return canonicalInequality(spec);
    case "irrational":
      return canonicalIrrational(spec);
    case "set":
      return `{${spec.items.map(canonicalItem).join(", ")}}`;
    case "tuple":
      return `(${spec.items.map(canonicalItem).join(", ")})`;
    case "matrix":
      return spec.rows.map((row) => row.map(canonicalItem));
    case "venn":
      return Object.fromEntries(
        Object.entries(spec.regions).map(([key, region]) => [
          key,
          region.type === "set" ? region.items.map(canonicalItem).join(", ") : canonicalItem(region)
        ])
      );
    case "written":
      return spec.modelAnswer;
    case "unit":
      return spec.accept[0];
    case "choice":
      return spec.answer;
    case "select":
      return spec.answers;
    case "tick-table":
      return canonicalTickTable(spec);
    case "match":
      return { ...spec.answer };
    case "order":
      return canonicalOrder(spec);
    case "gaps":
      return canonicalGaps(spec);
    case "formula":
      return spec.value;
    case "chem-formula":
    case "chem-equation":
    case "word-equation":
    case "electron-config":
      return canonicalChemistry(spec);
  }
}

/**
 * Problems with a spec itself (unparseable values, letters not listed as
 * variables). Empty if the spec is usable. Content checks run this before
 * anything is published.
 */
export function validateSpec(spec: AnswerSpec): string[] {
  const problems: string[] = [];
  const parses = (value: string, variables: readonly string[]) => {
    const node = parseMath(value);
    if (!node) {
      problems.push(`can't parse "${value}"`);
      return;
    }
    const extra = [...symbolsIn(node)].filter((s) => !variables.includes(s));
    if (extra.length) problems.push(`"${value}" uses ${extra.join(", ")}, not listed as variables`);
    if (variables.length === 0 && evalReal(node) === null) problems.push(`"${value}" isn't a real number`);
  };
  switch (spec.type) {
    case "layout":
      problems.push(...validateLayout(spec));
      break;
    case "number":
      if (!Number.isFinite(spec.value)) problems.push("number value isn't finite");
      if (spec.form === "prime-factors" && !(Number.isInteger(spec.value) && spec.value >= 2)) {
        problems.push("a prime-factors answer must be a whole number of at least 2");
      }
      if (spec.form && spec.standardForm) problems.push("form and standardForm can't both be set");
      if (spec.unit) {
        if (spec.units) problems.push("unit and units can't both be set");
        if (spec.unit.accept.length === 0) problems.push("unit needs at least one accepted unit");
        for (const u of spec.unit.accept) if (!unitOf(u)) problems.push(`can't read the unit "${u}"`);
      }
      for (const v of spec.alternatives ?? []) if (!Number.isFinite(v)) problems.push("alternative values must be finite");
      break;
    case "choice":
      problems.push(...validateChoice(spec));
      break;
    case "select":
      problems.push(...validateSelect(spec));
      break;
    case "tick-table":
      problems.push(...validateTickTable(spec));
      break;
    case "match":
      problems.push(...validateMatch(spec));
      break;
    case "order":
      problems.push(...validateOrder(spec));
      break;
    case "gaps":
      problems.push(...validateGaps(spec));
      break;
    case "formula":
      problems.push(...validateFormula(spec));
      break;
    case "chem-formula":
    case "chem-equation":
    case "word-equation":
    case "electron-config":
      problems.push(...validateChemistry(spec));
      break;
    case "unit":
      if (spec.accept.length === 0) problems.push("unit needs at least one accepted unit");
      for (const u of spec.accept) if (!unitOf(u)) problems.push(`can't read the unit "${u}"`);
      break;
    case "exact":
      parses(spec.value, []);
      break;
    case "expression":
      parses(spec.value, spec.variables);
      if (spec.subject && spec.variables.includes(spec.subject)) problems.push(`the subject ${spec.subject} can't also be a variable`);
      break;
    case "equation": {
      const sides = spec.value.split("=");
      if (sides.length !== 2) problems.push(`"${spec.value}" needs exactly one =`);
      else sides.forEach((s) => parses(s, spec.variables));
      break;
    }
    case "inequality":
      if (spec.variables ? !parseLinearInequality(spec.value, spec.variables) : !parseInequality(spec.value, spec.variable)) {
        problems.push(`can't parse inequality "${spec.value}"`);
      }
      break;
    case "text":
      break;
    case "irrational":
      if (!(spec.min < spec.max)) problems.push("irrational range min must be below max");
      break;
    case "set":
      spec.items.forEach((item) => problems.push(...validateSpec(item)));
      break;
    case "tuple":
      spec.items.forEach((item) => problems.push(...validateSpec(item)));
      if (spec.vector) {
        if (!spec.items.every((i) => i.type === "number" || i.type === "exact")) problems.push("vector tuples need number or exact items");
        if (typeof spec.vector === "object" && spec.vector.along.length !== spec.items.length) problems.push("vector direction must have one value per item");
      }
      break;
    case "matrix":
      spec.rows.flat().forEach((item) => problems.push(...validateSpec(item)));
      break;
    case "venn":
      problems.push(...validateVenn(spec));
      Object.values(spec.regions).forEach((region) => problems.push(...validateSpec(region)));
      break;
    case "written":
      problems.push(...validateWritten(spec));
      break;
  }
  return problems;
}
