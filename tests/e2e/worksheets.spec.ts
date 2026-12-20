import { expect, test, type Page } from "@playwright/test";
import { canonicalAnswer } from "@/features/marking/check";
import type { AnswerSpec } from "@/features/marking/types";
import { adminClient, FREE_USER, getTestUserId, resetSubmitLimit, signIn } from "./helpers";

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

async function totalXp(): Promise<number> {
  const { data, error } = await adminClient().from("profiles").select("total_xp").eq("id", await getTestUserId()).single();
  expect(error).toBeNull();
  return data!.total_xp as number;
}

/** Submits, confirming if some boxes are blank, and waits for the results page. */
async function submit(page: Page) {
  await resetSubmitLimit();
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

    // pick: catalogue → topic → Choose myself → worksheet
    await signIn(page);
    await page.locator(`a[href="/practice/topics/maths-b/${paper}/sets"]`).click();
    await expect(page).toHaveURL(new RegExp(`/practice/topics/maths-b/${paper}/sets$`));
    await expect(page.getByTestId("guided")).toBeVisible();
    await page.getByRole("link", { name: "Choose myself" }).click();
    await expect(page).toHaveURL(/\?mode=choose$/);
    await page.getByTestId(`worksheet-${worksheetId}`).click();
    await expect(page).toHaveURL(new RegExp(`/practice/worksheets/${worksheetId}$`));
    await expect(page.getByTestId("question-1")).toBeVisible();

    // solve: correct answers in the Venn regions and plain boxes, the rest blank
    const filled = await fillAnswers(page, questions);
    const xpBefore = await totalXp();
    await submit(page);

    // results: the boxes we answered are marked correct, with mark schemes to open
    const [awarded, available] = (await page.getByTestId("attempt-score").innerText()).split("/").map(Number);
    expect(awarded).toBeGreaterThan(0);
    expect(awarded).toBeLessThanOrEqual(available);
    expect(await page.locator('[data-testid="box-result"][data-correct="true"]').count()).toBeGreaterThanOrEqual(filled);
    await expect(page.getByText("Mark scheme and explanation").first()).toBeVisible();
    // a first try earns 10 XP + 1 per 10% (G-2)
    const earned = 10 + Math.floor((100 * awarded) / available / 10);
    expect(await totalXp()).toBe(xpBefore + earned);
    // GM-4: the results page shows the XP earned, the streak and the daily goal
    await expect(page.getByTestId("xp-earned")).toHaveText(`+${earned} XP`);
    await expect(page.getByTestId("results-streak")).toContainText("1");
    await expect(page.getByTestId("results-daily-goal")).toBeVisible();
    // GM-3: the navbar ring shows today's XP against the goal
    await expect(page.getByTestId("daily-goal-ring").first()).toHaveAttribute("aria-label", /XP today/);

    // try again with everything blank: best stays, latest drops
    await page.getByRole("link", { name: "Try again" }).click();
    await expect(page).toHaveURL(new RegExp(`/practice/worksheets/${worksheetId}$`));
    await submit(page);
    await expect(page.getByTestId("attempt-score")).toHaveText(`0/${available}`);
    await expect(page.getByTestId("best-latest")).toHaveText(`Best ${awarded}/${available} · latest 0/${available} · 2 tries`);
    await expect(page.getByTestId("xp-earned")).toHaveText("+0 XP");
    // a worse retry earns nothing
    expect(await totalXp()).toBe(xpBefore + 10 + Math.floor((100 * awarded) / available / 10));

    // the topic page shows the progress
    await page.getByRole("link", { name: "Back to topic" }).click();
    await page.getByRole("link", { name: "Choose myself" }).click();
    await expect(page.getByTestId(`worksheet-${worksheetId}`)).toHaveAttribute("data-tries", "2");

    // GM-1: the student is on the leaderboard as "You", highlighted
    await page.goto("/leaderboard");
    await expect(page.getByTestId("leaderboard-me")).toContainText("You");
    await expect(page.getByTestId("leaderboard-me")).toHaveAttribute("aria-current", "true");

    expect(pageErrors.filter((e) => /hydrat|cannot be a descendant|cannot contain a nested/i.test(e))).toEqual([]);
  });
}

test("guided practice starts on Easy, moves up after 3 strong sets and serves Medium", async ({ page }) => {
  const admin = adminClient();
  const userId = await getTestUserId();
  // a clean slate on Paper 2 Sets, then three first tries at 80% on Easy
  const { data: sheets, error } = await admin
    .from("practice_worksheets")
    .select("id, difficulty, number, marks")
    .like("id", "maths-b-p2-sets-%")
    .eq("active", true)
    .order("number");
  expect(error).toBeNull();
  const ids = sheets!.map((w) => w.id as string);
  expect((await admin.from("practice_attempts").delete().eq("user_id", userId).in("worksheet_id", ids)).error).toBeNull();

  await signIn(page, "/practice/topics/maths-b/2/sets");
  await expect(page.getByTestId("guided-level")).toHaveText("Easy");
  await expect(page.getByTestId("guided-start")).toHaveAttribute("href", "/practice/worksheets/maths-b-p2-sets-easy-01");

  const easy = sheets!.filter((w) => w.difficulty === "easy").slice(0, 3);
  for (const [i, w] of easy.entries()) {
    const { error: insertError } = await admin.from("practice_attempts").insert({
      user_id: userId,
      worksheet_id: w.id,
      responses: {},
      result: { questions: [] },
      question_hashes: {},
      awarded: Math.ceil(0.8 * w.marks),
      available: w.marks,
      submitted_at: new Date(Date.now() - (3 - i) * 60_000).toISOString()
    });
    expect(insertError).toBeNull();
  }
  await page.reload();
  await expect(page.getByTestId("guided-level")).toHaveText("Medium");
  await expect(page.getByTestId("guided-start")).toHaveAttribute("href", "/practice/worksheets/maths-b-p2-sets-medium-01");

  await page.goto("/practice");
  await expect(page.locator('a[href="/practice/topics/maths-b/2/sets"]').getByTestId("topic-level")).toHaveText("Medium");
  // GM-5: shown as a Medium crown
  await expect(page.locator('a[href="/practice/topics/maths-b/2/sets"]').getByTestId("topic-level")).toHaveAttribute("data-crown", "medium");

  // the profile's Progress tab shows the topic and its level (L-1)
  await page.goto("/profile?tab=progress");
  await expect(page.getByTestId("topic-progress").locator('a[href="/practice/topics/maths-b/2/sets"]')).toContainText("Medium");
});

test("a worksheet page doesn't send the mark scheme to students", async ({ page }) => {
  await signIn(page);
  const { worksheetId } = await worksheetWithVenn(1);
  await page.goto(`/practice/worksheets/${worksheetId}`);
  await expect(page.getByTestId("question-1")).toBeVisible();
  // mark-scheme lines start "B1 for", "M1 for", "A1 for"; none may be in the HTML or RSC payload
  expect(await page.content()).not.toMatch(/\b[BMA][12] for\b/);
});

test("switching between Guided and Choose myself is instant (no server request)", async ({ page }) => {
  await signIn(page, "/practice/topics/maths-b/1/sets");
  await expect(page.getByTestId("guided")).toBeVisible();
  const requests: string[] = [];
  page.on("request", (r) => requests.push(r.url()));

  await page.getByRole("link", { name: "Choose myself" }).click();
  await expect(page).toHaveURL(/\?mode=choose$/);
  await expect(page.getByTestId("guided")).toBeHidden();
  await page.getByRole("link", { name: "Guided" }).click();
  await expect(page).toHaveURL(/\/sets$/);
  await expect(page.getByTestId("guided")).toBeVisible();
  expect(requests.filter((u) => u.includes("/practice/topics/"))).toEqual([]);

  // the router knows the tab's URL: its next commit (here a refresh, like the navbar's after
  // sign-in) keeps ?mode=choose instead of writing the old URL back
  await page.getByRole("link", { name: "Choose myself" }).click();
  await expect(page).toHaveURL(/\?mode=choose$/);
  const refreshed = page.waitForResponse((r) => r.url().includes("/practice/topics/maths-b/1/sets?mode=choose") && r.request().headers()["rsc"] === "1");
  await page.evaluate(() => (window as unknown as { next: { router: { refresh: () => void } } }).next.router.refresh());
  await refreshed;
  await expect(page).toHaveURL(/\?mode=choose$/);
  await expect(page.getByTestId("guided")).toBeHidden();

  // a reload keeps the chosen tab
  await page.reload();
  await expect(page.getByRole("link", { name: "Choose myself" })).toHaveAttribute("aria-current", "page");
});

test("the Free plan has every Easy set; Guided mode, Medium and Hard are locked", async ({ page }) => {
  await signIn(page, "/practice/topics/maths-b/2/sets", FREE_USER);
  // opens on Choose myself, with the plan note and locked Medium/Hard tiles
  await expect(page.getByRole("link", { name: "Choose myself" })).toHaveAttribute("aria-current", "page");
  await expect(page.getByTestId("free-plan-note")).toBeVisible();
  await expect(page.getByTestId("worksheet-maths-b-p2-sets-easy-01")).toHaveAttribute("href", "/practice/worksheets/maths-b-p2-sets-easy-01");
  await expect(page.getByTestId("worksheet-maths-b-p2-sets-medium-01")).toHaveAttribute("data-locked", "true");
  await expect(page.getByTestId("worksheet-maths-b-p2-sets-hard-01")).toHaveAttribute("href", "/pricing");

  // Guided shows the plans instead of the path
  await page.getByRole("link", { name: "Guided" }).click();
  await expect(page.getByTestId("guided-locked")).toBeVisible();
  await expect(page.getByTestId("guided")).toHaveCount(0);

  // a Medium set opened directly is locked; an Easy set opens
  await page.goto("/practice/worksheets/maths-b-p2-sets-medium-01");
  await expect(page.getByTestId("worksheet-locked")).toBeVisible();
  await expect(page.getByTestId("question-1")).toHaveCount(0);
  await page.goto("/practice/worksheets/maths-b-p2-sets-easy-01");
  await expect(page.getByTestId("question-1")).toBeVisible();
});

test("a student picks a daily goal on their profile (GM-3)", async ({ page }) => {
  await signIn(page, "/profile");
  const card = page.getByTestId("daily-goal-card");
  await expect(card).toContainText("XP today");
  await expect(card.getByRole("button", { name: /^Regular/ })).toHaveAttribute("aria-pressed", "true");
  await card.getByRole("button", { name: /^Serious/ }).click();
  await expect(card.getByRole("button", { name: /^Serious/ })).toHaveAttribute("aria-pressed", "true");
  await expect(card).toContainText("/ 50 XP today");
  await card.getByRole("button", { name: /^Regular/ }).click();
  await expect(card.getByRole("button", { name: /^Regular/ })).toHaveAttribute("aria-pressed", "true");
});
