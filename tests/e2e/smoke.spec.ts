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
    await expect(page.getByTestId("plan-paid")).toBeVisible();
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
    await page.goto("/practice?subject=maths-b");
    await expect(page.getByTestId("subject-maths-b")).toBeVisible();
    for (const paper of [1, 2]) await expect(page.locator(`a[href="/practice/topics/maths-b/${paper}/sets"]`)).toBeVisible();
    // one row per topic (not one per paper), and the search narrows the list
    await expect(page.getByText("Sets and Venn diagrams", { exact: true })).toHaveCount(1);
    await page.getByTestId("topic-search").fill("vect");
    await expect(page.locator('a[href="/practice/topics/maths-b/1/sets"]')).toHaveCount(0);
    await expect(page.locator('a[href="/practice/topics/maths-b/1/vectors"]')).toBeVisible();
  });

  test("only maths is shown; a hidden subject's pages aren't there", async ({ page }) => {
    await signIn(page);
    await expect(page.getByTestId("subject-tab-physics")).toHaveCount(0);
    const { data } = await adminClient().from("practice_worksheets").select("id, paper, topic_id").eq("subject_id", "physics").eq("active", true).limit(1);
    test.skip(!data?.length, "no Physics published locally");
    for (const path of [`/practice/worksheets/${data![0].id}`, `/practice/topics/physics/${data![0].paper}/${data![0].topic_id}`]) {
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1, name: 'Page not found' }), path).toBeVisible();
      await expect(page.getByRole("button", { name: "Submit for marking" })).toHaveCount(0);
    }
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

  test("old sets are a read-only archive, listed on the profile (L-1)", async ({ page }) => {
    const admin = adminClient();
    const userId = await getTestUserId();
    await admin.from("worksheets").delete().eq("user_id", userId).like("title", "Archive test%");
    const insertSet = async (title: string, source: "ai" | "static") => {
      const { data, error } = await admin
        .from("worksheets")
        .insert({
          user_id: userId, title, topic: "fractions", difficulty: "easy", language: "english", source,
          questions: [{ id: "q1", prompt: "What is 1/2 + 1/4?", order: 1 }]
        })
        .select("id")
        .single();
      expect(error).toBeNull();
      return data!.id as string;
    };
    const unsubmitted = await insertSet("Archive test unsubmitted", "ai");
    const submitted = await insertSet("Archive test submitted", "static");
    const { error } = await admin.from("worksheet_attempts").insert({
      user_id: userId, worksheet_id: submitted, score: 0, difficulty_used: "easy",
      answers: [{ index: 1, userAnswer: "1/6", isCorrect: false, feedback: "Add the fractions.", correctAnswer: "3/4" }]
    });
    expect(error).toBeNull();

    await signIn(page);
    await page.goto(`/practice/${unsubmitted}`);
    await expect(page.getByTestId("archived-notice")).toContainText("can't be submitted");
    await expect(page.getByRole("button", { name: /submit|evaluate/i })).toHaveCount(0);
    await expect(page.getByRole("textbox")).toHaveCount(0);

    await page.goto(`/practice/${submitted}`);
    await expect(page.getByTestId("archived-score")).toHaveText("0%");
    await expect(page.getByTestId("archived-question")).toContainText("Incorrect");
    await expect(page.getByTestId("archived-question")).toContainText("Add the fractions.");

    await page.getByRole("link", { name: "← Archived sets" }).click();
    await expect(page).toHaveURL(/\/profile\?tab=sets$/);
    await expect(page.getByRole("link", { name: /Archive Test Submitted/i })).toContainText("Submitted");
    await expect(page.getByRole("link", { name: /Archive Test Unsubmitted/i })).toContainText("Not submitted");
  });
});

test("sign-up needs the Terms and Privacy Policy ticked", async ({ page }) => {
  await page.goto("/auth/sign-up");
  const create = page.getByRole("button", { name: "Create account" });
  const google = page.getByRole("button", { name: "Continue with Google" });
  await expect(create).toBeDisabled();
  await expect(google).toBeDisabled();
  await expect(page.getByRole("main").getByRole("link", { name: "Terms" })).toHaveAttribute("href", "/terms");
  await page.locator('input[name="agreeTerms"]').check();
  await expect(create).toBeEnabled();
  await expect(google).toBeEnabled();
});
