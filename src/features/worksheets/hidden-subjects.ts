/**
 * Subjects kept in the database but not shown (owner decision 2026-12-25: maths only for now).
 * Hidden means no catalogue entry, topic page, worksheet, submission or results page; questions
 * and past attempts stay as they are. To bring a subject back, take it off this list.
 */
export const HIDDEN_SUBJECTS: readonly string[] = ["physics", "chemistry", "accounting", "ial-chemistry", "ial-physics", "ial-accounting"];

export const isHiddenSubject = (subjectId: string) => HIDDEN_SUBJECTS.includes(subjectId);
