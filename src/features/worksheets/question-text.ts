import type { StudentQuestionContent } from "@/features/worksheets/types";

/** The question and one part as the student saw them, as plain text (for a second opinion on a written answer). */
export function questionText(content: StudentQuestionContent | undefined, partId: string): string {
  if (!content) return "";
  const part = content.parts.find((p) => p.id === partId);
  return [content.stem, part ? `${part.label} ${part.stem}`.trim() : "", part ? `[${part.marks} marks]` : ""]
    .filter(Boolean)
    .join("\n");
}
