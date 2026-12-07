import { expect, test } from "@playwright/test";
import { ADMIN_USER, adminClient, getTestUserId, signIn } from "./helpers";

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

  test("an admin sees the Admin link straight after signing in, without a reload", async ({ page }) => {
    await signIn(page, "/practice", ADMIN_USER);
    await expect(page.getByRole("navigation").getByRole("link", { name: "Admin" })).toBeVisible();
  });

  test("a student doesn't see the Admin link", async ({ page }) => {
    await signIn(page);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("link", { name: "Admin" })).toHaveCount(0);
  });

  test("old AI practice links redirect to practice", async ({ page }) => {
    await signIn(page);
    await page.goto("/ai-practice");
    await expect(page).toHaveURL(/\/practice$/);
  });
});

test.describe("practice", () => {
  test("the navbar's notifications open and close", async ({ page }) => {
    await signIn(page);
    const header = page.locator("header");
    await expect(header.getByLabel("Open profile")).toBeVisible();
    await header.getByRole("button", { name: "Open notifications" }).click();
    await expect(header.getByText("Notifications", { exact: true })).toBeVisible();
    await header.getByRole("button", { name: "Close notifications" }).click();
    await expect(header.getByText("Notifications", { exact: true })).toHaveCount(0);
  });

  test("the catalogue lists Maths B Sets on both papers", async ({ page }) => {
    await signIn(page);
    await expect(page.getByTestId("subject-maths-b")).toBeVisible();
    for (const paper of [1, 2]) await expect(page.locator(`a[href="/practice/topics/maths-b/${paper}/sets"]`)).toBeVisible();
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
