import { expect, test } from "@playwright/test";
import type { QuestionContent } from "@/features/content/template";
import { fixtureWorksheet } from "./fixtures";
import { signIn } from "./helpers";

// M-17: a value with a unit (prefixes converted, −1 for a power-of-ten slip) and "give the unit".

const content: QuestionContent = {
  stem: "A kettle transfers energy.",
  parts: [
    {
      id: "a",
      label: "(a)",
      stem: "Calculate the energy transferred. Give the unit.",
      boxes: [
        { id: "e", label: "Energy", answer: { type: "number", value: 25000, unit: { accept: ["J"], required: true }, pot: true } }
      ],
      rule: { kind: "all", marks: 2 },
      markScheme: ["B2 25 000 J (−1 POT)"],
      explanation: "E = P × t = 250 × 100 = 25 000 J."
    },
    {
      id: "b",
      label: "(b)",
      stem: "State the unit of power.",
      boxes: [{ id: "u", answer: { type: "unit", accept: ["W", "J/s"] } }],
      rule: { kind: "all", marks: 1 },
      markScheme: ["B1 W or J/s"],
      explanation: "Power is measured in watts, W (joules per second)."
    }
  ]
};

const fixture = fixtureWorksheet("e2e-units", content);

test.beforeAll(fixture.setup);
test.afterAll(fixture.clear);

test("a value with a prefixed unit and a unit on its own are marked", async ({ page }) => {
  await signIn(page);
  await page.goto(fixture.url);
  const energy = page.locator(`[id="${fixture.inputId("a", "e")}"]`);
  await expect(energy).toHaveAttribute("placeholder", "Value and its unit");
  await energy.fill("25 kJ");
  await page.locator(`[id="${fixture.inputId("b", "u")}"]`).fill("watts");
  await fixture.submit(page);
  await expect(page.getByTestId("question-score")).toHaveText("3/3");
});

test("a power-of-ten slip loses one mark", async ({ page }) => {
  await signIn(page);
  await page.goto(fixture.url);
  await page.locator(`[id="${fixture.inputId("a", "e")}"]`).fill("25 J");
  await page.locator(`[id="${fixture.inputId("b", "u")}"]`).fill("N");
  await fixture.submit(page);
  await expect(page.getByTestId("question-score")).toHaveText("1/3");
  await expect(page.getByText("power of ten", { exact: false })).toBeVisible();
});
