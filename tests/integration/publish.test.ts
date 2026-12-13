import { afterAll, beforeAll, describe, expect, it } from "vitest";
import mathsB from "../../content/maths-b/topics.json";
import { applyPublish, diffPublish, hasChanges, planPublish } from "@/features/content/publish";
import { defineTemplate } from "@/features/content/template";
import { commonBase } from "@/features/content/test-fixtures";
import { subjectTopicsSchema } from "@/features/content/topics";
import { anonClient, clearPractice, serviceClient, signedInClient } from "./helpers";

// Publishing against the local database: idempotent, updates, retires.

const topics = subjectTopicsSchema.parse(mathsB);
const a = defineTemplate({ ...commonBase, id: "test-pub-a", status: "approved" });
const b = defineTemplate({
  ...commonBase,
  id: "test-pub-b",
  status: "approved",
  pick: (rng, d) => ({ ...commonBase.pick(rng, d), k: commonBase.pick(rng, d).k + 4 }),
  accept: ({ p, q, k, x }) => p * x + q * (x + k) <= 40
});

const admin = serviceClient();

async function publish(templates = [a, b]) {
  const plan = planPublish(topics, templates);
  const diff = await diffPublish(admin, plan);
  await applyPublish(admin, plan, diff);
  return { plan, diff };
}

const count = async (table: string, active?: boolean) => {
  let query = admin.from(table).select("*", { count: "exact", head: true });
  if (active !== undefined) query = query.eq("active", active);
  const { count: n, error } = await query;
  if (error) throw error;
  return n ?? 0;
};

let studentId = "";

beforeAll(async () => {
  await clearPractice();
});

afterAll(async () => {
  await clearPractice();
  if (studentId) await admin.auth.admin.deleteUser(studentId);
});

describe("publish", () => {
  it("publishes everything the first time", async () => {
    const { diff } = await publish();
    expect(diff.worksheets.insert).toHaveLength(30);
    expect(diff.questions.insert).toHaveLength(300);
    expect(await count("practice_worksheets", true)).toBe(30);
    expect(await count("practice_questions", true)).toBe(300);
    expect(await count("practice_answer_keys")).toBe(300);
    expect(await count("practice_topics")).toBe(40);
  });

  it("changes nothing when published again", async () => {
    const plan = planPublish(topics, [a, b]);
    const diff = await diffPublish(admin, plan);
    expect(hasChanges(diff)).toBe(false);
    expect(diff.worksheets.unchanged).toBe(30);
    expect(diff.questions.unchanged).toBe(300);
  });

  it("keeps answers out of what students can read", async () => {
    const { client, userId } = await signedInClient("publish-student@intelled.test");
    studentId = userId;
    const { data } = await client.from("practice_questions").select("content").limit(5);
    expect(data).toHaveLength(5);
    expect(JSON.stringify(data)).not.toMatch(/markScheme|explanation|commonErrors|"value"/);
    const keys = await client.from("practice_answer_keys").select("key").limit(1);
    expect(keys.data ?? []).toEqual([]);
    expect((await anonClient().from("practice_questions").select("id").limit(1)).data).toEqual([]);
  });

  it("updates questions when a template changes", async () => {
    const edited = defineTemplate({
      ...a,
      build: (p, d) => {
        const content = a.build(p, d);
        content.parts[0].stem = content.parts[0].stem.replace("Given that", "If");
        return content;
      }
    });
    const before = await admin.from("practice_questions").select("id, content").eq("template_id", "test-pub-a").eq("active", true).limit(1).single();
    const { diff } = await publish([edited, b]);
    // published questions never change: each edited one is a new row, the old row is retired
    expect(diff.questions.update).toEqual([]);
    expect(diff.questions.insert.length).toBeGreaterThan(0);
    expect(diff.questions.retire).toHaveLength(diff.questions.insert.length);
    const old = await admin.from("practice_questions").select("content, active").eq("id", before.data!.id).single();
    expect(old.data).toEqual({ content: before.data!.content, active: false });
    const { data } = await admin.from("practice_questions").select("id, content").eq("template_id", "test-pub-a").eq("active", true).limit(1);
    expect(JSON.stringify(data)).toContain("If \\\\(");
    expect(await count("practice_questions", true)).toBe(300);

    // publishing the original again switches the old rows back on rather than adding more
    const back = await publish([a, b]);
    expect(back.diff.questions.insert).toEqual([]);
    expect(back.diff.questions.update).toHaveLength(diff.questions.retire.length);
    expect((await admin.from("practice_questions").select("active").eq("id", before.data!.id).single()).data).toEqual({ active: true });
    expect(await count("practice_questions", true)).toBe(300);
  });

  it("retires content that's no longer produced, keeping attempts readable", async () => {
    const worksheet = "maths-b-p1-indices-and-surds-easy-01";
    const { error } = await admin.from("practice_attempts").insert({
      user_id: studentId, worksheet_id: worksheet, responses: {}, result: {}, question_hashes: {}, awarded: 1, available: 30
    });
    expect(error).toBeNull();

    const { diff } = await publish([]);
    expect(diff.worksheets.retire).toHaveLength(30);
    expect(diff.questions.retire).toHaveLength(300);
    expect(await count("practice_questions", true)).toBe(0);
    expect(await count("practice_worksheets", true)).toBe(0);
    expect(await count("practice_worksheets", false)).toBe(30);
    expect(await count("practice_answer_keys")).toBeGreaterThan(300); // every key kept, retired questions too

    const { data } = await admin.from("practice_attempts").select("worksheet_id").eq("user_id", studentId);
    expect(data).toEqual([{ worksheet_id: worksheet }]);
  });

  it("reads more than 1000 live rows (API page limit)", async () => {
    const worksheet = "maths-b-p2-sets-hard-01";
    const { error } = await admin.from("practice_worksheets").insert({
      id: worksheet, subject_id: "maths-b", paper: 2, topic_id: "sets", difficulty: "hard", number: 1, marks: 1, content_hash: "x"
    });
    expect(error).toBeNull();
    const rows = Array.from({ length: 1100 }, (_, i) => ({
      id: `${worksheet}-bulk-${String(i).padStart(4, "0")}`, worksheet_id: worksheet, position: i + 1,
      template_id: "bulk", seed: i, marks: 1, content: {}, content_hash: "x"
    }));
    for (let i = 0; i < rows.length; i += 500) {
      const insert = await admin.from("practice_questions").insert(rows.slice(i, i + 500));
      expect(insert.error).toBeNull();
    }
    const diff = await diffPublish(admin, planPublish(topics, []));
    expect(diff.questions.retire).toHaveLength(1100);
    expect(diff.worksheets.retire).toEqual([worksheet]);
    await applyPublish(admin, planPublish(topics, []), diff);
    expect(await count("practice_questions", true)).toBe(0);
  });

  it("brings retired content back when it's produced again", async () => {
    const { diff } = await publish();
    expect(diff.worksheets.update).toHaveLength(30); // reactivated, not duplicated
    expect(await count("practice_worksheets", true)).toBe(30);
    // the 30 came back rather than being duplicated; only the bulk test worksheet stays retired
    expect(await count("practice_worksheets", false)).toBe(1);
  });
});
