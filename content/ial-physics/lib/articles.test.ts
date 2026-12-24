import { describe, expect, it } from "vitest";
import { generateQuestion } from "@/features/content/template";
import { loadTemplateFiles } from "../../../scripts/lib/load-content";
import { readableStrings } from "@/features/content/text-style";
import { an } from "./common";

/** "a" before a number read with a vowel sound: a 800, a 11, a 18 000. */
const WRONG_A = /(?<![A-Za-z])[Aa] (?:8[\d.]*|1[18](?![\d.]))(?= |$|[^\d])|(?<![A-Za-z])[Aa] 1[18] \d{3}/;
/** "a" before a word starting with a vowel sound (u- and one- words left out: a uniform, a one-off). */
const WRONG_A_WORD = /(?:(?<![A-Za-z0-9] ?)a|(?:^|[.:!?] |\n)A) (?=[aeio]|u(?!ni|se|su|ra|ti|ro))(?!one\b|once\b|against\b)[a-z]/;
/** "an" before a number read with a consonant sound: an 100, an 1.8. */
const WRONG_AN = /(?<![A-Za-z])[Aa]n (?!8|1[18](?![\d.])|1[18] \d{3})\d/;

describe("an", () => {
  it("follows the sound of the number", () => {
    for (const n of [8, 80, 800, 8000, 11, 18, "18 000", "11 000", 8.5]) expect(an(n)).toBe("an");
    for (const n of [1, 1.8, 100, 110, 180, 1100, 1800, "1 800", 7, 0.8]) expect(an(n)).toBe("a");
  });
  it("finds slips", () => {
    expect(WRONG_A.test("A 800 kg satellite")).toBe(true);
    expect(WRONG_A.test("a 18 000 kg truck")).toBe(true);
    expect(WRONG_A.test("a 180 kg mass")).toBe(false);
    expect(WRONG_AN.test("an 100 g mass")).toBe(true);
    expect(WRONG_A_WORD.test("A aluminium wire")).toBe(true);
    expect(WRONG_A_WORD.test("a oxygen-16 nucleus")).toBe(true);
    expect(WRONG_A_WORD.test("a uniform field")).toBe(false);
    expect(WRONG_A_WORD.test("a = F/m")).toBe(false);
    expect(WRONG_A_WORD.test("The energy transferred by 1 A in 1 s")).toBe(false);
    expect(WRONG_A_WORD.test("the area A is smaller")).toBe(false);
    expect(WRONG_AN.test("An 800 kg satellite")).toBe(false);
  });
});

describe("IAL Physics uses a and an correctly before numbers", async () => {
  const { files } = await loadTemplateFiles("ial-physics");
  it.each(files.map((f) => [f.template.id, f.template] as const))("%s", (_, template) => {
    const problems: string[] = [];
    for (const difficulty of template.difficulties)
      for (let seed = 1; seed <= 40; seed++) {
        let q;
        try {
          q = generateQuestion(template, { seed, difficulty });
        } catch {
          continue;
        }
        for (const t of readableStrings(q)) if (WRONG_A.test(t) || WRONG_AN.test(t) || WRONG_A_WORD.test(t.replace(/\\\(.*?\\\)/g, ""))) problems.push(`${difficulty} ${seed}: ${t.slice(0, 100)}`);
      }
    expect([...new Set(problems)].slice(0, 4)).toEqual([]);
  }, 30_000); // builds many questions; slow on CI with coverage
});
