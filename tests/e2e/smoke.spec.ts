import { expect, test, type Locator } from "@playwright/test";
import { adminClient, getTestUserId, signIn } from "./helpers";

/** Selects the first option that has a value and isn't disabled. */
async function selectFirstAvailable(select: Locator) {
  await expect(select).toBeEnabled();
  const value = await select.evaluate((el: HTMLSelectElement) => {
    const option = [...el.options].find((o) => o.value && !o.disabled);
    return option?.value ?? null;
  });
  expect(value, "no available option").not.toBeNull();
  await select.selectOption(value!);
}

test.describe("public pages", () => {
  for (const path of ["/", "/pricing", "/leaderboard", "/about", "/contact", "/privacy", "/terms"]) {
    test(`${path} loads`, async ({ page }) => {
      const response = await page.goto(path);
      expect(response?.status()).toBeLessThan(400);
      await expect(page.locator("body")).not.toContainText("Application error");
    });
  }

  test("pricing shows no AI plans", async ({ page }) => {
    await page.goto("/pricing");
    await expect(page.getByText("Curated Only")).toBeVisible();
    await expect(page.getByText("AI Only")).toHaveCount(0);
    await expect(page.getByText("AI sets used")).toHaveCount(0);
  });

  test("navigation has no AI Practice link", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("link", { name: "AI Practice" })).toHaveCount(0);
  });
});

test.describe("protected pages", () => {
  test("practice sends signed-out visitors to sign in", async ({ page }) => {
    await page.goto("/practice");
    await expect(page).toHaveURL(/\/auth\/sign-in/);
  });

  test("old AI practice links redirect to practice", async ({ page }) => {
    await signIn(page);
    await page.goto("/ai-practice");
    await expect(page).toHaveURL(/\/practice$/);
  });
});

test.describe("curated practice", () => {
  test("create a set, submit answers, see marks and profile history", async ({ page }) => {
    await signIn(page);

    await page.locator('select[name="educationType"]').selectOption({ label: "O Level" });
    await selectFirstAvailable(page.locator('select[name="subject"]'));
    await selectFirstAvailable(page.locator('select[name="topic"]'));
    await page.locator('select[name="difficulty"]').selectOption("easy");
    await page.getByRole("button", { name: "Go!" }).click();

    await expect(page).toHaveURL(/\/practice\/[0-9a-f-]{36}$/);
    const worksheetId = page.url().split("/").pop()!;

    // Answer question 1 correctly (from the stored key) and the rest wrongly.
    const { data: key, error } = await adminClient()
      .from("worksheet_answer_keys")
      .select("questions")
      .eq("worksheet_id", worksheetId)
      .single();
    expect(error).toBeNull();
    const answers = key!.questions as { order: number; correctAnswer: string }[];
    const sorted = [...answers].sort((a, b) => a.order - b.order);

    const inputs = page.getByPlaceholder("Your answer");
    await expect(inputs).toHaveCount(sorted.length);
    for (let i = 0; i < sorted.length; i += 1) {
      await inputs.nth(i).fill(i === 0 ? sorted[0].correctAnswer : "wrong answer");
    }

    await page.getByRole("button", { name: "Evaluate" }).click();

    const expectedScore = Math.round((1 / sorted.length) * 100);
    await expect(page.getByText(`Score: ${expectedScore}%`)).toBeVisible();
    await expect(page.getByText("Correct", { exact: true })).toHaveCount(1);
    await expect(page.getByText("Needs work")).toHaveCount(sorted.length - 1);
    await expect(page.getByText("Submitted")).toBeVisible();

    await page.goto("/profile");
    await expect(page.locator("body")).not.toContainText("Application error");
    await page.getByRole("button", { name: /Problem Sets/ }).click();
    await expect(page.locator(`a[href="/practice/${worksheetId}"]`)).toBeVisible();

    // Navbar: streak of 1 day after today's submission, and notifications open.
    const header = page.locator("header");
    await expect(header.getByLabel("Open profile")).toBeVisible();
    await expect(header.getByLabel("Open profile").locator("xpath=following-sibling::span[1]")).toHaveText("1");
    await header.getByRole("button", { name: "Open notifications" }).click();
    await expect(header.getByText("Notifications", { exact: true })).toBeVisible();
    await header.getByRole("button", { name: "Close notifications" }).click();
    await expect(header.getByText("Notifications", { exact: true })).toHaveCount(0);
  });

  test("student-facing pages don't mention AI", async ({ page }) => {
    // /privacy and /terms are legal text the owner updates separately.
    const mentionsAI = /\bAI\b/;
    for (const path of ["/", "/about", "/pricing", "/leaderboard"]) {
      await page.goto(path);
      expect(await page.locator("main").innerText(), path).not.toMatch(mentionsAI);
    }

    await signIn(page);
    expect(await page.locator("main").innerText(), "/practice").not.toMatch(mentionsAI);
    for (const tab of ["overview", "progress", "badges", "sets", "subscription"]) {
      await page.goto(`/profile?tab=${tab}`);
      await expect(page.locator("main")).not.toContainText("Application error");
      expect(await page.locator("main").innerText(), `/profile?tab=${tab}`).not.toMatch(mentionsAI);
    }
  });

  test("an old unsubmitted AI set opens read-only", async ({ page }) => {
    const userId = await getTestUserId();
    const { data, error } = await adminClient()
      .from("worksheets")
      .insert({
        user_id: userId,
        title: "Old AI set",
        topic: "fractions",
        difficulty: "easy",
        language: "english",
        source: "ai",
        questions: [{ id: "q1", prompt: "What is 1/2 + 1/4?", order: 1 }]
      })
      .select("id")
      .single();
    expect(error).toBeNull();

    await signIn(page);
    await page.goto(`/practice/${data!.id}`);
    await expect(page.getByText("AI practice has been retired")).toBeVisible();
    await expect(page.getByRole("button", { name: "Evaluate" })).toHaveCount(0);
  });
});
