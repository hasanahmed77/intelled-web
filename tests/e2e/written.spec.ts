import { expect, test } from "@playwright/test";
import { answerKey, publicContent } from "@/features/content/publish";
import type { QuestionContent } from "@/features/content/template";
import { adminClient, resetSubmitLimit, signIn } from "./helpers";

// M-12: a written ("explain") answer marked point by point. E2E runs without an
// OpenAI key, so points the rules can't decide show as "couldn't be checked".

const SUBJECT = "e2e-written";
const WORKSHEET = `${SUBJECT}-p1-heating-easy-01`;
const QUESTION = `${WORKSHEET}-q01`;

const content: QuestionContent = {
  stem: "A sealed container of gas is heated.",
  parts: [
    {
      id: "a",
      label: "",
      stem: "Explain why the pressure of the gas increases.",
      boxes: [
        {
          id: "x",
          answer: {
            type: "written",
            points: [
              { id: "faster", text: "the particles move faster", accept: [["particle*|molecule*", "faster|speed up"]] },
              { id: "collisions", text: "they collide with the walls more often", accept: [["collid*|collision*|hit*", "more often|more frequent*"]] },
              { id: "pressure", text: "so the pressure increases", accept: [["pressure", "increase*|rise*"]] }
            ],
            modelAnswer: "The particles move faster. They collide with the walls more often. So the pressure increases."
          }
        }
      ],
      rule: { kind: "points", box: "x", marks: 3 },
      markScheme: ["B1 particles move faster", "B1 more frequent collisions", "B1 pressure increases"],
      explanation: "Heating gives the particles more kinetic energy, so they hit the walls more often and the pressure rises."
    }
  ]
};

async function clearFixture() {
  const admin = adminClient();
  await admin.from("practice_attempts").delete().eq("worksheet_id", WORKSHEET);
  await admin.from("practice_answer_keys").delete().eq("question_id", QUESTION);
  await admin.from("practice_questions").delete().eq("id", QUESTION);
  await admin.from("practice_worksheets").delete().eq("id", WORKSHEET);
  await admin.from("practice_topics").delete().eq("subject_id", SUBJECT);
  await admin.from("practice_papers").delete().eq("subject_id", SUBJECT);
  await admin.from("practice_subjects").delete().eq("id", SUBJECT);
}

test.beforeAll(async () => {
  await clearFixture();
  const admin = adminClient();
  const insert = async (table: string, row: Record<string, unknown>) => {
    const { error } = await admin.from(table).insert(row);
    if (error) throw new Error(`${table}: ${error.message}`);
  };
  await insert("practice_subjects", { id: SUBJECT, name: "Written answers (e2e)", qualification: "Test", code: "E2E" });
  await insert("practice_papers", { subject_id: SUBJECT, paper: 1, name: "Paper 1", questions_per_worksheet: 1 });
  await insert("practice_topics", { subject_id: SUBJECT, id: "heating", label: "Heating gases", section: 1, spec_refs: ["1"], papers: [1], sort_order: 1 });
  await insert("practice_worksheets", {
    id: WORKSHEET, subject_id: SUBJECT, paper: 1, topic_id: "heating", difficulty: "easy", number: 1, marks: 3, content_hash: "e2e"
  });
  await insert("practice_questions", {
    id: QUESTION, worksheet_id: WORKSHEET, position: 1, template_id: "e2e-written", seed: 1, marks: 3,
    content: publicContent(content), content_hash: "e2e"
  });
  await insert("practice_answer_keys", { question_id: QUESTION, key: answerKey(content) });
});

test.afterAll(clearFixture);

test("a written answer is marked point by point (rules only without an OpenAI key)", async ({ page }) => {
  await signIn(page);
  await page.goto(`/practice/worksheets/${WORKSHEET}`);
  const box = page.locator(`[id="${QUESTION}-a-x"]`);
  await expect(box).toBeVisible();
  // one point met by the rules, one plainly missing, one close but in another sentence (unsure)
  await box.fill("The molecules speed up when heated. This changes the pressure inside the container.");

  await resetSubmitLimit();
  await page.getByRole("button", { name: "Submit for marking" }).click();
  await expect(page).toHaveURL(/\/practice\/attempts\/[0-9a-f-]{36}$/);
  await expect(page.getByTestId("question-score")).toHaveText("1/3");

  const points = page.getByTestId("written-point");
  await expect(points).toHaveCount(3);
  await expect(points.nth(0)).toHaveAttribute("data-met", "true");
  await expect(points.nth(1)).toHaveAttribute("data-met", "false");
  await expect(points.nth(2)).toContainText("couldn't be checked");
  await expect(page.getByText("Model answer")).toBeVisible();
});
