"use client";

import { unstable_rethrow } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import type { AnswerInput } from "@/features/marking/types";
import { submitWorksheetAction } from "@/features/worksheets/actions";
import { AnswerBoxInput } from "@/features/worksheets/components/answer-inputs";
import type { WorksheetQuestion, WorksheetResponses } from "@/features/worksheets/types";
import { MathText } from "@/shared/ui/math-text";
import { Diagram, QuestionText } from "@/shared/ui/question-text";

const isBlank = (value: AnswerInput | undefined): boolean => {
  if (value === undefined) return true;
  if (typeof value === "string") return value.trim() === "";
  if (Array.isArray(value)) return value.every((v) => isBlank(v as AnswerInput));
  return Object.values(value).every((v) => v.trim() === "");
};

/** Every box on the worksheet, as "questionId" + "part/box". */
const allBoxes = (questions: WorksheetQuestion[]) =>
  questions.flatMap((q) => q.content.parts.flatMap((p) => p.boxes.map((b) => ({ questionId: q.id, key: `${p.id}/${b.id}` }))));

export function WorksheetForm({ worksheetId, questions }: { worksheetId: string; questions: WorksheetQuestion[] }) {
  const draftKey = `worksheet-draft:${worksheetId}`;
  const [responses, setResponses] = useState<WorksheetResponses>({});
  const [error, setError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [pending, setPending] = useState(false);

  // restore a draft from this browser
  useEffect(() => {
    let live = true;
    // after hydration: the server render has no draft
    Promise.resolve().then(() => {
      try {
        const saved = localStorage.getItem(draftKey);
        if (live && saved) setResponses(JSON.parse(saved));
      } catch {
        // ignore a broken draft
      }
    });
    return () => {
      live = false;
    };
  }, [draftKey]);

  const setBox = useCallback(
    (questionId: string, key: string, value: AnswerInput) => {
      setResponses((prev) => {
        const next = { ...prev, [questionId]: { ...prev[questionId], [key]: value } };
        try {
          localStorage.setItem(draftKey, JSON.stringify(next));
        } catch {
          // storage full or blocked: the answers are still in the form
        }
        return next;
      });
    },
    [draftKey]
  );

  const blanks = allBoxes(questions).filter((b) => isBlank(responses[b.questionId]?.[b.key])).length;

  const submit = async () => {
    setError(null);
    setPending(true);
    // the action redirects to the results when the attempt is stored, so the
    // draft is cleared first and put back if it comes back with an error
    const draft = JSON.stringify(responses);
    const restore = (message: string) => {
      try {
        localStorage.setItem(draftKey, draft);
      } catch {
        // the answers are still in the form
      }
      setError(message);
      setConfirming(false);
      setPending(false);
    };
    try {
      localStorage.removeItem(draftKey);
    } catch {
      // nothing to clean up
    }
    // Not inside our own transition: Next runs the action and its redirect in
    // its own transition (wrapping it in ours left the redirect uncommitted).
    try {
      const result = await submitWorksheetAction(worksheetId, responses);
      restore(result.error);
    } catch (e) {
      // The redirect to the results arrives as a thrown error; Next is already
      // navigating, so stay on "Marking…" (unstable_rethrow throws only for those).
      try {
        unstable_rethrow(e);
      } catch {
        return;
      }
      restore("Couldn't reach the server. Check your connection and try again.");
    }
  };

  return (
    <form
      className="space-y-8"
      onSubmit={(e) => {
        e.preventDefault();
        if (blanks > 0 && !confirming) setConfirming(true);
        else void submit();
      }}
    >
      {questions.map((q) => (
        <section key={q.id} className="card space-y-5 p-5" data-testid={`question-${q.position}`}>
          <div className="flex items-start justify-between gap-4">
            <h2 className="text-lg font-semibold">Question {q.position}</h2>
            <span className="shrink-0 text-xs text-muted">({q.marks} marks)</span>
          </div>
          {q.content.stem ? <QuestionText text={q.content.stem} /> : null}
          {q.content.diagram ? <Diagram {...q.content.diagram} /> : null}
          {q.content.parts.map((part) => (
            <div key={part.id} className="space-y-3 border-t border-ink-800 pt-4" data-testid={`part-${q.position}-${part.id}`}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex gap-2">
                  {part.label ? <span className="font-semibold">{part.label}</span> : null}
                  <QuestionText text={part.stem} />
                </div>
                <span className="shrink-0 text-xs text-muted">({part.marks})</span>
              </div>
              {part.boxes.map((box) => {
                const inputId = `${q.id}-${part.id}-${box.id}`;
                return (
                  <div key={box.id} className="space-y-1" data-box={`${part.id}/${box.id}`}>
                    {box.label ? (
                      <label htmlFor={inputId} className="block text-sm text-muted">
                        <MathText content={box.label} className="inline" />
                      </label>
                    ) : null}
                    <AnswerBoxInput
                      id={inputId}
                      shape={box.shape}
                      value={responses[q.id]?.[`${part.id}/${box.id}`]}
                      onChange={(value) => setBox(q.id, `${part.id}/${box.id}`, value)}
                      disabled={pending}
                    />
                  </div>
                );
              })}
            </div>
          ))}
        </section>
      ))}

      <div className="sticky bottom-4 card flex flex-wrap items-center justify-between gap-3 p-4">
        <p className="text-sm text-muted" aria-live="polite">
          {error ? (
            <span className="text-red-400">{error}</span>
          ) : confirming ? (
            `${blanks} answer box${blanks === 1 ? " is" : "es are"} empty. Submit anyway?`
          ) : blanks > 0 ? (
            `${blanks} answer box${blanks === 1 ? "" : "es"} left. Your answers are saved in this browser until you submit.`
          ) : (
            "All boxes filled in."
          )}
        </p>
        <div className="flex gap-2">
          {confirming ? (
            <button type="button" className="button" onClick={() => setConfirming(false)} disabled={pending}>
              Keep working
            </button>
          ) : null}
          <button type="submit" className="button button-primary" disabled={pending}>
            {pending ? "Marking…" : confirming ? "Submit anyway" : "Submit for marking"}
          </button>
        </div>
      </div>
    </form>
  );
}
