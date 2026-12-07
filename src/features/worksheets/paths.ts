/** URLs for the worksheet flow. Static segments, so they don't clash with legacy /practice/[id] sets. */
export const cataloguePath = () => "/practice";
export const topicPath = (subjectId: string, paper: number, topicId: string) => `/practice/topics/${subjectId}/${paper}/${topicId}`;
export const worksheetPath = (worksheetId: string) => `/practice/worksheets/${worksheetId}`;
export const attemptPath = (worksheetId: string, attemptId: string) => `/practice/worksheets/${worksheetId}/attempts/${attemptId}`;

export const DIFFICULTY_LABEL = { easy: "Easy", medium: "Medium", hard: "Hard" } as const;
