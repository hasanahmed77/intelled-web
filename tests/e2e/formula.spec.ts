import { expect, test } from "@playwright/test";
import type { QuestionContent } from "@/features/content/template";
import { fixtureWorksheet } from "./fixtures";
import { signIn } from "./helpers";

// M-16: "state the formula linking …", written in words and rearranged.

const content: QuestionContent = {
  stem: "",
  parts: [
    {
      id: "a",
      label: "(a)",
      stem: "State the formula linking density, mass and volume.",
      boxes: [{ id: "f", answer: { type: "formula", value: "ρ = m/V", quantities: { ρ: ["density"], m: ["mass"], V: ["volume"] } } }],
      rule: { kind: "all", marks: 1 },
      markScheme: ["B1 density = mass ÷ volume, or any rearrangement"],
      explanation: "Density is mass per unit volume: ρ = m / V."
    },
    {
      id: "b",
      label: "(b)",
      stem: "State the formula linking power, current and voltage.",
      boxes: [{ id: "f", answer: { type: "formula", value: "P = I V", quantities: { P: ["power"], I: ["current"], V: ["voltage", "potential difference"] } } }],
      rule: { kind: "all", marks: 1 },
      markScheme: ["B1 power = current × voltage"],
      explanation: "P = I × V."
    }
  ]
};

const fixture = fixtureWorksheet("e2e-formula", content);

test.beforeAll(fixture.setup);
test.afterAll(fixture.clear);

test("a formula in words, rearranged, scores; one written in units doesn't", async ({ page }) => {
  await signIn(page);
  await page.goto(fixture.url);
  const density = page.locator(`[id="${fixture.inputId("a", "f")}"]`);
  await expect(density).toHaveAttribute("placeholder", "In words or symbols");
  await density.fill("mass = density × volume");
  await page.locator(`[id="${fixture.inputId("b", "f")}"]`).fill("W = A × V");
  await fixture.submit(page);
  await expect(page.getByTestId("question-score")).toHaveText("1/2");
  await expect(page.getByText("not their units")).toBeVisible();
});
