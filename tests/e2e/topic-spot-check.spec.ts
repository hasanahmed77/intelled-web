import { expect, test } from "@playwright/test";
import { adminClient, getTestUserId, resetSubmitLimit, signIn } from "./helpers";

/**
 * Spot check for published topics (AU-6; a content-sprint exit check): for each
 * topic in the local database, guided practice serves an Easy worksheet that
 * renders every question with its boxes, and a blank submission is marked 0.
 *
 * SPOT_TOPIC="<subject>/<paper>/<topic>" limits it to one topic (content:pipeline sets it).
 */
test("published topics: a guided worksheet renders and marks", async ({ page }) => {
  test.setTimeout(60_000 + 30_000 * 40);
  const admin = adminClient();
  const only = process.env.SPOT_TOPIC;
  const [{ data: worksheets, error }, { data: papers }] = await Promise.all([
    admin.from("practice_worksheets").select("subject_id, paper, topic_id").eq("active", true),
    admin.from("practice_papers").select("subject_id, paper, questions_per_worksheet")
  ]);
  expect(error).toBeNull();
  const topics = [...new Set((worksheets ?? []).map((w) => `${w.subject_id}/${w.paper}/${w.topic_id}`))]
    .filter((t) => !only || t === only)
    .sort();
  expect(topics.length, only ? `${only} isn't published locally` : "no published topics").toBeGreaterThan(0);

  // start each topic from no attempts, so guided practice serves Easy set 1
  const userId = await getTestUserId();
  await signIn(page);

  for (const key of topics) {
    await test.step(key, async () => {
      const [subject, paper, topic] = key.split("/");
      const ids = (worksheets ?? []).filter((w) => w.subject_id === subject && String(w.paper) === paper && w.topic_id === topic);
      expect(ids.length).toBeGreaterThan(0);
      await admin.from("practice_attempts").delete().eq("user_id", userId).like("worksheet_id", `${subject}-p${paper}-${topic}-%`);
      const perWorksheet = papers?.find((p) => p.subject_id === subject && String(p.paper) === paper)?.questions_per_worksheet;

      await page.goto(`/practice/topics/${subject}/${paper}/${topic}`);
      await expect(page.getByTestId("guided-level")).toHaveText("Easy");
      await page.getByTestId("guided-start").click();
      await expect(page).toHaveURL(/\/practice\/worksheets\//);

      const questions = page.locator('[data-testid^="question-"]');
      await expect(questions.first()).toBeVisible();
      if (perWorksheet) await expect(questions).toHaveCount(perWorksheet);
      // every part has something to answer in
      const parts = page.locator('[data-testid^="part-"]');
      const partCount = await parts.count();
      for (let i = 0; i < partCount; i += 1) {
        await expect(parts.nth(i).locator('input, textarea, math-field, button, select, [role="textbox"]').first()).toBeAttached();
      }

      await resetSubmitLimit();
      await page.getByRole("button", { name: "Submit for marking" }).click();
      await page.getByRole("button", { name: "Submit anyway" }).click();
      await expect(page).toHaveURL(/\/practice\/attempts\/[0-9a-f-]{36}$/);
      await expect(page.getByTestId("attempt-score")).toHaveText(/^0\/\d+$/);
    });
  }
});
