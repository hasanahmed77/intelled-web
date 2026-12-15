import { expect, type Page } from "@playwright/test";
import { answerKey, publicContent } from "@/features/content/publish";
import type { QuestionContent } from "@/features/content/template";
import { adminClient, resetSubmitLimit } from "./helpers";

/**
 * A one-question worksheet inserted with the service role, for testing an answer input
 * end to end without publishing content. `setup` inserts it (clearing any old copy) and
 * `clear` removes it; call them from beforeAll / afterAll.
 */
export function fixtureWorksheet(subject: string, content: QuestionContent) {
  const worksheet = `${subject}-p1-fixture-easy-01`;
  const question = `${worksheet}-q01`;
  const marks = content.parts.reduce((sum, p) => sum + (p.rule.kind === "each" ? Object.values(p.rule.marks).reduce((a, b) => a + b, 0) : p.rule.marks), 0);

  async function clear() {
    const admin = adminClient();
    await admin.from("practice_attempts").delete().eq("worksheet_id", worksheet);
    await admin.from("practice_answer_keys").delete().eq("question_id", question);
    await admin.from("practice_questions").delete().eq("id", question);
    await admin.from("practice_worksheets").delete().eq("id", worksheet);
    await admin.from("practice_topics").delete().eq("subject_id", subject);
    await admin.from("practice_papers").delete().eq("subject_id", subject);
    await admin.from("practice_subjects").delete().eq("id", subject);
  }

  async function setup() {
    await clear();
    const admin = adminClient();
    const insert = async (table: string, row: Record<string, unknown>) => {
      const { error } = await admin.from(table).insert(row);
      if (error) throw new Error(`${table}: ${error.message}`);
    };
    await insert("practice_subjects", { id: subject, name: `${subject} (e2e)`, qualification: "Test", code: "E2E" });
    await insert("practice_papers", { subject_id: subject, paper: 1, name: "Paper 1", questions_per_worksheet: 1 });
    await insert("practice_topics", { subject_id: subject, id: "fixture", label: "Fixture", section: 1, spec_refs: ["1"], papers: [1], sort_order: 1 });
    await insert("practice_worksheets", {
      id: worksheet, subject_id: subject, paper: 1, topic_id: "fixture", difficulty: "easy", number: 1, marks, content_hash: "e2e"
    });
    await insert("practice_questions", {
      id: question, worksheet_id: worksheet, position: 1, template_id: `${subject}-fixture`, seed: 1, marks,
      content: publicContent(content), content_hash: "e2e"
    });
    await insert("practice_answer_keys", { question_id: question, key: answerKey(content) });
  }

  /** The id of a box's input on the worksheet page. */
  const inputId = (part: string, box: string) => `${question}-${part}-${box}`;

  async function submit(page: Page) {
    await resetSubmitLimit();
    await page.getByRole("button", { name: "Submit for marking" }).click();
    await expect(page).toHaveURL(/\/practice\/attempts\/[0-9a-f-]{36}$/);
  }

  return { worksheet, question, setup, clear, inputId, submit, url: `/practice/worksheets/${worksheet}` };
}
