import { expect, test } from "@playwright/test";
import { adminClient, signIn } from "./helpers";

/**
 * A Level subjects in the catalogue: tabs grouped by qualification, and a unit's
 * short label ("P1", "S1") on its paper button instead of "P<n>".
 * Runs once an IAL Maths topic is published locally.
 */
test("the catalogue groups subjects by qualification and labels A Level units", async ({ page }) => {
  const { data } = await adminClient()
    .from("practice_worksheets")
    .select("topic_id")
    .eq("subject_id", "ial-maths")
    .eq("paper", 1)
    .eq("active", true)
    .limit(1);
  test.skip(!data?.length, "no IAL Maths P1 topic published locally");
  const topic = data![0].topic_id;

  await signIn(page);
  await page.goto("/practice?subject=ial-maths");
  const subjects = page.getByRole("navigation", { name: "Subjects" });
  await expect(subjects.getByText("International A Level")).toBeVisible();
  await expect(page.getByTestId("subject-tab-ial-maths")).toBeVisible();

  const link = page.getByTestId("subject-ial-maths").locator(`a[href="/practice/topics/ial-maths/1/${topic}"]`);
  await expect(link).toBeVisible();
  await expect(link).toContainText("P1");
});
