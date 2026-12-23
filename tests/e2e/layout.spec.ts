import { expect, test, type Page } from "@playwright/test";
import withAdjustments from "../../content/accounting/templates/p2/income-statement/with-adjustments";
import { generateQuestion, type QuestionContent } from "@/features/content/template";
import { canonicalLayout } from "@/features/marking/answers/layout";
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
// a real one: gross profit given, expenses to name, total and profit for the year to work out
const statement = generateQuestion(withAdjustments, { seed: 3, difficulty: "medium" }).content;
const statementFixture = fixtureWorksheet("e2e-layout-statement", statement);

test.beforeAll(async () => {
  await fixture.setup();
  await statementFixture.setup();
});
test.afterAll(async () => {
  await fixture.clear();
  await statementFixture.clear();
});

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

test("an income statement on a phone: a wrong expense followed through, and one entered twice", async ({ page }, info) => {
  const problems: string[] = [];
  // the dev overlay's "1 Issue": React's development build wants eval(), which our CSP blocks. Not in production, and not the layout
  const devOnly = "eval() is not supported in this environment";
  page.on("console", (m) => (m.type() === "error" && !m.text().startsWith(devOnly) ? problems.push(m.text()) : undefined));
  page.on("pageerror", (e) => problems.push(String(e)));
  await page.setViewportSize({ width: 390, height: 844 });
  await signIn(page);
  await page.goto(statementFixture.url);
  const spec = statement.parts[0].boxes[0].answer as LayoutSpec;
  const right = canonicalLayout(spec);
  const box = `${statement.parts[0].id}/${statement.parts[0].boxes[0].id}`;
  const money = (key: string) => Number(right[key].replace(/[,()]/g, ""));
  // the first expense 100 too low, and the third one entered twice
  const total = String(money("x.a") - 100 + money("exp.2.a"));
  const typed: Record<string, string> = {
    ...right,
    "exp.0.a": String(money("exp.0.a") - 100),
    "exp.5.d": right["exp.2.d"],
    "exp.5.a": right["exp.2.a"],
    "x.a": total,
    "n.a": String(money("n.a") + 100 - money("exp.2.a"))
  };
  const [first] = Object.keys(typed);
  await expect(async () => {
    await cell(page, box, first).fill("");
    await cell(page, box, first).fill(typed[first]);
    await page.waitForTimeout(300);
    await expect(cell(page, box, first)).toHaveValue(typed[first], { timeout: 500 });
  }).toPass();
  for (const [key, value] of Object.entries(typed)) await cell(page, box, key).fill(value);
  await statementFixture.submit(page);

  const available = spec.marks.reduce((sum, m) => sum + m.marks, 0);
  await expect(page.getByTestId("question-score")).toHaveText(`${available - 2}/${available}`);
  const result = page.getByTestId("layout-result").first();
  await expect(result.getByText("This is entered twice, so it can't be marked.")).toHaveCount(2);
  await expect(result.getByText("own figure")).toHaveCount(2);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  // tall enough that the sticky header isn't in the picture
  await page.setViewportSize({ width: 390, height: 4000 });
  await result.screenshot({ path: info.outputPath("income-statement-phone.png"), style: "nextjs-portal { display: none }" });
  expect(problems).toEqual([]);
});
