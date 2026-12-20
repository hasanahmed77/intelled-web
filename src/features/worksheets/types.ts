import type { answerKey, BoxShape, publicContent } from "@/features/content/publish";
import type { Difficulty } from "@/features/content/template";
import type { QuestionResult } from "@/features/marking/mark";
import type { AnswerInput } from "@/features/marking/types";

export type { BoxShape };

/** What a student sees of a question (no answers): `practice_questions.content`. */
export type StudentQuestionContent = ReturnType<typeof publicContent>;
export type StudentPart = StudentQuestionContent["parts"][number];
export type StudentBox = StudentPart["boxes"][number];

/** Server-only marking data: `practice_answer_keys.key`. */
export type AnswerKey = ReturnType<typeof answerKey>;

export type CatalogueTopic = { id: string; label: string; section: number; worksheets: number };
export type CataloguePaper = { paper: number; name: string; questionsPerWorksheet: number; topics: CatalogueTopic[] };
export type CatalogueSubject = { id: string; name: string; qualification: string; code: string; papers: CataloguePaper[] };

export type WorksheetSummary = {
  id: string;
  subjectId: string;
  paper: number;
  topicId: string;
  difficulty: Difficulty;
  number: number;
  marks: number;
};

export type WorksheetQuestion = { id: string; position: number; marks: number; content: StudentQuestionContent };

export type Worksheet = WorksheetSummary & {
  subjectName: string;
  paperName: string;
  topicLabel: string;
  questions: WorksheetQuestion[];
};

/** A student's attempts on one worksheet. */
export type WorksheetProgress = {
  attempts: number;
  best: { awarded: number; available: number };
  latest: { id: string; awarded: number; available: number; submittedAt: string };
};

/** Responses for a whole worksheet: question id → "<partId>/<boxId>" → input. */
export type WorksheetResponses = Record<string, Record<string, AnswerInput>>;

export type QuestionMarking = QuestionResult & { questionId: string };

/** `practice_attempts.result`. */
export type AttemptResult = { questions: QuestionMarking[] };

export type Attempt = {
  id: string;
  worksheetId: string;
  responses: WorksheetResponses;
  result: AttemptResult;
  awarded: number;
  available: number;
  submittedAt: string;
  /** XP this attempt earned (GM-4); null for attempts from before it was recorded. */
  xpAwarded: number | null;
};
