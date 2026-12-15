import { describe, expect, it } from "vitest";
import { explanationSteps, markSchemeLine } from "./explanation-steps";

describe("explanationSteps", () => {
  it("splits sentences, a colon before maths and ', so'", () => {
    const text =
      "Change every log to base 5 using the power law: \\(\\log_{25} x = \\frac{1}{2}\\log_5 x\\). Collecting, \\(\\frac52\\log_5 x = 10\\), so \\(\\log_5 x = 4\\) and \\(x = 625\\).";
    expect(explanationSteps(text)).toEqual([
      "Change every log to base 5 using the power law:",
      "\\(\\log_{25} x = \\frac{1}{2}\\log_5 x\\).",
      "Collecting, \\(\\frac52\\log_5 x = 10\\)",
      "So \\(\\log_5 x = 4\\) and \\(x = 625\\)."
    ]);
  });

  it("never splits inside maths and keeps line breaks", () => {
    expect(explanationSteps("Here \\(a. B, so c\\) stays.\nNext line")).toEqual(["Here \\(a. B, so c\\) stays.", "Next line"]);
  });

  it("leaves decimals and lower-case continuations alone", () => {
    expect(explanationSteps("It is 2.5 cm. then more")).toEqual(["It is 2.5 cm. then more"]);
    expect(explanationSteps("")).toEqual([]);
  });
});

describe("markSchemeLine", () => {
  it("separates the mark code", () => {
    expect(markSchemeLine("M1 for index form")).toEqual({ code: "M1", text: "for index form" });
    expect(markSchemeLine("A1ft for their answer")).toEqual({ code: "A1ft", text: "for their answer" });
    expect(markSchemeLine("B2")).toEqual({ code: "B2", text: "" });
    expect(markSchemeLine("Accept 0.5")).toEqual({ code: null, text: "Accept 0.5" });
  });
});
