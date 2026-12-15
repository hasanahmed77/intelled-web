import { MathText } from "@/shared/ui/math-text";
import { explanationSteps, markSchemeLine } from "@/shared/lib/explanation-steps";

const heading = "text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-500";

/** A part's mark scheme (mark codes picked out) and its explanation, one numbered step per line. */
export function WorkedSolution({ markScheme, explanation }: { markScheme: string[]; explanation: string }) {
  const steps = explanationSteps(explanation);
  return (
    <div className="space-y-5">
      {markScheme.length > 0 && (
        <div>
          <p className={heading}>Mark scheme</p>
          <ul className="mt-2 space-y-2">
            {markScheme.map((raw, i) => {
              const { code, text } = markSchemeLine(raw);
              return (
                <li key={i} className="flex items-baseline gap-3 leading-7">
                  {code && (
                    <span className="min-w-[2.5rem] shrink-0 rounded-md bg-accent/10 px-1.5 text-center text-xs font-semibold text-accent">
                      {code}
                    </span>
                  )}
                  <MathText content={text} className="text-zinc-300" />
                </li>
              );
            })}
          </ul>
        </div>
      )}
      {steps.length > 0 && (
        <div className="border-t border-ink-800 pt-4">
          <p className={heading}>Explanation</p>
          <ol className="mt-3 space-y-3">
            {steps.map((step, i) => (
              <li key={i} className="flex items-baseline gap-3">
                <span className="flex h-5 w-5 shrink-0 translate-y-[-1px] items-center justify-center self-start rounded-full border border-ink-700 text-[11px] font-medium text-zinc-400 mt-[5px]">
                  {i + 1}
                </span>
                <MathText content={step} className="text-[15px] leading-7 text-zinc-100" />
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
