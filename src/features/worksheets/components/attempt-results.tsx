import { renderVenn } from "@/features/content/diagrams/venn";
import { gapPieces } from "@/features/marking/answers/gaps";
import { LayoutOutcome } from "@/features/worksheets/components/layout-outcome";
import { OptionContent, optionLetter } from "@/features/worksheets/components/options";
import { canonicalAnswer } from "@/features/marking/check";
import type { BoxResult } from "@/features/marking/mark";
import type { AnswerInput, AnswerSpec, VennLayout, WrittenSpec } from "@/features/marking/types";
import type { KeyedQuestion } from "@/features/worksheets/marking";
import type { Attempt, BoxShape, WorksheetQuestion } from "@/features/worksheets/types";
import { regionLabel } from "@/features/worksheets/venn-regions";
import { WorkedSolution } from "@/shared/ui/worked-solution";
import { MathText } from "@/shared/ui/math-text";
import { Diagram, QuestionText } from "@/shared/ui/question-text";

const MATH_TYPES = new Set(["expression", "equation", "inequality"]);

/** A student's (or the correct) answer for a non-Venn box, as text. */
function AnswerText({ value, shape }: { value: AnswerInput | undefined; shape: BoxShape }) {
  if (value === undefined || (typeof value === "string" && !value.trim())) return <span className="text-muted">(blank)</span>;
  if (shape.type === "choice" && typeof value === "string") {
    const index = shape.options.findIndex((o) => o.id === value);
    if (index < 0) return <span className="text-muted">(no option)</span>;
    return (
      <span className="inline-flex items-center gap-2" data-testid="choice-answer">
        <span className="font-semibold">{optionLetter(index)}</span>
        <OptionContent option={shape.options[index]} />
      </span>
    );
  }
  if (typeof value === "string") {
    return MATH_TYPES.has(shape.type) ? <MathText content={`\\(${value}\\)`} className="inline" /> : <span className="font-mono">{value}</span>;
  }
  if (Array.isArray(value) && value.every((v) => Array.isArray(v))) {
    return <span className="font-mono">{(value as string[][]).map((row) => `[${row.join(", ")}]`).join(" ")}</span>;
  }
  if (Array.isArray(value)) return <span className="font-mono">({(value as string[]).join(", ")})</span>;
  return null;
}

function VennAnswer({ value, shape, regions, title }: { value: Record<string, string>; shape: Extract<BoxShape, { type: "venn" }>; regions?: Record<string, boolean>; title: string }) {
  const svg = renderVenn({ sets: shape.sets, layout: shape.layout as VennLayout, values: value });
  return (
    <div className="space-y-2">
      <p className="text-xs uppercase tracking-widest text-muted">{title}</p>
      <Diagram svg={svg} alt={title} className="max-w-xs" />
      {regions ? (
        <ul className="grid gap-x-4 text-xs sm:grid-cols-2">
          {shape.regions.map((key) => (
            <li key={key} className={regions[key] ? "text-emerald-400" : "text-red-400"}>
              {regions[key] ? "✓" : "✗"} {regionLabel(key, shape.sets, shape.layout)}: {value[key]?.trim() || "(blank)"}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

/** The sentence as the student filled it: each gap's word marked, with the answer when wrong (M-15). */
function GapsOutcome({ shape, given, expected, regions }: { shape: Extract<BoxShape, { type: "gaps" }>; given: AnswerInput | undefined; expected: AnswerInput; regions?: Record<string, boolean> }) {
  const named = (input: AnswerInput | undefined): Record<string, string> =>
    input && typeof input === "object" && !Array.isArray(input) ? input : {};
  return (
    <div className="text-sm leading-relaxed [&>div]:inline" data-testid="gaps-result">
      {gapPieces(shape.text).map((piece, i) => {
        if ("text" in piece) return <MathText key={i} content={piece.text} className="inline whitespace-pre-wrap" />;
        const right = regions?.[piece.gap] === true;
        const word = named(given)[piece.gap]?.trim();
        return (
          <span key={i} data-testid="gap-result" data-right={right ? "true" : "false"} className={`mx-0.5 font-semibold ${right ? "text-emerald-400" : "text-red-400"}`}>
            {right ? "✓" : "✗"} {word || "(blank)"}
            {!right ? <span className="font-normal text-muted"> (answer: {named(expected)[piece.gap]})</span> : null}
          </span>
        );
      })}
    </div>
  );
}

/** Boxes marked item by item (M-14): each row, link or stage with what was given and, if wrong, the answer. */
const ITEM_TYPES = new Set(["tick-table", "match", "order", "select"]);

function ItemsOutcome({ shape, given, expected, regions }: { shape: BoxShape; given: AnswerInput | undefined; expected: AnswerInput; regions?: Record<string, boolean> }) {
  const named = (input: AnswerInput | undefined): Record<string, string> =>
    input && typeof input === "object" && !Array.isArray(input) ? input : {};
  let rows: Array<{ id: string; label: string; given: string; expected: string; right: boolean }> = [];
  if (shape.type === "tick-table") {
    const columnText = (ids: string) =>
      ids.split(",").filter(Boolean).map((c) => shape.columns.find((col) => col.id === c)?.text ?? c).join(", ") || "(no tick)";
    rows = shape.rows.map((row) => ({
      id: row.id,
      label: row.text,
      given: columnText(named(given)[row.id] ?? ""),
      expected: columnText(named(expected)[row.id] ?? ""),
      right: regions?.[row.id] === true
    }));
  } else if (shape.type === "match") {
    const rightText = (id: string | undefined) => shape.right.find((r) => r.id === id)?.text ?? "(blank)";
    rows = shape.left.map((item) => ({
      id: item.id,
      label: item.text,
      given: rightText(named(given)[item.id]),
      expected: rightText(named(expected)[item.id]),
      right: regions?.[item.id] === true
    }));
  } else if (shape.type === "order") {
    rows = shape.items.map((item) => ({
      id: item.id,
      label: item.text,
      given: named(given)[item.id]?.trim() || "(blank)",
      expected: named(expected)[item.id] ?? "",
      right: regions?.[item.id] === true
    }));
  } else if (shape.type === "select") {
    const ticked = Array.isArray(given) ? (given as string[]) : typeof given === "string" ? given.split(",") : [];
    const answers = Array.isArray(expected) ? (expected as string[]) : [];
    rows = shape.options.map((option, i) => {
      const tick = ticked.includes(option.id);
      const should = answers.includes(option.id);
      return {
        id: option.id,
        label: `${optionLetter(i)}. ${option.text ?? option.alt ?? ""}`,
        given: tick ? "ticked" : "not ticked",
        expected: should ? "tick" : "no tick",
        right: tick === should
      };
    });
  }
  return (
    <ul className="space-y-1 text-sm" data-testid="item-results">
      {rows.map((row) => (
        <li key={row.id} className="flex flex-wrap items-baseline gap-2" data-testid="item-result" data-right={row.right ? "true" : "false"}>
          <span className={row.right ? "text-emerald-400" : "text-red-400"} aria-hidden>
            {row.right ? "✓" : "✗"}
          </span>
          <MathText content={row.label} className="inline" />
          <span className="text-muted">→</span>
          <span>{row.given}</span>
          {!row.right ? <span className="text-muted">(answer: {row.expected})</span> : null}
        </li>
      ))}
    </ul>
  );
}

/** A written answer: what the student wrote, then each mark-scheme point and how it was decided. */
function WrittenOutcome({ spec, given, result }: { spec: WrittenSpec; given: AnswerInput | undefined; result: BoxResult | undefined }) {
  const text = typeof given === "string" ? given.trim() : "";
  return (
    <div className="space-y-3">
      {text ? <p className="whitespace-pre-wrap rounded-lg bg-ink-950/60 p-3 text-sm">{text}</p> : <span className="text-sm text-muted">(blank)</span>}
      <ul className="space-y-1.5 text-sm" data-testid="written-points">
        {spec.points.map((point) => {
          const outcome = result?.points?.[point.id];
          const met = outcome?.met === true;
          return (
            <li key={point.id} className="flex gap-2" data-testid="written-point" data-met={met ? "true" : "false"}>
              <span className={met ? "text-emerald-400" : outcome?.by === "unchecked" ? "text-amber-300" : "text-red-400"} aria-hidden>
                {met ? "✓" : outcome?.by === "unchecked" ? "?" : "✗"}
              </span>
              <span>
                <span className={met ? "" : "text-muted"}>{point.text}</span>
                {met && outcome?.quote ? <span className="text-muted"> — you wrote “{outcome.quote}”</span> : null}
                {outcome?.by === "ai" ? <span className="ml-2 text-xs text-accent">checked by AI</span> : null}
                {outcome?.by === "unchecked" ? <span className="ml-2 text-xs text-amber-300">couldn&apos;t be checked</span> : null}
              </span>
            </li>
          );
        })}
      </ul>
      {result?.correct !== true ? (
        <details className="text-sm">
          <summary className="cursor-pointer text-muted">Model answer</summary>
          <p className="mt-2 whitespace-pre-wrap">{spec.modelAnswer}</p>
        </details>
      ) : null}
    </div>
  );
}

function BoxOutcome({
  label,
  shape,
  spec,
  given,
  result
}: {
  label?: string;
  shape: BoxShape;
  spec: AnswerSpec;
  given: AnswerInput | undefined;
  result: BoxResult | undefined;
}) {
  const correct = result?.correct === true;
  const expected = canonicalAnswer(spec);
  return (
    <div className="space-y-2 rounded-xl border border-ink-800 p-3" data-testid="box-result" data-correct={correct ? "true" : "false"}>
      <div className="flex flex-wrap items-baseline gap-2 text-sm">
        <span className={correct ? "text-emerald-400" : "text-red-400"} aria-label={correct ? "Correct" : "Not correct"}>
          {correct ? "✓" : "✗"}
        </span>
        {label ? <MathText content={label} className="inline text-muted" /> : null}
        {shape.type !== "venn" && shape.type !== "layout" && shape.type !== "gaps" && spec.type !== "written" && !ITEM_TYPES.has(shape.type) ? <AnswerText value={given} shape={shape} /> : null}
        {result?.followThrough ? <span className="text-xs text-accent">follow-through</span> : null}
      </div>
      {spec.type === "written" ? (
        <WrittenOutcome spec={spec} given={given} result={result} />
      ) : spec.type === "layout" ? (
        <LayoutOutcome spec={spec} given={given} result={result?.layout} correct={correct} />
      ) : shape.type === "gaps" ? (
        <GapsOutcome shape={shape} given={given} expected={expected} regions={result?.regions} />
      ) : ITEM_TYPES.has(shape.type) ? (
        <ItemsOutcome shape={shape} given={given} expected={expected} regions={result?.regions} />
      ) : shape.type === "venn" ? (
        <div className="grid gap-4 md:grid-cols-2">
          <VennAnswer title="Your diagram" value={(given as Record<string, string>) ?? {}} shape={shape} regions={result?.regions} />
          {!correct ? <VennAnswer title="Correct diagram" value={expected as Record<string, string>} shape={shape} /> : null}
        </div>
      ) : !correct && !result?.followThrough ? (
        <div className="flex flex-wrap items-baseline gap-1 text-sm">
          <span className="text-muted">Answer:</span>
          <AnswerText value={expected} shape={shape} />
        </div>
      ) : null}
      {result?.feedback ? <MathText content={result.feedback} className="text-sm text-amber-300" /> : null}
    </div>
  );
}

export function AttemptResults({ attempt, questions, keys }: { attempt: Attempt; questions: WorksheetQuestion[]; keys: KeyedQuestion[] }) {
  const keyFor = new Map(keys.map((k) => [k.id, k.key]));
  const resultFor = new Map(attempt.result.questions.map((r) => [r.questionId, r]));
  return (
    <div className="space-y-8">
      {questions.map((q) => {
        const key = keyFor.get(q.id);
        const result = resultFor.get(q.id);
        if (!key || !result) return null;
        return (
          <section key={q.id} className="card space-y-5 p-5" data-testid={`result-${q.position}`}>
            <div className="flex items-start justify-between gap-4">
              <h2 className="text-lg font-semibold">Question {q.position}</h2>
              <span className="shrink-0 font-semibold" data-testid="question-score">
                {result.awarded}/{result.available}
              </span>
            </div>
            {q.content.stem ? <QuestionText text={q.content.stem} /> : null}
            {q.content.diagram ? <Diagram {...q.content.diagram} /> : null}
            {q.content.parts.map((part) => {
              const partKey = key.parts.find((p) => p.id === part.id);
              const partResult = result.parts.find((p) => p.partId === part.id);
              if (!partKey || !partResult) return null;
              const full = partResult.awarded === partResult.available;
              return (
                <div key={part.id} className="space-y-3 border-t border-ink-800 pt-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex gap-2">
                      {part.label ? <span className="font-semibold">{part.label}</span> : null}
                      <QuestionText text={part.stem} />
                    </div>
                    <span className={`shrink-0 text-sm ${full ? "text-emerald-400" : "text-amber-300"}`}>
                      {partResult.awarded}/{partResult.available}
                    </span>
                  </div>
                  {part.boxes.map((box) => {
                    const spec = partKey.boxes.find((b) => b.id === box.id)?.answer;
                    if (!spec) return null;
                    return (
                      <BoxOutcome
                        key={box.id}
                        label={box.label}
                        shape={box.shape}
                        spec={spec}
                        given={attempt.responses[q.id]?.[`${part.id}/${box.id}`]}
                        result={partResult.boxes.find((b) => b.boxId === box.id)}
                      />
                    );
                  })}
                  <details className="rounded-xl bg-ink-950/60 p-3 text-sm" open={!full}>
                    <summary className="cursor-pointer text-muted">Mark scheme and explanation</summary>
                    <div className="mt-4">
                      <WorkedSolution markScheme={partKey.markScheme} explanation={partKey.explanation} />
                    </div>
                  </details>
                </div>
              );
            })}
          </section>
        );
      })}
    </div>
  );
}
