/**
 * URLs for the worksheet flow. Static segments, so they don't clash with legacy /practice/[id] sets.
 * Results aren't nested under the worksheet: Next 16 left a navigation from a
 * page into its own child route uncommitted (the form stuck on "Marking…").
 */
export const cataloguePath = (subjectId?: string) => (subjectId ? `/practice?subject=${subjectId}` : "/practice");
export const topicPath = (subjectId: string, paper: number, topicId: string) => `/practice/topics/${subjectId}/${paper}/${topicId}`;
export const worksheetPath = (worksheetId: string) => `/practice/worksheets/${worksheetId}`;
export const attemptPath = (attemptId: string) => `/practice/attempts/${attemptId}`;

export const DIFFICULTY_LABEL = { easy: "Easy", medium: "Medium", hard: "Hard" } as const;
