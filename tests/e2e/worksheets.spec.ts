import { expect, test, type Page } from "@playwright/test";
import { canonicalAnswer } from "@/features/marking/check";
import type { AnswerSpec } from "@/features/marking/types";
import { adminClient, getTestUserId, signIn } from "./helpers";

type PublicBox = { id: string; shape: { type: string } };
type PublicPart = { id: string; boxes: PublicBox[] };
type KeyBox = { id: string; answer: AnswerSpec };
type KeyPart = { id: string; boxes: KeyBox[] };

/** Plain inputs we can type the answer into (MathLive, tuple and matrix boxes are left blank). */
const TYPED = new Set(["number", "exact", "set", "text"]);

/** A published Sets worksheet on this paper that has a Venn diagram to fill in. */
async function worksheetWithVenn(paper: number) {
  const admin = adminClient();
  const { data: questions, error } = await admin
    .from("practice_questions")
    .select("id, worksheet_id, position, content")
    .like("worksheet_id", `maths-b-p${paper}-sets-%`)
    .eq("active", true)
    .order("worksheet_id")
    .order("position");
  expect(error).toBeNull();
  const venn = questions!.find((q) =>
    (q.content as { parts: PublicPart[] }).parts.some((p) => p.boxes.some((b) => b.shape.type === "venn"))
  );
  expect(venn, `no Paper ${paper} Sets worksheet with a Venn question; run npm run content:publish`).toBeDefined();
  const sheet = questions!.filter((q) => q.worksheet_id === venn!.worksheet_id);
  const { data: keys, error: keyError } = await admin
    .from("practice_answer_keys")
    .select("question_id, key")
    .in("question_id", sheet.map((q) => q.id));
  expect(keyError).toBeNull();
  const keyOf = new Map(keys!.map((k) => [k.question_id as string, k.key as { parts: KeyPart[] }]));
  return {
    worksheetId: venn!.worksheet_id as string,
    questions: sheet.map((q) => ({ id: q.id as string, content: q.content as { parts: PublicPart[] }, key: keyOf.get(q.id)! }))
  };
}

/** Types the correct answer into every Venn region and plain box. Returns how many boxes were filled. */
async function fillAnswers(page: Page, questions: Awaited<ReturnType<typeof worksheetWithVenn>>["questions"]) {
  let filled = 0;
  let vennFilled = 0;
  for (const q of questions) {
    for (const part of q.content.parts) {
      const keyPart = q.key.parts.find((p) => p.id === part.id)!;
      for (const box of part.boxes) {
        const answer = canonicalAnswer(keyPart.boxes.find((b) => b.id === box.id)!.answer);
        const container = page.locator(`[data-box="${part.id}/${box.id}"]`).filter({ has: page.locator(`[id="${q.id}-${part.id}-${box.id}"]`) });
        if (box.shape.type === "venn") {
          for (const [region, value] of Object.entries(answer as Record<string, string>)) {
            await container.locator(`input[data-region="${region}"]`).fill(value);
          }
          vennFilled += 1;
          filled += 1;
        } else if (TYPED.has(box.shape.type)) {
          await page.locator(`[id="${q.id}-${part.id}-${box.id}"]`).fill(String(answer));
          filled += 1;
        }
      }
    }
  }
  expect(vennFilled).toBeGreaterThan(0);
  return filled;
}

/** Submits, confirming if some boxes are blank, and waits for the results page. */
async function submit(page: Page) {
  await page.getByRole("button", { name: "Submit for marking" }).click();
  // with blank boxes the form asks first; with none it submits straight away
  const anyway = page.getByRole("button", { name: "Submit anyway" });
  const results = /\/practice\/attempts\//;
  await expect(anyway.or(page.getByTestId("attempt-score"))).toBeVisible();
  if (!results.test(page.url()) && (await anyway.isVisible())) await anyway.click();
  await expect(page).toHaveURL(/\/practice\/attempts\/[0-9a-f-]{36}$/);
  await expect(page.getByTestId("attempt-score")).toBeVisible();
}

for (const paper of [1, 2]) {
  test(`Sets Paper ${paper}: pick a worksheet, fill in a Venn diagram, see results, try again`, async ({ page }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (e) => pageErrors.push(e.message));
    const { worksheetId, questions } = await worksheetWithVenn(paper);
    // start from no attempts on this worksheet, so the test can be repeated
    const { error } = await adminClient().from("practice_attempts").delete().eq("user_id", await getTestUserId()).eq("worksheet_id", worksheetId);
    expect(error).toBeNull();

    // pick: catalogue → topic → worksheet
    await signIn(page);
    await page.locator(`a[href="/practice/topics/maths-b/${paper}/sets"]`).click();
    await expect(page).toHaveURL(new RegExp(`/practice/topics/maths-b/${paper}/sets$`));
    await page.getByTestId(`worksheet-${worksheetId}`).click();
    await expect(page).toHaveURL(new RegExp(`/practice/worksheets/${worksheetId}$`));
    await expect(page.getByTestId("question-1")).toBeVisible();

    // solve: correct answers in the Venn regions and plain boxes, the rest blank
    const filled = await fillAnswers(page, questions);
    await submit(page);

    // results: the boxes we answered are marked correct, with mark schemes to open
    const [awarded, available] = (await page.getByTestId("attempt-score").innerText()).split("/").map(Number);
    expect(awarded).toBeGreaterThan(0);
    expect(awarded).toBeLessThanOrEqual(available);
    expect(await page.locator('[data-testid="box-result"][data-correct="true"]').count()).toBeGreaterThanOrEqual(filled);
    await expect(page.getByText("Mark scheme and explanation").first()).toBeVisible();

    // try again with everything blank: best stays, latest drops
    await page.getByRole("link", { name: "Try again" }).click();
    await expect(page).toHaveURL(new RegExp(`/practice/worksheets/${worksheetId}$`));
    await submit(page);
    await expect(page.getByTestId("attempt-score")).toHaveText(`0/${available}`);
    await expect(page.getByTestId("best-latest")).toHaveText(`Best ${awarded}/${available} · latest 0/${available} · 2 tries`);

    // the topic page shows the progress
    await page.getByRole("link", { name: "More worksheets" }).click();
    await expect(page.getByTestId(`worksheet-${worksheetId}`)).toContainText("2 tries");

    expect(pageErrors.filter((e) => /hydrat|cannot be a descendant|cannot contain a nested/i.test(e))).toEqual([]);
  });
}

test("a worksheet page doesn't send the mark scheme to students", async ({ page }) => {
  await signIn(page);
  const { worksheetId } = await worksheetWithVenn(1);
  await page.goto(`/practice/worksheets/${worksheetId}`);
  await expect(page.getByTestId("question-1")).toBeVisible();
  // mark-scheme lines start "B1 for", "M1 for", "A1 for"; none may be in the HTML or RSC payload
  expect(await page.content()).not.toMatch(/\b[BMA][12] for\b/);
});
