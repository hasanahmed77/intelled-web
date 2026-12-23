import { createHash } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { SET_SYMBOLS } from "@/features/content/keypads";
import { marksAvailable } from "@/features/marking/mark";
import type { AnswerSpec, ChoiceOption, LayoutForm, ListItem } from "@/features/marking/types";
import type { QuestionContent, Template } from "@/features/content/template";
import type { SubjectTopics } from "@/features/content/topics";
import { buildTopicWorksheets, type Worksheet } from "@/features/content/worksheets";

/**
 * Publishing: turn templates into database rows, compare with what's live,
 * and apply the difference. Rows that are no longer produced are retired
 * (active = false), never deleted, so attempts on them stay valid.
 */

/** What the answer UI needs to draw a box, without revealing the answer. */
export type BoxShape =
  | { type: "exact" | "expression" | "equation" | "inequality" | "set" | "irrational" | "unit" | "formula" | "chem-formula" | "chem-equation" | "word-equation" | "electron-config" }
  /** withUnit: the student must write the unit (which one isn't shown). */
  | { type: "number"; withUnit?: true }
  | { type: "text"; palette?: "sets" }
  | { type: "written" }
  | { type: "tuple"; length: number }
  | { type: "matrix"; rows: number; columns: number }
  | { type: "venn"; sets: string[]; layout: string; regions: string[]; entry: "elements" | "counts" }
  | { type: "choice" | "select"; options: PublicOption[] }
  | { type: "tick-table"; mode: "one" | "any"; columns: ListItem[]; rows: ListItem[] }
  | { type: "match"; left: ListItem[]; right: ListItem[] }
  | { type: "order"; items: ListItem[] }
  | { type: "layout"; form: LayoutForm }
  | { type: "gaps"; text: string; words: Record<string, string[]>; gaps: Array<{ id: string; words: string }> };

/** An option as the student sees it: no feedback, nothing saying which is right. */
export type PublicOption = Pick<ChoiceOption, "id" | "text" | "svg" | "alt">;

const publicOption = (o: ChoiceOption): PublicOption => ({
  id: o.id,
  ...(o.text ? { text: o.text } : {}),
  ...(o.svg ? { svg: o.svg, alt: o.alt } : {})
});

export function boxShape(spec: AnswerSpec): BoxShape {
  if (spec.type === "layout") return { type: "layout", form: spec.form };
  if (spec.type === "tuple") return { type: "tuple", length: spec.items.length };
  if (spec.type === "matrix") return { type: "matrix", rows: spec.rows.length, columns: spec.rows[0]?.length ?? 0 };
  if (spec.type === "venn") {
    const regions = Object.keys(spec.regions);
    const entry = regions.every((k) => spec.regions[k].type === "set") ? "elements" : "counts";
    return { type: "venn", sets: spec.sets, layout: spec.layout, regions, entry };
  }
  if (spec.type === "text") {
    // a fixed keypad of set symbols when the answer is one: the same keys whatever the answer
    return spec.accept.some((a) => SET_SYMBOLS.includes(a)) ? { type: "text", palette: "sets" } : { type: "text" };
  }
  if (spec.type === "choice" || spec.type === "select") return { type: spec.type, options: spec.options.map(publicOption) };
  const item = ({ id, text }: ListItem): ListItem => ({ id, text });
  if (spec.type === "tick-table") return { type: "tick-table", mode: spec.mode, columns: spec.columns.map(item), rows: spec.rows.map(item) };
  if (spec.type === "match") return { type: "match", left: spec.left.map(item), right: spec.right.map(item) };
  if (spec.type === "order") return { type: "order", items: spec.items.map(item) };
  if (spec.type === "gaps") return { type: "gaps", text: spec.text, words: spec.words, gaps: spec.gaps.map(({ id, words }) => ({ id, words })) };
  if (spec.type === "number") return spec.unit?.required ? { type: "number", withUnit: true } : { type: "number" };
  return { type: spec.type };
}

/** Student-visible part of a question. */
export function publicContent(content: QuestionContent) {
  return {
    stem: content.stem,
    ...(content.diagram ? { diagram: content.diagram } : {}),
    parts: content.parts.map((part) => ({
      id: part.id,
      label: part.label,
      stem: part.stem,
      marks: marksAvailable(part.rule),
      boxes: part.boxes.map((box) => ({ id: box.id, ...(box.label ? { label: box.label } : {}), shape: boxShape(box.answer) }))
    }))
  };
}

/** Server-only part: everything needed to mark and explain. */
export function answerKey(content: QuestionContent) {
  return {
    parts: content.parts.map((part) => ({
      id: part.id,
      rule: part.rule,
      boxes: part.boxes,
      markScheme: part.markScheme,
      explanation: part.explanation
    }))
  };
}

const hash = (value: unknown) => createHash("sha256").update(JSON.stringify(value)).digest("hex").slice(0, 16);

export type PublishPlan = {
  subject: { id: string; name: string; qualification: string; code: string; sort_order?: number };
  papers: Array<{ subject_id: string; paper: number; name: string; questions_per_worksheet: number }>;
  topics: Array<{
    subject_id: string;
    id: string;
    label: string;
    section: number;
    spec_refs: string[];
    papers: number[];
    sort_order: number;
  }>;
  worksheets: Array<{
    id: string;
    subject_id: string;
    paper: number;
    topic_id: string;
    difficulty: string;
    number: number;
    marks: number;
    content_hash: string;
  }>;
  questions: Array<{
    id: string;
    worksheet_id: string;
    position: number;
    template_id: string;
    seed: number;
    marks: number;
    content: ReturnType<typeof publicContent>;
    content_hash: string;
  }>;
  answerKeys: Array<{ question_id: string; key: ReturnType<typeof answerKey> }>;
  /** Problems from building worksheets (e.g. not enough templates). */
  problems: string[];
};

export function planPublish(topics: SubjectTopics, templates: Template<unknown>[], options: { includeDrafts?: boolean } = {}): PublishPlan {
  const worksheets: Worksheet[] = [];
  const problems: string[] = [];
  // only topics that have templates get worksheets
  const withTemplates = new Set(templates.map((t) => `${t.paper}|${t.topic}`));
  for (const paper of topics.papers) {
    for (const topic of topics.topics) {
      if (!topic.papers.includes(paper.id) || !withTemplates.has(`${paper.id}|${topic.id}`)) continue;
      const built = buildTopicWorksheets({ topics, paper: paper.id, topic: topic.id, templates, includeDrafts: options.includeDrafts });
      worksheets.push(...built.worksheets);
      problems.push(...built.problems.map((p) => `paper ${paper.id} ${topic.id}: ${p}`));
    }
  }

  return {
    subject: {
      id: topics.subject,
      name: topics.name,
      qualification: topics.qualification,
      code: topics.code,
      ...(topics.sortOrder === undefined ? {} : { sort_order: topics.sortOrder })
    },
    papers: topics.papers.map((p) => ({
      subject_id: topics.subject,
      paper: p.id,
      name: p.name,
      questions_per_worksheet: p.questionsPerWorksheet
    })),
    topics: topics.topics.map((t, i) => ({
      subject_id: topics.subject,
      id: t.id,
      label: t.label,
      section: t.section,
      spec_refs: t.specRefs,
      papers: t.papers,
      sort_order: i + 1
    })),
    worksheets: worksheets.map((w) => ({
      id: w.id,
      subject_id: w.subject,
      paper: w.paper,
      topic_id: w.topic,
      difficulty: w.difficulty,
      number: w.number,
      marks: w.marks,
      content_hash: hash(w.questions.map((q) => q.hash))
    })),
    questions: worksheets.flatMap((w) =>
      w.questions.map((q) => ({
        id: q.id,
        worksheet_id: w.id,
        position: q.position,
        template_id: q.templateId,
        seed: q.seed,
        marks: q.marks,
        content: publicContent(q.content),
        content_hash: q.hash
      }))
    ),
    answerKeys: worksheets.flatMap((w) => w.questions.map((q) => ({ question_id: q.id, key: answerKey(q.content) }))),
    problems
  };
}

export type TableDiff = { insert: string[]; update: string[]; retire: string[]; unchanged: number };
/**
 * `questionIds` maps each planned question (worksheet id + position) to the row it is published as.
 * Published questions never change: a question whose content changed gets a new row
 * (`<worksheet>-qNN-<hash>`) and the old row is retired, so past attempts still show the questions
 * they were marked on.
 */
export type PublishDiff = { worksheets: TableDiff; questions: TableDiff; questionIds: Record<string, string> };

type LiveRow = { id: string; content_hash: string; active: boolean };

function diffRows(planned: Array<{ id: string; content_hash: string }>, live: LiveRow[]): TableDiff {
  const liveById = new Map(live.map((r) => [r.id, r]));
  const plannedIds = new Set(planned.map((r) => r.id));
  const diff: TableDiff = { insert: [], update: [], retire: [], unchanged: 0 };
  for (const row of planned) {
    const current = liveById.get(row.id);
    if (!current) diff.insert.push(row.id);
    else if (current.content_hash !== row.content_hash || !current.active) diff.update.push(row.id);
    else diff.unchanged += 1;
  }
  for (const row of live) if (row.active && !plannedIds.has(row.id)) diff.retire.push(row.id);
  return diff;
}

type LiveQuestion = LiveRow & { worksheet_id: string; position: number };

/** Matches planned questions to live rows by worksheet, position and content; never rewrites a row. */
export function diffQuestions(
  planned: Array<{ id: string; worksheet_id: string; position: number; content_hash: string }>,
  live: LiveQuestion[]
): { diff: TableDiff; questionIds: Record<string, string> } {
  const liveIds = new Set(live.map((r) => r.id));
  const bySlot = new Map<string, LiveQuestion[]>();
  for (const r of live) {
    const slot = `${r.worksheet_id}#${r.position}`;
    bySlot.set(slot, [...(bySlot.get(slot) ?? []), r]);
  }
  const diff: TableDiff = { insert: [], update: [], retire: [], unchanged: 0 };
  const questionIds: Record<string, string> = {};
  const kept = new Set<string>();
  for (const q of planned) {
    const same = (bySlot.get(`${q.worksheet_id}#${q.position}`) ?? []).filter((r) => r.content_hash === q.content_hash);
    // the active row first, then the plain id, then any retired copy
    const match = same.find((r) => r.active) ?? same.find((r) => r.id === q.id) ?? same[0];
    if (match) {
      questionIds[q.id] = match.id;
      kept.add(match.id);
      if (match.active) diff.unchanged += 1;
      else diff.update.push(match.id); // reactivated, content unchanged
      continue;
    }
    const id = liveIds.has(q.id) ? `${q.id}-${q.content_hash.slice(0, 10)}` : q.id;
    questionIds[q.id] = id;
    kept.add(id);
    diff.insert.push(id);
  }
  for (const r of live) if (r.active && !kept.has(r.id)) diff.retire.push(r.id);
  return { diff, questionIds };
}

/** The API returns at most 1000 rows per request, so read live rows page by page. */
const PAGE = 1000;

async function liveRows(client: SupabaseClient, table: string, subject: string): Promise<LiveQuestion[]> {
  const rows: LiveQuestion[] = [];
  for (let from = 0; ; from += PAGE) {
    const query =
      table === "practice_worksheets"
        ? client.from(table).select("id, content_hash, active").eq("subject_id", subject)
        : client
            .from(table)
            .select("id, content_hash, active, worksheet_id, position, practice_worksheets!inner(subject_id)")
            .eq("practice_worksheets.subject_id", subject);
    const { data, error } = await query.order("id").range(from, from + PAGE - 1);
    if (error) throw new Error(`${table}: ${error.message}`);
    rows.push(
      ...(data ?? []).map((r) => ({
        id: r.id as string,
        content_hash: r.content_hash as string,
        active: r.active as boolean,
        worksheet_id: ((r as { worksheet_id?: string }).worksheet_id ?? r.id) as string,
        position: ((r as { position?: number }).position ?? 0) as number
      }))
    );
    if (!data || data.length < PAGE) return rows;
  }
}

export async function diffPublish(client: SupabaseClient, plan: PublishPlan): Promise<PublishDiff> {
  const [worksheets, questions] = await Promise.all([
    liveRows(client, "practice_worksheets", plan.subject.id),
    liveRows(client, "practice_questions", plan.subject.id)
  ]);
  const { diff, questionIds } = diffQuestions(plan.questions, questions);
  return { worksheets: diffRows(plan.worksheets, worksheets), questions: diff, questionIds };
}

const CHUNK = 200;

async function upsert(client: SupabaseClient, table: string, rows: object[], onConflict: string) {
  const now = new Date().toISOString();
  for (let i = 0; i < rows.length; i += CHUNK) {
    const chunk = rows.slice(i, i + CHUNK).map((r) => ({ ...r, updated_at: now }));
    const { error } = await client.from(table).upsert(chunk, { onConflict });
    if (error) throw new Error(`${table}: ${error.message}`);
  }
}

/** Ids go in the request URL when retiring, so keep batches small. */
const RETIRE_CHUNK = 50;

async function retire(client: SupabaseClient, table: string, ids: string[]) {
  for (let i = 0; i < ids.length; i += RETIRE_CHUNK) {
    const { error } = await client
      .from(table)
      .update({ active: false, updated_at: new Date().toISOString() })
      .in("id", ids.slice(i, i + RETIRE_CHUNK));
    if (error) throw new Error(`${table}: ${error.message}`);
  }
}

/** Applies a plan: writes only what changed, retires what's gone. Needs a service-role client. */
export async function applyPublish(client: SupabaseClient, plan: PublishPlan, diff: PublishDiff): Promise<void> {
  await upsert(client, "practice_subjects", [{ ...plan.subject, active: true }], "id");
  await upsert(client, "practice_papers", plan.papers, "subject_id,paper");
  await upsert(client, "practice_topics", plan.topics, "subject_id,id");

  const changedWorksheets = new Set([...diff.worksheets.insert, ...diff.worksheets.update]);
  await upsert(
    client,
    "practice_worksheets",
    plan.worksheets.filter((w) => changedWorksheets.has(w.id)).map((w) => ({ ...w, active: true })),
    "id"
  );
  // retire first: only one active question may hold a worksheet position
  await retire(client, "practice_questions", diff.questions.retire);
  const idOf = (id: string) => diff.questionIds[id] ?? id;
  const inserted = new Set(diff.questions.insert);
  const reactivated = new Set(diff.questions.update);
  // new rows, then their keys (the key table references the question)
  await upsert(
    client,
    "practice_questions",
    plan.questions.filter((q) => inserted.has(idOf(q.id))).map((q) => ({ ...q, id: idOf(q.id), active: true })),
    "id"
  );
  await upsert(
    client,
    "practice_answer_keys",
    plan.answerKeys.filter((k) => inserted.has(idOf(k.question_id))).map((k) => ({ ...k, question_id: idOf(k.question_id) })),
    "question_id"
  );
  // same content as before: only switched back on, never rewritten
  for (const ids = [...reactivated]; ids.length; ) {
    const { error } = await client.from("practice_questions").update({ active: true, updated_at: new Date().toISOString() }).in("id", ids.splice(0, RETIRE_CHUNK));
    if (error) throw new Error(`practice_questions: ${error.message}`);
  }

  await retire(client, "practice_worksheets", diff.worksheets.retire);
}

export function summarizeDiff(diff: Pick<PublishDiff, "worksheets" | "questions">): string {
  const line = (name: string, d: TableDiff) =>
    `${name}: +${d.insert.length} new, ${d.update.length} changed, ${d.retire.length} retired, ${d.unchanged} unchanged`;
  return [line("worksheets", diff.worksheets), line("questions", diff.questions)].join("\n");
}

export const hasChanges = (diff: Pick<PublishDiff, "worksheets" | "questions">) =>
  [diff.worksheets, diff.questions].some((d) => d.insert.length + d.update.length + d.retire.length > 0);
