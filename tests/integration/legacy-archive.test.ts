import type { SupabaseClient } from "@supabase/supabase-js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { serviceClient, signedInClient } from "./helpers";

// L-1: legacy sets are a read-only archive. Students read their own, nothing else.

const admin = serviceClient();
let student: SupabaseClient;
let studentId: string;
let setId: string;

beforeAll(async () => {
  ({ client: student, userId: studentId } = await signedInClient("l1-student@intelled.test"));
  const { data, error } = await admin
    .from("worksheets")
    .insert({ user_id: studentId, title: "Old set", topic: "fractions", difficulty: "easy", language: "english", source: "static", questions: [] })
    .select("id")
    .single();
  if (error) throw error;
  setId = data.id;
  const attempt = await admin.from("worksheet_attempts").insert({ user_id: studentId, worksheet_id: setId, score: 60, difficulty_used: "easy" });
  if (attempt.error) throw attempt.error;
});

afterAll(async () => {
  if (studentId) await admin.auth.admin.deleteUser(studentId);
});

describe("legacy archive", () => {
  it("students still read their own old sets and attempts", async () => {
    expect((await student.from("worksheets").select("id").eq("id", setId)).data).toEqual([{ id: setId }]);
    expect((await student.from("worksheet_attempts").select("score").eq("worksheet_id", setId)).data).toEqual([{ score: 60 }]);
  });

  it("students can't create sets or attempts (a direct insert would have earned XP)", async () => {
    const set = await student
      .from("worksheets")
      .insert({ user_id: studentId, title: "New", topic: "x", difficulty: "easy", language: "english", source: "static", questions: [] });
    expect(set.error).not.toBeNull();
    const attempt = await student.from("worksheet_attempts").insert({ user_id: studentId, worksheet_id: setId, score: 100, difficulty_used: "easy" });
    expect(attempt.error).not.toBeNull();
  });

  it("students can't change or delete their archive", async () => {
    await student.from("worksheets").delete().eq("id", setId);
    await student.from("worksheet_attempts").update({ score: 100 }).eq("worksheet_id", setId);
    const set = await admin.from("worksheets").select("id").eq("id", setId);
    const attempt = await admin.from("worksheet_attempts").select("score").eq("worksheet_id", setId).single();
    expect(set.data).toHaveLength(1);
    expect(attempt.data?.score).toBe(60);
  });

  it("old sets aren't trimmed to the plan limit any more", async () => {
    const rows = Array.from({ length: 12 }, (_, i) => ({
      user_id: studentId, title: `Old ${i}`, topic: "fractions", difficulty: "easy", language: "english", source: "static", questions: []
    }));
    const { error } = await admin.from("worksheets").insert(rows);
    expect(error).toBeNull();
    const { count } = await admin.from("worksheets").select("id", { count: "exact", head: true }).eq("user_id", studentId);
    expect(count).toBe(13);
  });
});
