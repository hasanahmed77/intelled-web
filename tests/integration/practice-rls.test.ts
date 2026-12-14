import type { SupabaseClient } from "@supabase/supabase-js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { anonClient, clearPractice, serviceClient, signedInClient } from "./helpers";

// Row-level security for the practice schema: who can read and write what.

let student: SupabaseClient;
let studentId: string;
let other: SupabaseClient;
let otherId: string;

const worksheet = "maths-b-p1-sets-easy-01";
const question = `${worksheet}-q01`;

beforeAll(async () => {
  await clearPractice();
  const admin = serviceClient();
  const insert = async (table: string, row: Record<string, unknown>) => {
    const { error } = await admin.from(table).insert(row);
    if (error) throw new Error(`${table}: ${error.message}`);
  };
  await insert("practice_subjects", { id: "maths-b", name: "Mathematics B", qualification: "O Level", code: "4MB1" });
  await insert("practice_papers", { subject_id: "maths-b", paper: 1, name: "Paper 1", questions_per_worksheet: 10 });
  await insert("practice_topics", {
    subject_id: "maths-b", id: "sets", label: "Sets", section: 2, spec_refs: ["2A"], papers: [1, 2], sort_order: 7
  });
  await insert("practice_worksheets", {
    id: worksheet, subject_id: "maths-b", paper: 1, topic_id: "sets", difficulty: "easy", number: 1, marks: 1, content_hash: "h"
  });
  await insert("practice_worksheets", {
    id: "maths-b-p1-sets-easy-02", subject_id: "maths-b", paper: 1, topic_id: "sets", difficulty: "easy", number: 2,
    marks: 1, content_hash: "h", active: false
  });
  await insert("practice_questions", {
    id: question, worksheet_id: worksheet, position: 1, template_id: "t", seed: 1, marks: 1,
    content: { stem: "Q" }, content_hash: "q"
  });
  await insert("practice_answer_keys", { question_id: question, key: { secret: "the answer" } });

  ({ client: student, userId: studentId } = await signedInClient("rls-student@intelled.test"));
  ({ client: other, userId: otherId } = await signedInClient("rls-other@intelled.test"));

  await insert("practice_attempts", {
    user_id: studentId, worksheet_id: worksheet, responses: {}, result: {}, question_hashes: {}, awarded: 1, available: 1
  });
  await insert("practice_attempts", {
    user_id: otherId, worksheet_id: worksheet, responses: {}, result: {}, question_hashes: {}, awarded: 0, available: 1
  });
});

afterAll(async () => {
  await clearPractice();
  const admin = serviceClient();
  for (const id of [studentId, otherId]) if (id) await admin.auth.admin.deleteUser(id);
});

describe("catalogue", () => {
  it("visitors can browse subjects, papers, topics and active worksheets", async () => {
    const anon = anonClient();
    expect((await anon.from("practice_subjects").select("id")).data).toEqual([{ id: "maths-b" }]);
    expect((await anon.from("practice_papers").select("paper")).data).toEqual([{ paper: 1 }]);
    expect((await anon.from("practice_topics").select("id")).data).toEqual([{ id: "sets" }]);
    expect((await anon.from("practice_worksheets").select("id")).data).toEqual([{ id: worksheet }]);
  });

  it("only signed-in students can read questions", async () => {
    expect((await anonClient().from("practice_questions").select("id")).data).toEqual([]);
    expect((await student.from("practice_questions").select("id, content")).data).toEqual([
      { id: question, content: { stem: "Q" } }
    ]);
  });

  it("nobody but the server can change the catalogue", async () => {
    for (const client of [anonClient(), student]) {
      const { error } = await client.from("practice_worksheets").update({ marks: 99 }).eq("id", worksheet);
      expect(error?.message ?? "").toMatch(/permission denied/);
      const insert = await client.from("practice_topics").insert({
        subject_id: "maths-b", id: "hack", label: "x", section: 1, spec_refs: [], papers: [1], sort_order: 0
      });
      expect(insert.error?.message ?? "").toMatch(/permission denied/);
    }
  });
});

describe("answer keys", () => {
  it("can't be read by visitors or students", async () => {
    for (const client of [anonClient(), student]) {
      const { data, error } = await client.from("practice_answer_keys").select("*");
      expect(data ?? []).toEqual([]);
      expect(error?.message ?? "").toMatch(/permission denied/);
    }
  });

  it("can be read by the server", async () => {
    const { data } = await serviceClient().from("practice_answer_keys").select("key");
    expect(data).toEqual([{ key: { secret: "the answer" } }]);
  });
});

describe("attempts", () => {
  it("students see only their own attempts", async () => {
    const { data } = await student.from("practice_attempts").select("user_id, awarded");
    expect(data).toEqual([{ user_id: studentId, awarded: 1 }]);
    expect((await anonClient().from("practice_attempts").select("id")).data).toEqual([]);
  });

  it("students can't write attempts or scores themselves", async () => {
    const insert = await student.from("practice_attempts").insert({
      user_id: studentId, worksheet_id: worksheet, responses: {}, result: {}, question_hashes: {}, awarded: 1, available: 1
    });
    expect(insert.error?.message ?? "").toMatch(/permission denied/);
    const update = await student.from("practice_attempts").update({ awarded: 1 }).eq("user_id", studentId);
    expect(update.error?.message ?? "").toMatch(/permission denied/);
  });

  it("rejects impossible scores", async () => {
    const { error } = await serviceClient().from("practice_attempts").insert({
      user_id: studentId, worksheet_id: worksheet, responses: {}, result: {}, question_hashes: {}, awarded: 5, available: 1
    });
    expect(error?.message ?? "").toMatch(/check constraint/);
  });

  it("are removed with the user (account deletion still works)", async () => {
    const admin = serviceClient();
    const { error } = await admin.auth.admin.deleteUser(otherId);
    expect(error).toBeNull();
    const { data } = await admin.from("practice_attempts").select("id").eq("user_id", otherId);
    expect(data).toEqual([]);
    otherId = "";
  });
});

describe("written marking cache (M-12)", () => {
  it("only the server can read or write second-opinion verdicts", async () => {
    const admin = serviceClient();
    const { error } = await admin.from("written_marking_cache").upsert({ key: "k1", met: true, quote: "q", model: "m" });
    expect(error).toBeNull();
    expect((await admin.from("written_marking_cache").select("key, met").eq("key", "k1")).data).toEqual([{ key: "k1", met: true }]);

    for (const client of [anonClient(), student]) {
      const read = await client.from("written_marking_cache").select("key");
      expect(read.error?.message ?? "").toMatch(/permission denied/);
      const write = await client.from("written_marking_cache").insert({ key: "k2", met: true, model: "m" });
      expect(write.error?.message ?? "").toMatch(/permission denied/);
    }
    await admin.from("written_marking_cache").delete().eq("key", "k1");
  });
});
