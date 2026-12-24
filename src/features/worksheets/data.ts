import "server-only";

import { unstable_cache } from "next/cache";
import { cache } from "react";
import type { Difficulty } from "@/features/content/template";
import type { KeyedQuestion } from "@/features/worksheets/marking";
import { HIDDEN_SUBJECTS, isHiddenSubject } from "@/features/worksheets/hidden-subjects";
import { guidedPath, type PathAttempt, type PathWorksheet } from "@/features/worksheets/progression";
import type {
  Attempt,
  AttemptResult,
  CatalogueSubject,
  Worksheet,
  WorksheetProgress,
  WorksheetResponses,
  WorksheetQuestion,
  WorksheetSummary,
  StudentQuestionContent
} from "@/features/worksheets/types";
import { createSupabaseAdminClient } from "@/shared/supabase/admin";
import { createSupabasePublicServerClient } from "@/shared/supabase/public-server";
import { readAll } from "@/shared/supabase/read-all";
import { createSupabaseServerClient } from "@/shared/supabase/server";

/**
 * Database access for the worksheet flow (practice_* tables).
 * Catalogue and questions are read as the signed-in student (RLS applies).
 * Answer keys are read, and attempts written, only with the service role,
 * and only from server actions after marking.
 */

type WorksheetRow = {
  id: string;
  subject_id: string;
  paper: number;
  topic_id: string;
  difficulty: Difficulty;
  number: number;
  marks: number;
};

/** PostgREST list of the hidden subjects, for `.not("…", "in", …)`. */
const HIDDEN = `(${HIDDEN_SUBJECTS.join(",")})`;

const WORKSHEET_COLUMNS = "id, subject_id, paper, topic_id, difficulty, number, marks";

const toSummary = (row: WorksheetRow): WorksheetSummary => ({
  id: row.id,
  subjectId: row.subject_id,
  paper: row.paper,
  topicId: row.topic_id,
  difficulty: row.difficulty,
  number: row.number,
  marks: row.marks
});

function fail(what: string, error: { message: string } | null): never {
  throw new Error(`Couldn't load ${what}: ${error?.message ?? "unknown error"}`);
}

/** Cache tag for the catalogue; publishing content or the admin refresh revalidates it. */
export const CATALOGUE_TAG = "practice-catalogue";

/**
 * Shown subjects → papers → topics that have at least one active worksheet.
 * The same for everyone (public RLS), so it's cached across requests for 5 minutes.
 */
export const fetchCatalogue = unstable_cache(async (): Promise<CatalogueSubject[]> => {
  const supabase = createSupabasePublicServerClient();
  const [subjects, papers, topics, worksheets] = await Promise.all([
    supabase.from("practice_subjects").select("id, name, qualification, code, sort_order").not("id", "in", HIDDEN).order("sort_order"),
    supabase.from("practice_papers").select("subject_id, paper, name, questions_per_worksheet").order("paper"),
    supabase.from("practice_topics").select("subject_id, id, label, section, sort_order").order("sort_order"),
    // one row per worksheet is small (30 per topic and paper); count in code. More than 1000 rows: read in pages
    readAll((from, to) => supabase.from("practice_worksheets").select("subject_id, paper, topic_id").eq("active", true).not("subject_id", "in", HIDDEN).order("id").range(from, to))
  ]);
  if (subjects.error) fail("subjects", subjects.error);
  if (papers.error) fail("papers", papers.error);
  if (topics.error) fail("topics", topics.error);
  if (worksheets.error) fail("worksheets", worksheets.error);

  const counts = new Map<string, number>();
  for (const w of worksheets.data) {
    const k = `${w.subject_id}/${w.paper}/${w.topic_id}`;
    counts.set(k, (counts.get(k) ?? 0) + 1);
  }

  return subjects.data
    .map((s) => ({
      id: s.id,
      name: s.name,
      qualification: s.qualification,
      code: s.code,
      papers: papers.data
        .filter((p) => p.subject_id === s.id)
        .map((p) => ({
          paper: p.paper,
          name: p.name,
          questionsPerWorksheet: p.questions_per_worksheet,
          topics: topics.data
            .filter((t) => t.subject_id === s.id)
            .map((t) => ({ id: t.id, label: t.label, section: t.section, worksheets: counts.get(`${s.id}/${p.paper}/${t.id}`) ?? 0 }))
            .filter((t) => t.worksheets > 0)
        }))
        .filter((p) => p.topics.length > 0)
    }))
    .filter((s) => s.papers.length > 0);
}, ["practice-catalogue-v2"], { revalidate: 300, tags: [CATALOGUE_TAG] });

/** Active worksheets for one topic on one paper, by difficulty then number. */
export async function fetchTopicWorksheets(subjectId: string, paper: number, topicId: string): Promise<WorksheetSummary[]> {
  if (isHiddenSubject(subjectId)) return [];
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("practice_worksheets")
    .select(WORKSHEET_COLUMNS)
    .eq("subject_id", subjectId)
    .eq("paper", paper)
    .eq("topic_id", topicId)
    .eq("active", true)
    .order("difficulty")
    .order("number");
  if (error) fail("worksheets", error);
  return (data as WorksheetRow[]).map(toSummary);
}

/** Attempts count, best and latest score per worksheet, for the signed-in student. */
export async function fetchProgress(userId: string, worksheetIds: string[]): Promise<Record<string, WorksheetProgress>> {
  if (worksheetIds.length === 0) return {};
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("practice_attempts")
    .select("id, worksheet_id, awarded, available, submitted_at")
    .eq("user_id", userId)
    .in("worksheet_id", worksheetIds)
    .order("submitted_at", { ascending: false });
  if (error) fail("progress", error);

  const progress: Record<string, WorksheetProgress> = {};
  for (const a of data) {
    const p = progress[a.worksheet_id];
    if (!p) {
      // newest first, so the first row seen is the latest
      progress[a.worksheet_id] = {
        attempts: 1,
        best: { awarded: a.awarded, available: a.available },
        latest: { id: a.id, awarded: a.awarded, available: a.available, submittedAt: a.submitted_at }
      };
    } else {
      p.attempts += 1;
      if (a.awarded / a.available > p.best.awarded / p.best.available) p.best = { awarded: a.awarded, available: a.available };
    }
  }
  return progress;
}

/** A worksheet with its questions (student-visible content only), or null (also when its subject is hidden). */
export const fetchWorksheet = cache(async (worksheetId: string): Promise<Worksheet | null> => {
  const supabase = await createSupabaseServerClient();
  const { data: row, error } = await supabase
    .from("practice_worksheets")
    .select(`${WORKSHEET_COLUMNS}, practice_subjects(name), practice_topics(label)`)
    .eq("id", worksheetId)
    .eq("active", true)
    .maybeSingle();
  if (error) fail("worksheet", error);
  if (!row || isHiddenSubject(row.subject_id)) return null;

  const [questions, paper] = await Promise.all([
    supabase
      .from("practice_questions")
      .select("id, position, marks, content")
      .eq("worksheet_id", worksheetId)
      .eq("active", true)
      .order("position"),
    supabase.from("practice_papers").select("name").eq("subject_id", row.subject_id).eq("paper", row.paper).maybeSingle()
  ]);
  if (questions.error) fail("questions", questions.error);

  const one = <T,>(v: T | T[] | null): T | null => (Array.isArray(v) ? (v[0] ?? null) : v);
  return {
    ...toSummary(row as WorksheetRow),
    subjectName: one(row.practice_subjects as unknown as { name: string } | { name: string }[] | null)?.name ?? row.subject_id,
    topicLabel: one(row.practice_topics as unknown as { label: string } | { label: string }[] | null)?.label ?? row.topic_id,
    paperName: paper.data?.name ?? `Paper ${row.paper}`,
    questions: questions.data.map((q) => ({
      id: q.id,
      position: q.position,
      marks: q.marks,
      content: q.content as StudentQuestionContent
    }))
  };
});

/**
 * The questions an attempt was marked on, by id, retired ones included (a question that changed after
 * the attempt is a new row; the old one stays for its attempts). Call only for an attempt already
 * read as the student's own: the service role reads past RLS, which shows active questions only.
 */
export async function fetchAttemptQuestions(questionIds: string[]): Promise<WorksheetQuestion[]> {
  if (questionIds.length === 0) return [];
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin.from("practice_questions").select("id, position, marks, content").in("id", questionIds).order("position");
  if (error) fail("attempt questions", error);
  return data.map((q) => ({ id: q.id as string, position: q.position as number, marks: q.marks as number, content: q.content as StudentQuestionContent }));
}

/** Answer keys for a worksheet's active questions. Server only (service role). */
export async function fetchAnswerKeys(questionIds: string[]): Promise<KeyedQuestion[]> {
  if (questionIds.length === 0) return [];
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin.from("practice_answer_keys").select("question_id, key").in("question_id", questionIds);
  if (error) fail("answer keys", error);
  const byId = new Map(data.map((k) => [k.question_id as string, k.key as KeyedQuestion["key"]]));
  return questionIds.map((id) => {
    const key = byId.get(id);
    if (!key) throw new Error(`Question ${id} has no answer key`);
    return { id, key };
  });
}

/** Stores a marked attempt. Server only: students can't insert attempts. */
export async function insertAttempt(attempt: {
  userId: string;
  worksheetId: string;
  responses: WorksheetResponses;
  result: AttemptResult;
  questionHashes: Record<string, string>;
  awarded: number;
  available: number;
}): Promise<string> {
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin
    .from("practice_attempts")
    .insert({
      user_id: attempt.userId,
      worksheet_id: attempt.worksheetId,
      responses: attempt.responses,
      result: attempt.result,
      question_hashes: attempt.questionHashes,
      awarded: attempt.awarded,
      available: attempt.available
    })
    .select("id")
    .single();
  if (error) fail("the new attempt", error);
  return data.id as string;
}

/** Content hashes of the questions being marked, recorded with the attempt. */
export async function fetchQuestionHashes(questionIds: string[]): Promise<Record<string, string>> {
  if (questionIds.length === 0) return {};
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("practice_questions").select("id, content_hash").in("id", questionIds);
  if (error) fail("question hashes", error);
  return Object.fromEntries(data.map((q) => [q.id, q.content_hash]));
}

/** One of the signed-in student's attempts (RLS: own attempts only), or null. */
export async function fetchAttempt(userId: string, attemptId: string): Promise<Attempt | null> {
  if (!/^[0-9a-f-]{36}$/i.test(attemptId)) return null;
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("practice_attempts")
    .select("id, worksheet_id, responses, result, awarded, available, submitted_at, xp_awarded")
    .eq("id", attemptId)
    .eq("user_id", userId)
    .maybeSingle();
  if (error) fail("attempt", error);
  if (!data) return null;
  return {
    id: data.id,
    worksheetId: data.worksheet_id,
    responses: data.responses as WorksheetResponses,
    result: data.result as AttemptResult,
    awarded: data.awarded,
    available: data.available,
    submittedAt: data.submitted_at,
    xpAwarded: (data.xp_awarded as number | null) ?? null
  };
}

/** The student's attempts on these worksheets, for the guided path (oldest first). */
export async function fetchAttemptHistory(userId: string, worksheetIds: string[]): Promise<PathAttempt[]> {
  if (worksheetIds.length === 0) return [];
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("practice_attempts")
    .select("worksheet_id, awarded, available, submitted_at")
    .eq("user_id", userId)
    .in("worksheet_id", worksheetIds)
    .order("submitted_at");
  if (error) fail("attempt history", error);
  return data.map((a) => ({ worksheetId: a.worksheet_id, awarded: a.awarded, available: a.available, submittedAt: a.submitted_at }));
}

export type TopicStanding = { done: number; level: Difficulty; mastered: boolean; started: boolean };

/** Per "subject/paper/topic": worksheets tried and the guided level, for the catalogue. */
export async function fetchTopicStandings(userId: string): Promise<Record<string, TopicStanding>> {
  const supabase = await createSupabaseServerClient();
  const [worksheets, attempts] = await Promise.all([
    readAll((from, to) =>
      supabase.from("practice_worksheets").select("id, subject_id, paper, topic_id, difficulty, number").eq("active", true).not("subject_id", "in", HIDDEN).order("id").range(from, to)
    ),
    readAll((from, to) =>
      supabase.from("practice_attempts").select("worksheet_id, awarded, available, submitted_at").eq("user_id", userId).order("id").range(from, to)
    )
  ]);
  if (worksheets.error) fail("worksheets", worksheets.error);
  if (attempts.error) fail("progress", attempts.error);

  const topicOf = new Map<string, string>();
  const sheets = new Map<string, PathWorksheet[]>();
  for (const w of worksheets.data) {
    const key = `${w.subject_id}/${w.paper}/${w.topic_id}`;
    topicOf.set(w.id, key);
    sheets.set(key, [...(sheets.get(key) ?? []), { id: w.id, difficulty: w.difficulty as Difficulty, number: w.number }]);
  }
  const history = new Map<string, PathAttempt[]>();
  for (const a of attempts.data) {
    const key = topicOf.get(a.worksheet_id);
    if (!key) continue;
    history.set(key, [...(history.get(key) ?? []), { worksheetId: a.worksheet_id, awarded: a.awarded, available: a.available, submittedAt: a.submitted_at }]);
  }

  const standings: Record<string, TopicStanding> = {};
  for (const [key, list] of sheets) {
    const tried = history.get(key) ?? [];
    const path = guidedPath(list, tried);
    standings[key] = { done: new Set(tried.map((a) => a.worksheetId)).size, level: path.level, mastered: path.mastered, started: tried.length > 0 };
  }
  return standings;
}
