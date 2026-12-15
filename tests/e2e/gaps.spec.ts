import { expect, test } from "@playwright/test";
import type { QuestionContent } from "@/features/content/template";
import { fixtureWorksheet } from "./fixtures";
import { signIn } from "./helpers";

// M-15: complete a two-gap sentence from a word box (a dropdown in each gap).

const content: QuestionContent = {
  stem: "A polythene rod is rubbed with a cloth and becomes negatively charged.",
  parts: [
    {
      id: "a",
      label: "",
      stem: "Complete the sentence using words from the box.",
      boxes: [
        {
          id: "g",
          answer: {
            type: "gaps",
            text: "The rod gains [[particle]] from the [[from]].",
            words: { particles: ["electrons", "protons", "neutrons"], objects: ["cloth", "rod", "air"] },
            gaps: [
              { id: "particle", words: "particles", answer: ["electrons"] },
              { id: "from", words: "objects", answer: ["cloth"] }
            ]
          }
        }
      ],
      rule: { kind: "regions", box: "g", marks: 2, partial: [{ minCorrect: 1, marks: 1 }] },
      markScheme: ["B1 electrons", "B1 cloth"],
      explanation: "Electrons, which are negatively charged, move from the cloth to the rod."
    }
  ]
};

const fixture = fixtureWorksheet("e2e-gaps", content);

test.beforeAll(fixture.setup);
test.afterAll(fixture.clear);

test("a two-gap sentence is marked gap by gap", async ({ page }) => {
  await signIn(page);
  await page.goto(fixture.url);
  await expect(page.getByText("The rod gains")).toBeVisible();
  // a choice made before the page hydrates is undone by React: choose again until it sticks
  await expect(async () => {
    await page.getByLabel("Gap 1").selectOption("electrons");
    await page.getByLabel("Gap 2").selectOption("air");
    await expect(page.getByLabel("Gap 1")).toHaveValue("electrons", { timeout: 1000 });
    await expect(page.getByLabel("Gap 2")).toHaveValue("air", { timeout: 1000 });
  }).toPass();
  await fixture.submit(page);
  await expect(page.getByTestId("question-score")).toHaveText("1/2");
  const gaps = page.getByTestId("gap-result");
  await expect(gaps.nth(0)).toHaveAttribute("data-right", "true");
  await expect(gaps.nth(1)).toHaveAttribute("data-right", "false");
  await expect(gaps.nth(1)).toContainText("answer: cloth");
});
