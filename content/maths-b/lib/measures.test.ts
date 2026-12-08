import { describe, expect, it } from "vitest";
import { checkNumber } from "@/features/marking/answers/number";
import { checkAnswer } from "@/features/marking/check";
import { DOLLAR, EURO, POUND, currencyText, duration, fmt, fmtLatex, minSec, money, moneyBetween, moneySpec, numberSpec, roundTo, textSpec } from "./measures";

describe("measures helpers", () => {
  it("formats numbers and times", () => {
    expect(fmt(0.1 + 0.2)).toBe("0.3");
    expect(fmtLatex(576000)).toBe("576\\,000");
    expect(fmtLatex(1234.5)).toBe("1234.5");
    expect(fmtLatex(1000000.25)).toBe("1\\,000\\,000.25");
    expect(roundTo(2.675, 2)).toBe(2.68);
    expect(roundTo(-1.005, 2)).toBe(-1.01);
    expect(duration(144)).toBe("2 hours 24 minutes");
    expect(duration(61)).toBe("1 hour 1 minute");
    expect(duration(45)).toBe("45 minutes");
    expect(duration(120)).toBe("2 hours");
    expect(minSec(400)).toBe("6 minutes 40 seconds");
    expect(minSec(59)).toBe("59 seconds");
    expect(minSec(120)).toBe("2 minutes");
  });

  it("writes money", () => {
    expect(money(POUND, 624)).toBe("£624");
    expect(money(DOLLAR, 29.5)).toBe("$29.50");
    expect(money(EURO, 1.724)).toBe("€1.72");
  });

  it("marks money answers to the cent, with symbols or words", () => {
    const whole = moneySpec(800, DOLLAR);
    expect(whole.accuracy).toBeUndefined();
    expect(checkNumber(whole, "$800").correct).toBe(true);
    expect(checkNumber(whole, "800 dollars").correct).toBe(true);
    const cents = moneySpec(27.1739, POUND);
    expect(checkNumber(cents, "£27.17").correct).toBe(true);
    expect(checkNumber(cents, "27.2").correct).toBe(false);
    const nearest = moneySpec(5456.98, DOLLAR, 0);
    expect(checkNumber(nearest, "5457").correct).toBe(true);
  });

  it("accepts either way of rounding on the way", () => {
    const spec = moneyBetween([82.4128, 82.4186], DOLLAR);
    expect(spec.value).toBe(82.41);
    expect(checkNumber(spec, "82.41").correct).toBe(true);
    expect(checkNumber(spec, "82.42").correct).toBe(true);
    expect(checkNumber(spec, "82.43").correct).toBe(false);
  });

  it("builds number and text specs", () => {
    expect(numberSpec(2.4000000000000004, ["h"])).toEqual({ type: "number", value: 2.4, units: ["h"] });
    expect(numberSpec(3)).toEqual({ type: "number", value: 3 });
    expect(checkNumber(numberSpec(7.2, ["km/h", "kmh", "kph"]), "7.2 km/h").correct).toBe(true);
    expect(textSpec("A", "supplier A")).toEqual({ type: "text", accept: ["A", "supplier A"] });
    expect(checkAnswer(currencyText(EURO), "euros").correct).toBe(true);
    expect(checkAnswer(currencyText(EURO), "€").correct).toBe(true);
  });
});
