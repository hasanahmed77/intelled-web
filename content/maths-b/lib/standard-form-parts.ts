// Question parts shared by the Standard form templates on both papers (pattern catalogue: standard-form.md).
import type { NumberSpec } from "@/features/marking/types";
import { add, anyFormSpec, divide, latex, normal, ordinary, ordinarySpec, sfSpec, tidy, times, type SF } from "./standard-form";

type Mistake = { match: NumberSpec; feedback: string };

/** SF1: write an ordinary number (or a × 10^n with a outside 1 to 10) in standard form. B1 cao. */
export function toStandardFormPart(id: string, label: string, given: SF, shownAs: "ordinary" | "latex") {
  const ans = normal(given);
  const errors: Mistake[] = [];
  let explanation: string;
  if (shownAs === "ordinary") {
    const small = ans.e < 0;
    const places = Math.abs(ans.e);
    errors.push(
      {
        match: anyFormSpec({ m: ans.m, e: small ? ans.e + 1 : ans.e - 1 }),
        feedback: small
          ? `Count how many places the digits move to get ${ans.m}: the first non-zero digit is ${places} places after the decimal point.`
          : `Count how many places the decimal point moves to get ${ans.m}, not how many digits there are.`
      },
      { match: anyFormSpec({ m: ans.m, e: -ans.e }), feedback: small ? `A number less than 1 has a negative power of 10.` : `A number bigger than 10 has a positive power of 10.` }
    );
    explanation = small
      ? `Move the decimal point ${places} places to the right to get ${ans.m}, a number between 1 and 10. The number is less than 1, so the power is negative: \\(${latex(ans)}\\).`
      : `Move the decimal point ${places} places to the left to get ${ans.m}, a number between 1 and 10: \\(${latex(ans)}\\).`;
  } else {
    const shift = ans.e - given.e; // > 0 when the number in front got smaller
    errors.push({
      match: anyFormSpec({ m: ans.m, e: given.e - shift }),
      feedback:
        shift > 0
          ? `Making ${given.m} smaller (to ${ans.m}) means the power of 10 must go up to keep the value the same.`
          : `Making ${given.m} bigger (to ${ans.m}) means the power of 10 must go down to keep the value the same.`
    });
    explanation = `\\(${given.m} = ${ans.m} \\times 10^{${shift}}\\), so \\(${latex(given)} = ${ans.m} \\times 10^{${shift}} \\times 10^{${given.e}} = ${latex(ans)}\\).`;
  }
  return {
    id,
    label,
    stem: `Write ${shownAs === "ordinary" ? ordinary(given) : `\\(${latex(given)}\\)`} in standard form.`,
    boxes: [{ id: `${id}-sf`, label: "Standard form", answer: sfSpec(ans), commonErrors: errors }],
    rule: { kind: "all" as const, marks: 1 },
    markScheme: [`B1 for \\(${latex(ans)}\\) cao`],
    explanation
  };
}

/** SF1: write a number in standard form as an ordinary number. B1 cao. */
export function toOrdinaryPart(id: string, label: string, x: SF) {
  const shown = ordinary(x);
  const places = Math.abs(x.e);
  return {
    id,
    label,
    stem: `Write \\(${latex(x)}\\) as an ordinary number.`,
    boxes: [
      {
        id: `${id}-ord`,
        label: "Ordinary number",
        answer: ordinarySpec(x),
        commonErrors: [
          { match: ordinarySpec({ m: x.m, e: x.e + 1 }), feedback: `That is 10 times too big: move the decimal point ${places} places, no more.` },
          { match: ordinarySpec({ m: x.m, e: x.e - 1 }), feedback: `That is 10 times too small: move the decimal point ${places} places.` }
        ]
      }
    ],
    rule: { kind: "all" as const, marks: 1 },
    markScheme: [`B1 for ${shown} cao`],
    explanation:
      x.e < 0
        ? `\\(10^{${x.e}}\\) means divide by 10 ${places} times: move the decimal point ${places} places to the left. \\(${latex(x)} = ${shown.replace(/ /g, "\\,")}\\).`
        : `\\(10^{${x.e}}\\) means multiply by 10 ${places} times: move the decimal point ${places} places to the right. \\(${latex(x)} = ${shown.replace(/ /g, "\\,")}\\).`
  };
}

export type Op = "×" | "÷" | "+" | "−";

/** The exact result of x op y, not yet in standard form (sums use the smaller power: 43 × 10^99). */
export function combine(x: SF, y: SF, op: Op): SF {
  return op === "×" ? times(x, y) : op === "÷" ? divide(x, y) : add(x, y, op === "+" ? 1 : -1);
}

/**
 * SF2/SF3: x op y in standard form. Pearson: M1 for a correct value in any form, A1 cao.
 * `ask` is the question text; the default writes the calculation out.
 */
export function operationPart(id: string, label: string, x: SF, y: SF, op: Op, ask?: string) {
  const raw = combine(x, y, op);
  const ans = normal(raw);
  const errors: Mistake[] = [];
  const opLatex = { "×": "\\times", "÷": "\\div", "+": "+", "−": "-" }[op];
  let explanation: string;

  if (op === "×" || op === "÷") {
    const mult = op === "×";
    if (raw.e !== ans.e) {
      errors.push({
        match: anyFormSpec({ m: ans.m, e: raw.e }),
        feedback:
          raw.m >= 10
            ? `\\(${raw.m}\\) is bigger than 10. Writing it as \\(${ans.m} \\times 10^{1}\\) adds 1 to the power.`
            : `\\(${raw.m}\\) is less than 1. Writing it as \\(${ans.m} \\times 10^{-1}\\) takes 1 off the power.`
      });
    }
    errors.push({
      match: anyFormSpec({ m: raw.m, e: mult ? x.e - y.e : x.e + y.e }),
      feedback: mult ? `When you multiply, add the powers of 10.` : `When you divide, subtract the powers of 10.`
    });
    if (!mult) errors.push({ match: anyFormSpec(times(x, y)), feedback: `That is the product. The question asks you to divide.` });
    const powers = `${x.e} ${mult ? "+" : "-"} ${y.e < 0 ? `(${y.e})` : y.e}`;
    explanation =
      `${mult ? "Multiply" : "Divide"} the numbers and ${mult ? "add" : "subtract"} the powers of 10: ` +
      `\\(${x.m} ${opLatex} ${y.m} = ${raw.m}\\) and \\(${powers} = ${raw.e}\\), giving \\(${latex(raw)}\\).`;
  } else {
    const plus = op === "+";
    const sign = plus ? 1 : -1;
    const [hi, lo] = x.e >= y.e ? [x, y] : [y, x];
    const gap = hi.e - lo.e;
    const naive = tidy(x.m + sign * y.m);
    if (gap > 0 && naive > 0) {
      errors.push({
        match: anyFormSpec({ m: naive, e: hi.e }),
        feedback: `You can only ${plus ? "add" : "subtract"} the numbers in front when the powers of 10 are the same. Write \\(${latex(lo)}\\) as \\(${latex({ m: tidy(lo.m / 10 ** gap), e: hi.e })}\\) first.`
      });
    }
    if (naive > 0 && x.e + y.e <= 300) {
      errors.push({ match: anyFormSpec({ m: naive, e: x.e + y.e }), feedback: `Don't add the powers: that is for multiplying. Make the powers the same, then ${plus ? "add" : "subtract"}.` });
    }
    if (ans.e !== hi.e) {
      errors.push({
        match: anyFormSpec({ m: ans.m, e: hi.e }),
        feedback: ans.e > hi.e ? `The total is more than \\(10 \\times 10^{${hi.e}}\\), so the power goes up by 1.` : `The answer is less than \\(1 \\times 10^{${hi.e}}\\), so the power goes down by 1.`
      });
    }
    const xAt = tidy(x.m * 10 ** (x.e - raw.e));
    const yAt = tidy(y.m * 10 ** (y.e - raw.e));
    explanation =
      gap === 0
        ? `The powers are the same, so ${plus ? "add" : "subtract"} the numbers in front: \\(${x.m} ${opLatex} ${y.m} = ${raw.m}\\), giving \\(${latex(raw)}\\).`
        : `Write both with the same power of 10: \\(${latex(hi)} = ${latex({ m: tidy(hi.m * 10 ** gap), e: lo.e })}\\).\n` +
          `\\(${xAt} ${opLatex} ${yAt} = ${raw.m}\\), giving \\(${latex(raw)}\\).`;
  }
  const done = raw.m === ans.m && raw.e === ans.e;
  explanation += done ? ` This is already in standard form.` : `\n\\(${raw.m} = ${ans.m} \\times 10^{${ans.e - raw.e}}\\), so in standard form the answer is \\(${latex(ans)}\\).`;

  return {
    id,
    label,
    stem: ask ?? `Work out \\(${latex(x)} ${opLatex} ${latex(y)}\\)\nGive your answer in standard form.`,
    boxes: [
      { id: `${id}-work`, label: "Your answer in any form", answer: anyFormSpec(raw) },
      { id: `${id}-ans`, label: "Answer in standard form", answer: sfSpec(ans), commonErrors: errors }
    ],
    rule: { kind: "final" as const, final: `${id}-ans`, marks: 2, method: [{ box: `${id}-work`, marks: 1 }] },
    markScheme: [`M1 for a correct value in any form, e.g. \\(${latex(raw)}\\)`, `A1 for \\(${latex(ans)}\\) cao`],
    explanation
  };
}
