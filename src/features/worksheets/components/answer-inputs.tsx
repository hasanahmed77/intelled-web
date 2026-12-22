"use client";

import { createElement, useEffect, useRef, useState } from "react";
import { renderVenn } from "@/features/content/diagrams/venn";
import { gapPieces } from "@/features/marking/answers/gaps";
import { SET_SYMBOLS } from "@/features/content/keypads";
import type { AnswerInput, VennLayout } from "@/features/marking/types";
import { MAX_INPUT_CHARACTERS, MAX_WRITTEN_CHARACTERS } from "@/features/worksheets/limits";
import type { BoxShape } from "@/features/worksheets/types";
import { regionLabel } from "@/features/worksheets/venn-regions";
import { LayoutBox } from "@/features/worksheets/components/layout-box";
import { OptionContent, optionLetter } from "@/features/worksheets/components/options";
import { MathText } from "@/shared/ui/math-text";
import { Diagram } from "@/shared/ui/question-text";

type InputProps<T extends AnswerInput> = { id: string; value: T | undefined; onChange: (value: T) => void; disabled?: boolean };

const PLACEHOLDER: Partial<Record<BoxShape["type"], string>> = {
  number: "e.g. 12 or 3.5",
  exact: "e.g. 3/4 or 2√3",
  irrational: "e.g. √7 or 2π",
  set: "e.g. 2, 5, 7",
  text: "Your answer",
  unit: "Unit",
  formula: "In words or symbols",
  "chem-formula": "Formula: numbers as normal, a charge after a space",
  "chem-equation": "Use + between substances and -> for the arrow",
  "word-equation": "Names, with + and ->",
  "electron-config": "Shells separated by dots"
};

function TextBox({ id, value, onChange, disabled, placeholder, mono }: InputProps<string> & { placeholder?: string; mono?: boolean }) {
  return (
    <input
      id={id}
      className={`input ${mono ? "font-mono" : ""}`}
      value={value ?? ""}
      maxLength={MAX_INPUT_CHARACTERS}
      placeholder={placeholder}
      disabled={disabled}
      autoComplete="off"
      spellCheck={false}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}

/** A written ("explain") answer in sentences. */
function WrittenBox({ id, value, onChange, disabled }: InputProps<string>) {
  const length = value?.length ?? 0;
  return (
    <div className="space-y-1">
      <textarea
        id={id}
        className="input min-h-32 leading-relaxed"
        rows={5}
        value={value ?? ""}
        maxLength={MAX_WRITTEN_CHARACTERS}
        placeholder="Write your answer in full sentences."
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
      />
      {length > MAX_WRITTEN_CHARACTERS * 0.8 ? (
        <p className="text-right text-xs text-muted">
          {length}/{MAX_WRITTEN_CHARACTERS}
        </p>
      ) : null}
    </div>
  );
}

/** Text box with a fixed keypad of set symbols. */
function SymbolBox(props: InputProps<string>) {
  const ref = useRef<HTMLInputElement>(null);
  const insert = (symbol: string) => {
    const el = ref.current;
    const current = props.value ?? "";
    const at = el?.selectionStart ?? current.length;
    const end = el?.selectionEnd ?? at;
    props.onChange(current.slice(0, at) + symbol + current.slice(end));
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(at + symbol.length, at + symbol.length);
    });
  };
  return (
    <div className="space-y-2">
      <input
        ref={ref}
        id={props.id}
        className="input text-lg"
        value={props.value ?? ""}
        maxLength={MAX_INPUT_CHARACTERS}
        disabled={props.disabled}
        autoComplete="off"
        onChange={(e) => props.onChange(e.target.value)}
      />
      <div className="flex flex-wrap gap-1" role="group" aria-label="Set symbols">
        {SET_SYMBOLS.map((s) => (
          <button
            key={s}
            type="button"
            className="h-9 w-9 rounded-lg border border-ink-700 text-lg hover:border-accent disabled:opacity-50"
            disabled={props.disabled}
            onClick={() => insert(s)}
            aria-label={`Insert ${s}`}
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}

/**
 * Maths input: MathLive's <math-field> (loaded from the layout) gives LaTeX,
 * which the marker reads. Falls back to a plain text box until it's loaded.
 */
function MathBox({ id, value, onChange, disabled }: InputProps<string>) {
  const [ready, setReady] = useState(false);
  const [field, setField] = useState<(HTMLElement & { value: string; setValue: (v: string) => void }) | null>(null);

  useEffect(() => {
    if (typeof customElements === "undefined") return;
    let live = true;
    customElements.whenDefined("math-field").then(() => live && setReady(true));
    return () => {
      live = false;
    };
  }, []);

  useEffect(() => {
    if (!field) return;
    if (field.value !== (value ?? "")) field.setValue(value ?? "");
    const handle = () => onChange(field.value);
    field.addEventListener("input", handle);
    return () => field.removeEventListener("input", handle);
  }, [field, value, onChange]);

  if (!ready) return <TextBox id={id} value={value} onChange={onChange} disabled={disabled} placeholder="e.g. 2x + 3" mono />;
  return createElement("math-field", {
    ref: setField,
    id,
    "aria-label": "Maths answer",
    "math-virtual-keyboard-policy": "auto",
    "read-only": disabled ? "" : undefined,
    class: "input block min-h-[2.75rem] text-lg"
  });
}

function TupleBox({ id, value, onChange, disabled, length }: InputProps<string[]> & { length: number }) {
  const items = value ?? Array.from({ length }, () => "");
  return (
    <div className="flex items-center gap-1 text-lg">
      <span>(</span>
      {items.map((item, i) => (
        <span key={i} className="flex items-center gap-1">
          <input
            id={i === 0 ? id : undefined}
            aria-label={`Value ${i + 1}`}
            className="input w-20 text-center"
            value={item}
            maxLength={MAX_INPUT_CHARACTERS}
            disabled={disabled}
            onChange={(e) => onChange(items.map((x, j) => (j === i ? e.target.value : x)))}
          />
          {i < items.length - 1 ? <span>,</span> : null}
        </span>
      ))}
      <span>)</span>
    </div>
  );
}

function MatrixBox({ id, value, onChange, disabled, rows, columns }: InputProps<string[][]> & { rows: number; columns: number }) {
  const grid = value ?? Array.from({ length: rows }, () => Array.from({ length: columns }, () => ""));
  return (
    <div className="inline-flex items-stretch gap-1">
      <span className="w-2 rounded-l border-y border-l border-current" />
      <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
        {grid.flatMap((row, r) =>
          row.map((cell, c) => (
            <input
              key={`${r}-${c}`}
              id={r === 0 && c === 0 ? id : undefined}
              aria-label={`Row ${r + 1}, column ${c + 1}`}
              className="input w-16 text-center"
              value={cell}
              maxLength={MAX_INPUT_CHARACTERS}
              disabled={disabled}
              onChange={(e) => onChange(grid.map((rr, i) => rr.map((x, j) => (i === r && j === c ? e.target.value : x))))}
            />
          ))
        )}
      </div>
      <span className="w-2 rounded-r border-y border-r border-current" />
    </div>
  );
}

/** A Venn diagram to fill in: one box per region, drawn live into the diagram. */
export function VennBox({
  id,
  value,
  onChange,
  disabled,
  shape
}: InputProps<Record<string, string>> & { shape: Extract<BoxShape, { type: "venn" }> }) {
  const values = value ?? {};
  const svg = renderVenn({ sets: shape.sets, layout: shape.layout as VennLayout, values });
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Diagram svg={svg} alt="Your Venn diagram so far" className="max-w-sm" />
      <div className="space-y-2">
        <p className="text-xs text-muted">
          {shape.entry === "elements"
            ? "List the members in each region, separated by commas. Leave a region empty if nothing goes there."
            : "Write the number in each region (an expression in x where needed). Write 0 for an empty region: a blank is marked wrong."}
        </p>
        {shape.regions.map((key, i) => (
          <label key={key} className="grid grid-cols-[9rem_1fr] items-center gap-2 text-sm">
            <span>{regionLabel(key, shape.sets, shape.layout)}</span>
            <input
              id={i === 0 ? id : undefined}
              className="input"
              data-region={key}
              value={values[key] ?? ""}
              maxLength={MAX_INPUT_CHARACTERS}
              disabled={disabled}
              autoComplete="off"
              onChange={(e) => onChange({ ...values, [key]: e.target.value })}
            />
          </label>
        ))}
      </div>
    </div>
  );
}

/** Multiple choice: one radio per option, lettered A, B, C … in the order shown. */
function ChoiceBox({ id, value, onChange, disabled, shape }: InputProps<string> & { shape: Extract<BoxShape, { options: unknown }> }) {
  return (
    <div role="radiogroup" aria-label="Choose one answer" className="grid gap-2">
      {shape.options.map((option, i) => (
        <label
          key={option.id}
          className={`flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2 ${
            value === option.id ? "border-accent bg-accent/10" : "border-ink-700 hover:border-ink-500"
          }`}
        >
          <input
            type="radio"
            id={i === 0 ? id : undefined}
            name={id}
            value={option.id}
            checked={value === option.id}
            disabled={disabled}
            onChange={() => onChange(option.id)}
            aria-label={`Option ${optionLetter(i)}`}
          />
          <span className="font-semibold">{optionLetter(i)}</span>
          <OptionContent option={option} />
        </label>
      ))}
    </div>
  );
}

/** Tick every correct statement: one checkbox per option. */
function SelectBox({ id, value, onChange, disabled, shape }: InputProps<string[]> & { shape: Extract<BoxShape, { options: unknown }> }) {
  const ticked = value ?? [];
  return (
    <div role="group" aria-label="Tick every correct answer" className="grid gap-2">
      {shape.options.map((option, i) => (
        <label
          key={option.id}
          className={`flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2 ${
            ticked.includes(option.id) ? "border-accent bg-accent/10" : "border-ink-700 hover:border-ink-500"
          }`}
        >
          <input
            type="checkbox"
            id={i === 0 ? id : undefined}
            value={option.id}
            checked={ticked.includes(option.id)}
            disabled={disabled}
            onChange={(e) => onChange(e.target.checked ? [...ticked, option.id] : ticked.filter((t) => t !== option.id))}
            aria-label={`Option ${optionLetter(i)}`}
          />
          <span className="font-semibold">{optionLetter(i)}</span>
          <OptionContent option={option} />
        </label>
      ))}
    </div>
  );
}

/** A tick table: a checkbox per cell (a row may get more than one tick; Pearson then gives that row 0). */
function TickTableBox({
  id,
  value,
  onChange,
  disabled,
  shape
}: InputProps<Record<string, string>> & { shape: Extract<BoxShape, { type: "tick-table" }> }) {
  const values = value ?? {};
  const ticks = (row: string) => (values[row] ?? "").split(",").filter(Boolean);
  const toggle = (row: string, column: string, on: boolean) => {
    const next = on ? [...ticks(row), column] : ticks(row).filter((c) => c !== column);
    onChange({ ...values, [row]: shape.columns.map((c) => c.id).filter((c) => next.includes(c)).join(",") });
  };
  return (
    <div className="overflow-x-auto">
      <table className="text-sm">
        <thead>
          <tr>
            <th className="p-2" />
            {shape.columns.map((column) => (
              <th key={column.id} scope="col" className="p-2 text-center font-medium">
                <MathText content={column.text} className="inline" />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {shape.rows.map((row, r) => (
            <tr key={row.id} className="border-t border-ink-800">
              <th scope="row" className="p-2 text-left font-normal">
                <MathText content={row.text} className="inline" />
              </th>
              {shape.columns.map((column, c) => (
                <td key={column.id} className="p-2 text-center">
                  <input
                    type="checkbox"
                    id={r === 0 && c === 0 ? id : undefined}
                    className="h-5 w-5"
                    data-row={row.id}
                    data-column={column.id}
                    checked={ticks(row.id).includes(column.id)}
                    disabled={disabled}
                    aria-label={`${row.text}: ${column.text}`}
                    onChange={(e) => toggle(row.id, column.id, e.target.checked)}
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {shape.mode === "one" ? <p className="mt-1 text-xs text-muted">One tick in each row.</p> : null}
    </div>
  );
}

/** One dropdown per item: a match from the right-hand list, or a position 1 to n. */
function PickPerItem({
  id,
  value,
  onChange,
  disabled,
  items,
  choices,
  label
}: InputProps<Record<string, string>> & { items: Array<{ id: string; text: string }>; choices: Array<{ id: string; text: string }>; label: string }) {
  const values = value ?? {};
  return (
    <div className="grid gap-2">
      {items.map((item, i) => (
        <label key={item.id} className="grid items-center gap-2 text-sm sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <MathText content={item.text} />
          <select
            id={i === 0 ? id : undefined}
            className="input"
            data-item={item.id}
            value={values[item.id] ?? ""}
            disabled={disabled}
            aria-label={`${label} for ${item.text}`}
            onChange={(e) => onChange({ ...values, [item.id]: e.target.value })}
          >
            <option value="">Choose…</option>
            {choices.map((choice) => (
              <option key={choice.id} value={choice.id}>
                {choice.text}
              </option>
            ))}
          </select>
        </label>
      ))}
    </div>
  );
}

/** A sentence with a dropdown in each gap, filled from the gap's word list. */
function GapsBox({ id, value, onChange, disabled, shape }: InputProps<Record<string, string>> & { shape: Extract<BoxShape, { type: "gaps" }> }) {
  const values = value ?? {};
  const order = shape.gaps.map((g) => g.id);
  return (
    <div className="leading-loose [&>div]:inline">
      {gapPieces(shape.text).map((piece, i) => {
        if ("text" in piece) return <MathText key={i} content={piece.text} className="inline whitespace-pre-wrap" />;
        const gap = shape.gaps.find((g) => g.id === piece.gap);
        const n = order.indexOf(piece.gap);
        return (
          <select
            key={i}
            id={n === 0 ? id : undefined}
            className="input mx-1 inline-block w-auto py-1"
            data-gap={piece.gap}
            aria-label={`Gap ${n + 1}`}
            value={values[piece.gap] ?? ""}
            disabled={disabled}
            onChange={(e) => onChange({ ...values, [piece.gap]: e.target.value })}
          >
            <option value="">Choose…</option>
            {(shape.words[gap?.words ?? ""] ?? []).map((word) => (
              <option key={word} value={word}>
                {word}
              </option>
            ))}
          </select>
        );
      })}
    </div>
  );
}

/** The right input for a box's shape. */
export function AnswerBoxInput({
  id,
  shape,
  value,
  onChange,
  disabled
}: {
  id: string;
  shape: BoxShape;
  value: AnswerInput | undefined;
  onChange: (value: AnswerInput) => void;
  disabled?: boolean;
}) {
  const common = { id, onChange, disabled };
  switch (shape.type) {
    case "expression":
    case "equation":
    case "inequality":
      return <MathBox {...common} value={value as string | undefined} />;
    case "text":
      return shape.palette === "sets" ? (
        <SymbolBox {...common} value={value as string | undefined} />
      ) : (
        <TextBox {...common} value={value as string | undefined} placeholder={PLACEHOLDER.text} />
      );
    case "tuple":
      return <TupleBox {...common} value={value as string[] | undefined} length={shape.length} />;
    case "matrix":
      return <MatrixBox {...common} value={value as string[][] | undefined} rows={shape.rows} columns={shape.columns} />;
    case "venn":
      return <VennBox {...common} value={value as Record<string, string> | undefined} shape={shape} />;
    case "written":
      return <WrittenBox {...common} value={value as string | undefined} />;
    case "choice":
      return <ChoiceBox {...common} value={value as string | undefined} shape={shape} />;
    case "select":
      return <SelectBox {...common} value={value as string[] | undefined} shape={shape} />;
    case "tick-table":
      return <TickTableBox {...common} value={value as Record<string, string> | undefined} shape={shape} />;
    case "layout":
      return <LayoutBox {...common} value={value as Record<string, string> | undefined} form={shape.form} />;
    case "gaps":
      return <GapsBox {...common} value={value as Record<string, string> | undefined} shape={shape} />;
    case "match":
      return <PickPerItem {...common} value={value as Record<string, string> | undefined} items={shape.left} choices={shape.right} label="Match" />;
    case "order":
      return (
        <PickPerItem
          {...common}
          value={value as Record<string, string> | undefined}
          items={shape.items}
          choices={shape.items.map((_, i) => ({ id: String(i + 1), text: String(i + 1) }))}
          label="Position"
        />
      );
    case "number":
      return (
        <TextBox
          {...common}
          value={value as string | undefined}
          placeholder={shape.withUnit ? "Value and its unit" : PLACEHOLDER.number}
          mono
        />
      );
    default:
      return <TextBox {...common} value={value as string | undefined} placeholder={PLACEHOLDER[shape.type]} mono />;
  }
}
