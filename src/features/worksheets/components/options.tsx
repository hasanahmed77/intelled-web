import type { BoxShape } from "@/features/worksheets/types";
import { MathText } from "@/shared/ui/math-text";
import { Diagram } from "@/shared/ui/question-text";

/** An option as the student sees it (choice and select boxes). */
export type ShownOption = Extract<BoxShape, { options: unknown }>["options"][number];

/** A, B, C … for the option at a position. */
export const optionLetter = (index: number) => String.fromCharCode(65 + index);

/** What an option shows: its text (inline LaTeX) and/or a small picture. */
export function OptionContent({ option }: { option: ShownOption }) {
  return (
    <span className="flex flex-wrap items-center gap-3">
      {option.svg ? <Diagram svg={option.svg} alt={option.alt ?? ""} className="w-28" /> : null}
      {option.text ? <MathText content={option.text} className="inline" /> : null}
    </span>
  );
}
