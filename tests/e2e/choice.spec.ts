import { expect, test } from "@playwright/test";
import type { QuestionContent } from "@/features/content/template";
import { fixtureWorksheet } from "./fixtures";
import { signIn } from "./helpers";

// M-13: multiple choice. Pick one option and submit; a wrong pick shows the template's note.

const content: QuestionContent = {
  stem: "",
  parts: [
    {
      id: "a",
      label: "",
      stem: "Which type of radiation is the most ionising?",
      boxes: [
        {
          id: "x",
          answer: {
            type: "choice",
            answer: "alpha",
            options: [
              { id: "alpha", text: "alpha" },
              { id: "beta", text: "beta", feedback: "Beta particles are less ionising than alpha particles." },
              { id: "gamma", text: "gamma" },
              { id: "radio", text: "radio waves" }
            ]
          }
        }
      ],
      rule: { kind: "all", marks: 1 },
      markScheme: ["B1 A (alpha)"],
      explanation: "Alpha particles are the most ionising: they are large and carry a charge of +2."
    }
  ]
};

const fixture = fixtureWorksheet("e2e-choice", content);

test.beforeAll(fixture.setup);
test.afterAll(fixture.clear);

test("picking the right option with the keyboard scores the mark", async ({ page }) => {
  await signIn(page);
  await page.goto(fixture.url);
  const options = page.getByRole("radio");
  await expect(options).toHaveCount(4);
  await options.first().focus();
  // arrow keys move through a radio group (options are shuffled); land on alpha
  const alpha = page.locator('input[value="alpha"]');
  for (let i = 0; i < 4 && !(await alpha.isChecked()); i += 1) await page.keyboard.press("ArrowDown");
  await expect(alpha).toBeChecked();
  await fixture.submit(page);
  await expect(page.getByTestId("question-score")).toHaveText("1/1");
  await expect(page.getByTestId("choice-answer")).toContainText("alpha");
});

test("a wrong pick shows why it is wrong and the right option", async ({ page }) => {
  await signIn(page);
  await page.goto(fixture.url);
  await page.getByRole("radiogroup").getByText("beta", { exact: true }).click();
  await fixture.submit(page);
  await expect(page.getByTestId("question-score")).toHaveText("0/1");
  await expect(page.getByText("Beta particles are less ionising")).toBeVisible();
  await expect(page.getByTestId("choice-answer")).toHaveCount(2);
});
