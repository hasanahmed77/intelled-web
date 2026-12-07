import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "@playwright/test";
import { ADMIN_USER, E2E_CONTENT_ROOT, signIn } from "./helpers";

const TEMPLATE = "mb1-sets-venn-three-sets";
const templateFile = join(E2E_CONTENT_ROOT, "content/maths-b/templates/p1/sets/venn-three-sets.ts");
const status = () => /status:\s*"(draft|approved)"/.exec(readFileSync(templateFile, "utf8"))?.[1];

test.describe("content review page", () => {
  test("students can't open it", async ({ page }) => {
    await signIn(page);
    await page.goto("/admin/review");
    await expect(page).toHaveURL(/127\.0\.0\.1:\d+\/$/);
  });

  test("an admin reviews samples, rejects with a note, then approves", async ({ page }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (e) => pageErrors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") pageErrors.push(m.text());
    });
    await signIn(page, "/admin/review", ADMIN_USER);
    await expect(page.getByRole("heading", { name: "Content review" })).toBeVisible();
    const summary = page.getByText(/\d+ of \d+ templates approved/);
    const [approved, total] = ((await summary.innerText()).match(/(\d+) of (\d+)/) ?? []).slice(1).map(Number);
    expect(approved).toBeLessThan(total);
    expect(status()).toBe("draft");

    await page.getByRole("link", { name: new RegExp(TEMPLATE) }).click();
    await expect(page.getByRole("heading", { name: TEMPLATE })).toBeVisible();
    // samples for both difficulties, each with a Venn answer diagram, mark scheme and explanation
    await expect(page.getByRole("heading", { name: "medium" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "hard" })).toBeVisible();
    await expect(page.getByTestId("question-preview")).toHaveCount(6);
    await expect(page.getByTestId("question-preview").first().locator("svg")).toHaveCount(1);
    await expect(page.getByText("Mark scheme").first()).toBeVisible();
    // maths is typeset (MathJax replaces \\( \\) with rendered output)
    await expect(page.locator("mjx-container").first()).toBeVisible();
    await expect(page.getByText("\\(", { exact: false })).toHaveCount(0);
    await page.screenshot({ path: "test-results/review-page.png", fullPage: false });
    expect(pageErrors.filter((e) => /hydrat|cannot be a descendant|cannot contain a nested/i.test(e))).toEqual([]);

    // rejecting needs a note
    await page.getByRole("button", { name: "Reject" }).click();
    await expect(page.getByText("Add a note saying what to fix when rejecting.")).toBeVisible();
    await page.getByLabel(/Note/).fill("Part (c) is too similar to part (b).");
    await page.getByRole("button", { name: "Reject" }).click();
    await expect(page.getByText("Saved: rejected.")).toBeVisible();
    await expect(page.getByTestId("review-history").first()).toContainText("rejected by e2e-admin@intelled.test: Part (c) is too similar");
    expect(status()).toBe("draft");

    await page.getByRole("button", { name: "Approve" }).click();
    await expect(page.getByText("Saved: approved.")).toBeVisible();
    await expect(page.getByText(`${approved + 1} of ${total} templates approved`)).toBeVisible();
    expect(status()).toBe("approved");
  });
});
