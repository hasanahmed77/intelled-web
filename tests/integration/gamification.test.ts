import type { SupabaseClient } from "@supabase/supabase-js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { clearPractice, serviceClient, signedInClient } from "./helpers";

// G-2: worksheet attempts feed XP, streaks, badges, the leaderboard and learning stats
// through database triggers. First tries count as scored sets; retries only add XP
// for improvement.

const admin = serviceClient();
let student: SupabaseClient;
let studentId: string;

const sheet = (topic: string) => `maths-b-p1-${topic}-easy-01`;

async function insert(table: string, row: Record<string, unknown>) {
  const { error } = await admin.from(table).insert(row);
  if (error) throw new Error(`${table}: ${error.message}`);
}

async function attempt(worksheetId: string, awarded: number, available = 10) {
  await insert("practice_attempts", {
    user_id: studentId, worksheet_id: worksheetId, responses: {}, result: {}, question_hashes: {}, awarded, available
  });
}

async function state() {
  const [profile, badges, board, stats] = await Promise.all([
    admin.from("profiles").select("total_xp, level, current_streak").eq("id", studentId).single(),
    admin.from("user_badges").select("badge_id").eq("user_id", studentId),
    admin.from("leaderboard_stats").select("attempt_count, avg_score").eq("user_id", studentId).maybeSingle(),
    admin.from("user_learning_stats").select("attempt_count, avg_score, best_score").eq("user_id", studentId).maybeSingle()
  ]);
  return {
    xp: profile.data!.total_xp as number,
    streak: profile.data!.current_streak as number,
    badges: (badges.data ?? []).map((b) => b.badge_id as string).sort(),
    board: board.data ? { count: board.data.attempt_count, avg: Number(board.data.avg_score) } : null,
    stats: stats.data ? { count: stats.data.attempt_count, avg: Number(stats.data.avg_score), best: stats.data.best_score } : null
  };
}

beforeAll(async () => {
  await clearPractice();
  await insert("practice_subjects", { id: "maths-b", name: "Mathematics B", qualification: "O Level", code: "4MB1" });
  await insert("practice_papers", { subject_id: "maths-b", paper: 1, name: "Paper 1", questions_per_worksheet: 10 });
  for (const [i, topic] of ["sets", "number", "algebra"].entries()) {
    await insert("practice_topics", {
      subject_id: "maths-b", id: topic, label: topic, section: i + 1, spec_refs: [], papers: [1], sort_order: i
    });
    await insert("practice_worksheets", {
      id: sheet(topic), subject_id: "maths-b", paper: 1, topic_id: topic, difficulty: "easy", number: 1, marks: 10, content_hash: "h"
    });
  }
  ({ client: student, userId: studentId } = await signedInClient("g2-student@intelled.test"));
});

afterAll(async () => {
  // deleting the user also deletes their attempts; the stats triggers must skip the gone user
  if (studentId) {
    const { error } = await admin.auth.admin.deleteUser(studentId);
    expect(error).toBeNull();
  }
  await clearPractice();
});

describe("worksheet attempts and gamification", () => {
  it("a first try earns XP, starts the streak, gives First Step and counts on the leaderboard", async () => {
    await attempt(sheet("sets"), 7); // 70%
    expect(await state()).toEqual({
      xp: 17, // 10 + 70 / 10
      streak: 1,
      badges: ["first_step"],
      board: { count: 1, avg: 70 },
      stats: { count: 1, avg: 70, best: 70 }
    });
  });

  it("a better retry earns XP only for the improvement and doesn't count as another set", async () => {
    await attempt(sheet("sets"), 9); // 90%: +20 points over the best try = 2 XP
    const s = await state();
    expect(s.xp).toBe(19);
    expect(s.board).toEqual({ count: 1, avg: 70 });
    expect(s.badges).not.toContain("sharp_mind"); // score badges are for first tries only
  });

  it("a worse retry earns no XP", async () => {
    await attempt(sheet("sets"), 5);
    expect((await state()).xp).toBe(19);
  });

  it("a perfect first try gives score badges and counts as a second set", async () => {
    await attempt(sheet("number"), 10); // 100%: 10 + 10 = 20 XP
    const s = await state();
    expect(s.xp).toBe(39);
    expect(s.badges).toEqual(expect.arrayContaining(["perfectionist", "sharp_mind"]));
    expect(s.board).toEqual({ count: 2, avg: 85 });
    expect(s.stats).toEqual({ count: 2, avg: 85, best: 100 });
  });

  it("only full marks count as 100% (scores round down)", async () => {
    await attempt(sheet("algebra"), 199, 200); // 99.5%
    const s = await state();
    expect(s.stats?.best).toBe(100); // from the earlier perfect set, not this one
    expect(s.board).toEqual({ count: 3, avg: 89.7 }); // (70 + 100 + 99) / 3
  });

  it("sets in 3 topics give Explorer", async () => {
    expect((await state()).badges).toContain("explorer");
  });

  it("the leaderboard shows a first name only, or Student when there is no real name", async () => {
    const name = async () =>
      (await admin.from("leaderboard_stats").select("display_name").eq("user_id", studentId).single()).data!.display_name;
    // signed up without a name, so the profile holds the email prefix
    expect(await name()).toBe("Student");
    const setName = async (full_name: string) => {
      const { error } = await admin.from("profiles").update({ full_name }).eq("id", studentId);
      expect(error).toBeNull();
    };
    await setName("  Ada   Lovelace ");
    expect(await name()).toBe("Ada");
    await setName("Md. Rahim Uddin");
    expect(await name()).toBe("Rahim");
    await setName("mr  dr karim");
    expect(await name()).toBe("karim");
    await setName("Md.");
    expect(await name()).toBe("Student");
    await setName("someone@example.com");
    expect(await name()).toBe("Student");
    await setName("");
    expect(await name()).toBe("Student");
  });

  it("leaderboard_position ranks by sets, then average, and only the server can call it", async () => {
    const { client: rival, userId: rivalId } = await signedInClient("g2-rival@intelled.test");
    try {
      const rank = async (id: string) => {
        const { data, error } = await admin.rpc("leaderboard_position", { p_user: id });
        expect(error).toBeNull();
        return (data as Array<{ rank: number }>)[0]?.rank ?? null;
      };
      expect(await rank(rivalId)).toBeNull();
      // the student has several sets from the tests above; the rival does one, so ranks second
      const { error: insertError } = await admin.from("practice_attempts").insert({
        user_id: rivalId, worksheet_id: sheet("sets"), responses: {}, result: {}, question_hashes: {}, awarded: 1, available: 10
      });
      expect(insertError).toBeNull();
      expect(await rank(studentId)).toBe(1);
      expect(await rank(rivalId)).toBe(2);

      const { error } = await rival.rpc("leaderboard_position", { p_user: studentId });
      expect(error).not.toBeNull();
    } finally {
      await admin.auth.admin.deleteUser(rivalId);
    }
  });

  it("students can't read the scored-attempts view", async () => {
    const { data, error } = await student.from("scored_attempts").select("*");
    expect(error ?? (data && data.length === 0 ? "empty" : null)).toBeTruthy();
  });
});
