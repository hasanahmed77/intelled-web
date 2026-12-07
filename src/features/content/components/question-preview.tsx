import { MathText } from "@/shared/ui/math-text";
import { Diagram, QuestionText } from "@/shared/ui/question-text";
import type { Sample, SampleAnswer } from "@/features/content/review-snapshot";

function Answer({ answer }: { answer: SampleAnswer }) {
  return "diagram" in answer ? <Diagram {...answer.diagram} /> : <MathText content={answer.text} className="font-mono text-sm" />;
}

/** One generated question as the reviewer sees it: question, then answers, mark scheme and explanation. */
export function QuestionPreview({ sample }: { sample: Sample }) {
  return (
    <div className="space-y-5" data-testid="question-preview">
      {sample.stem ? <QuestionText text={sample.stem} /> : null}
      {sample.diagram ? <Diagram {...sample.diagram} /> : null}
      {sample.parts.map((part) => (
        <div key={part.id} className="space-y-3 border-t border-ink-800 pt-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex gap-2">
              {part.label ? <span className="font-semibold">{part.label}</span> : null}
              <QuestionText text={part.stem} />
            </div>
            <span className="shrink-0 text-xs text-muted">({part.marks})</span>
          </div>
          <div className="space-y-3 rounded-xl border border-ink-700 bg-ink-950/60 p-4 text-sm">
            {part.boxes.map((box) => (
              <div key={box.id} className="space-y-1">
                <div className="flex flex-wrap items-baseline gap-1 text-xs uppercase tracking-widest text-muted">
                  <span>Answer</span>
                  {box.label ? <MathText content={box.label} className="inline normal-case tracking-normal" /> : <span>({box.id})</span>}
                  {box.followThrough ? <span className="ml-2 text-accent">ft</span> : null}
                </div>
                <Answer answer={box.answer} />
                {box.mistakes.map((m, i) => (
                  <div key={i} className="flex gap-1 text-xs text-zinc-400">
                    <span className="shrink-0">Known mistake:</span>
                    <MathText content={m} className="inline" />
                  </div>
                ))}
              </div>
            ))}
            <div className="space-y-1 border-t border-ink-800 pt-3">
              <p className="text-xs uppercase tracking-widest text-muted">Mark scheme</p>
              {part.markScheme.map((m, i) => (
                <MathText key={i} content={m} />
              ))}
            </div>
            <div className="space-y-1 border-t border-ink-800 pt-3">
              <p className="text-xs uppercase tracking-widest text-muted">Explanation</p>
              <QuestionText text={part.explanation} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
