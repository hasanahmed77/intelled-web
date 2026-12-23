import { expect, test, type Page } from "@playwright/test";
import type { QuestionContent } from "@/features/content/template";
import type { LayoutSpec } from "@/features/marking/types";
import { fixtureWorksheet } from "./fixtures";
import { resetSubmitLimit, signIn } from "./helpers";

// M-26: a ledger account and a journal, filled in on a phone and by keyboard, marked entry by entry.

const account: LayoutSpec = {
  type: "layout",
  form: {
    title: "Osman Account",
    columns: [{ id: "a", label: "$" }],
    dates: "month",
    sections: [
      { id: "dr", side: "debit", rows: 5, total: true },
      { id: "cr", side: "credit", rows: 4, total: true },
      { id: "dr2", side: "debit", rows: 1 },
      { id: "cr2", side: "credit", rows: 1 }
    ],
    names: ["Osman"]
  },
  entries: [
    { id: "ret", section: "dr", label: "Returns outwards", date: "2026-03-12", values: { a: 100 } },
    { id: "bank", section: "dr", label: "Bank", date: "2026-03-20", values: { a: 900 } },
    { id: "cd", section: "dr", label: "Balance c/d", date: "2026-03-31", values: { a: 1100 }, own: { a: { terms: [{ ref: "#cr" }, { ref: "#dr", times: -1, but: ["cd"] }] } } },
    { id: "open", section: "cr", label: "Balance b/d", date: "2026-03-01", values: { a: 900 } },
    { id: "buy", section: "cr", label: "Purchases", date: "2026-03-08", values: { a: 1200 } },
    { id: "bd", section: "cr2", label: "Balance b/d", date: "2026-04-01", values: { a: 1100 }, own: { a: { terms: [{ ref: "cd" }] } } }
  ],
  marks: [
    { id: "m1", entries: ["buy"], marks: 1 },
    { id: "m2", entries: ["ret"], marks: 1 },
    { id: "m3", entries: ["bank"], marks: 1 },
    { id: "m4", entries: ["open", "cd"], marks: 1 },
    { id: "m5", entries: ["bd"], marks: 1 }
  ]
};

const journal: LayoutSpec = {
  type: "layout",
  form: {
    title: "Journal",
    columns: [{ id: "dr", label: "Debit $" }, { id: "cr", label: "Credit $" }],
    detailsLabel: "Account",
    sections: [{ id: "one", title: "Debt written off", rows: 2 }]
  },
  entries: [
    { id: "a", section: "one", label: "Irrecoverable debts", values: { dr: 75 } },
    { id: "b", section: "one", label: "Tessa", values: { cr: 75 } }
  ],
  marks: [
    { id: "ma", entries: ["a"], marks: 1 },
    { id: "mb", entries: ["b"], marks: 1 }
  ]
};

const part = (id: string, stem: string, spec: LayoutSpec, marks: number): QuestionContent["parts"][number] => ({
  id,
  label: `(${id})`,
  stem,
  boxes: [{ id: "l", answer: spec }],
  rule: { kind: "layout", box: "l", marks },
  markScheme: ["1 mark for each entry"],
  explanation: "Purchases on credit are credited to the supplier's account."
});

const content: QuestionContent = {
  stem: "On 1 March 2026 Rafi owed Osman, a credit supplier, $900.\n8 March: bought goods on credit, $1,200\n12 March: returned goods, $100\n20 March: paid the balance of 1 March by cheque",
  parts: [part("a", "Prepare the account of Osman for March 2026.", account, 5), part("b", "Tessa cannot pay $75. Prepare the journal entry.", journal, 2)]
};

const fixture = fixtureWorksheet("e2e-layout", content);

test.beforeAll(fixture.setup);
test.afterAll(fixture.clear);

/** One part is left blank in each test, so the form asks before it submits. */
async function submitWithBlanks(page: Page) {
  await resetSubmitLimit();
  await page.getByRole("button", { name: "Submit for marking" }).click();
  await page.getByRole("button", { name: "Submit anyway" }).click();
  await expect(page).toHaveURL(/\/practice\/attempts\/[0-9a-f-]{36}$/);
}

const cell = (page: Page, box: string, key: string) => page.locator(`[data-box="${box}"] [data-cell="${key}"]`);

test("a ledger account on a phone: rows in any order, own figures and the wrong side", async ({ page }, info) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await signIn(page);
  await page.goto(fixture.url);
  await expect(page.getByText("Osman Account")).toBeVisible();

  // typed before the page hydrates is undone by React: type the first cell until it sticks
  await expect(async () => {
    await cell(page, "a/l", "dr.0.t").fill("20");
    await expect(page.locator('[data-total="dr.a"]')).toHaveText("0", { timeout: 1000 });
    await cell(page, "a/l", "dr.0.a").fill("900");
    await expect(page.locator('[data-total="dr.a"]')).toHaveText("900", { timeout: 1000 });
  }).toPass();
  const fill = async (key: string, date: string, details: string, amount: string) => {
    await cell(page, "a/l", `${key}.t`).fill(date);
    await cell(page, "a/l", `${key}.d`).fill(details);
    await cell(page, "a/l", `${key}.a`).fill(amount);
  };
  await fill("dr.0", "20", "Cash book", "900");
  await fill("cr.0", "1", "Bal b/d", "900");
  await fill("cr.1", "8", "Purchases", "1,250"); // wrong amount
  await fill("cr.2", "12", "Returns outwards", "100"); // wrong side
  await fill("dr.1", "31", "Balance c/d", "1 350"); // follows from those
  await fill("cr2.0", "1 April", "Balance b/d", "1350");
  await expect(page.locator('[data-total="dr.a"]')).toHaveText("2,250");
  await expect(page.locator('[data-total="cr.a"]')).toHaveText("2,250");

  // nothing sticks out sideways on a phone
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.locator('[data-box="a/l"]').screenshot({ path: info.outputPath("layout-phone.png") });

  await submitWithBlanks(page);
  await expect(page.getByTestId("question-score")).toHaveText("3/7");
  const result = page.getByTestId("layout-result").first();
  await expect(result.getByText("own figure")).toHaveCount(2);
  await expect(result.getByText("This belongs on the other side.")).toBeVisible();
  await expect(result.getByText("Check the amount.")).toBeVisible();
  await expect(result.getByText("Correct layout")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await result.screenshot({ path: info.outputPath("layout-result-phone.png") });
});

test("a journal by keyboard: Enter moves on and never submits", async ({ page }, info) => {
  await signIn(page);
  await page.goto(fixture.url);
  await expect(async () => {
    await cell(page, "a/l", "dr.4.a").fill("5");
    await expect(page.locator('[data-total="dr.a"]')).toHaveText("5", { timeout: 1000 });
  }).toPass();
  await cell(page, "a/l", "dr.4.a").fill("");
  await cell(page, "b/l", "one.0.d").focus();
  await page.keyboard.type("Irrecoverable debts");
  await page.keyboard.press("Enter");
  await page.keyboard.type("75");
  await page.keyboard.press("Enter"); // the credit cell
  await page.keyboard.press("Enter"); // the next row
  await page.keyboard.type("Tessa");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await page.keyboard.type("75");
  await page.keyboard.press("Enter"); // the last cell: nothing happens
  await expect(page).toHaveURL(new RegExp(fixture.url));
  await expect(cell(page, "b/l", "one.0.dr")).toHaveValue("75");
  await expect(cell(page, "b/l", "one.1.cr")).toHaveValue("75");
  await page.locator('[data-testid="question-1"]').screenshot({ path: info.outputPath("layout-desktop.png") });
  await submitWithBlanks(page);
  await expect(page.getByTestId("question-score")).toHaveText("2/7");
});
