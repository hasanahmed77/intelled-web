import { expect, test } from "@playwright/test";
import type { QuestionContent } from "@/features/content/template";
import { fixtureWorksheet } from "./fixtures";
import { signIn } from "./helpers";

// M-14: a tick table (filled from the keyboard), select-all, matching and ordering.

const content: QuestionContent = {
  stem: "A student investigates how the length of a wire affects its resistance.",
  parts: [
    {
      id: "a",
      label: "(a)",
      stem: "Tick one box in each row to show the type of each variable.",
      boxes: [
        {
          id: "t",
          answer: {
            type: "tick-table",
            mode: "one",
            columns: [
              { id: "independent", text: "independent" },
              { id: "dependent", text: "dependent" },
              { id: "control", text: "control" }
            ],
            rows: [
              { id: "length", text: "length of wire", ticks: ["independent"] },
              { id: "resistance", text: "resistance", ticks: ["dependent"] },
              { id: "temperature", text: "temperature", ticks: ["control"] }
            ]
          }
        }
      ],
      rule: { kind: "regions", box: "t", marks: 2, partial: [{ minCorrect: 2, marks: 1 }] },
      markScheme: ["B2 all three rows correct", "B1 two rows correct"],
      explanation: "The length is changed, the resistance is measured, and the temperature is kept the same."
    },
    {
      id: "b",
      label: "(b)",
      stem: "Which two are units of resistance or charge? Tick two boxes.",
      boxes: [
        {
          id: "s",
          answer: {
            type: "select",
            answers: ["ohm", "coulomb"],
            fixedOrder: true,
            options: [
              { id: "ohm", text: "ohm" },
              { id: "coulomb", text: "coulomb" },
              { id: "volt", text: "volt" },
              { id: "watt", text: "watt" }
            ]
          }
        }
      ],
      rule: { kind: "regions", box: "s", marks: 2, partial: [{ minCorrect: 1, marks: 1 }] },
      markScheme: ["B1 ohm", "B1 coulomb", "−1 for each extra tick"],
      explanation: "Resistance is measured in ohms and charge in coulombs."
    },
    {
      id: "c",
      label: "(c)",
      stem: "Match each quantity to its unit.",
      boxes: [
        {
          id: "m",
          answer: {
            type: "match",
            left: [
              { id: "current", text: "current" },
              { id: "voltage", text: "potential difference" }
            ],
            right: [
              { id: "ampere", text: "ampere" },
              { id: "volt", text: "volt" },
              { id: "joule", text: "joule" }
            ],
            answer: { current: "ampere", voltage: "volt" }
          }
        }
      ],
      rule: { kind: "regions", box: "m", marks: 2, partial: [{ minCorrect: 1, marks: 1 }] },
      markScheme: ["B1 each correct link"],
      explanation: "Current is measured in amperes and potential difference in volts."
    },
    {
      id: "d",
      label: "(d)",
      stem: "Put the steps of the method in order.",
      boxes: [
        {
          id: "o",
          answer: {
            type: "order",
            items: [
              { id: "connect", text: "connect the circuit" },
              { id: "measure", text: "measure current and voltage" },
              { id: "repeat", text: "repeat for other lengths" }
            ],
            answer: ["connect", "measure", "repeat"]
          }
        }
      ],
      rule: { kind: "regions", box: "o", marks: 1, partial: [] },
      markScheme: ["B1 all in the right order"],
      explanation: "Build the circuit first, take readings, then repeat."
    }
  ]
};

const fixture = fixtureWorksheet("e2e-tables", content);

test.beforeAll(fixture.setup);
test.afterAll(fixture.clear);

test("tables, ticks, matching and ordering are marked item by item", async ({ page }) => {
  await signIn(page);
  await page.goto(fixture.url);

  // (a) from the keyboard: focus a cell's checkbox and press space
  const cell = (row: string, column: string) => page.locator(`input[data-row="${row}"][data-column="${column}"]`);
  for (const [row, column] of [["length", "independent"], ["resistance", "dependent"], ["temperature", "dependent"]]) {
    // a key pressed before the page hydrates is undone by React, so press again until it sticks
    await expect(async () => {
      if (!(await cell(row, column).isChecked())) {
        await cell(row, column).focus();
        await page.keyboard.press("Space");
      }
      await expect(cell(row, column)).toBeChecked({ timeout: 1000 });
    }).toPass();
  }

  // (b) one right tick and one wrong: they cancel
  await page.getByRole("group", { name: "Tick every correct answer" }).getByText("ohm", { exact: true }).click();
  await page.getByRole("group", { name: "Tick every correct answer" }).getByText("watt", { exact: true }).click();

  // (c) and (d): dropdowns
  await page.getByLabel("Match for current").selectOption("ampere");
  await page.getByLabel("Match for potential difference").selectOption("joule");
  await page.getByLabel("Position for connect the circuit").selectOption("1");
  await page.getByLabel("Position for measure current and voltage").selectOption("2");
  await page.getByLabel("Position for repeat for other lengths").selectOption("3");

  await fixture.submit(page);
  // (a) 2 rows of 3 → 1, (b) 1 − 1 → 0, (c) 1 of 2 → 1, (d) 1
  await expect(page.getByTestId("question-score")).toHaveText("3/7");
  const items = page.getByTestId("item-result");
  await expect(items.filter({ hasText: "temperature" })).toHaveAttribute("data-right", "false");
  await expect(items.filter({ hasText: "temperature" })).toContainText("answer: control");
  await expect(items.filter({ hasText: "length of wire" })).toHaveAttribute("data-right", "true");
});
