"use client";

import type { KeyboardEvent } from "react";
import { ACCOUNT_NAMES } from "@/features/marking/answers/labels";
import { formatMoney, parseMoney } from "@/features/marking/answers/layout";
import type { LayoutForm, LayoutSection } from "@/features/marking/types";
import { firstKey, layoutGroups, moneyGrid, sectionColumns } from "@/features/worksheets/layout-shape";

type Props = { id: string; form: LayoutForm; value: Record<string, string> | undefined; onChange: (value: Record<string, string>) => void; disabled?: boolean };

// tighter than other inputs: an account has dozens of cells
const CELL = "input min-w-0 !rounded-lg !px-2 !py-1.5 text-sm";

/** Enter moves to the next cell instead of submitting the worksheet. */
function nextCell(e: KeyboardEvent<HTMLDivElement>) {
  if (e.key !== "Enter" || !(e.target instanceof HTMLInputElement)) return;
  e.preventDefault();
  const cells = [...e.currentTarget.querySelectorAll<HTMLInputElement>("input:not([disabled])")];
  cells[cells.indexOf(e.target) + 1]?.focus();
}

/**
 * An accounting layout to fill in (M-26): ledger account, journal, cash book or statement. On a
 * phone each row takes two lines (details, then date and amounts) and the credit side goes under
 * the debit side.
 */
export function LayoutBox({ id, form, value, onChange, disabled }: Props) {
  const values = value ?? {};
  const set = (key: string, text: string) => onChange({ ...values, [key]: text });
  const listId = `${id}-names`;
  const firstCell = firstKey(form);
  const cell = (key: string, label: string, className: string, props: { list?: string; placeholder?: string; money?: boolean }) => (
    <input
        key={key}
        id={key === firstCell ? id : undefined}
        data-cell={key}
        className={`${CELL} ${className}`}
        value={values[key] ?? ""}
        maxLength={60}
        placeholder={props.placeholder}
        list={props.list}
        inputMode={props.money && !form.negatives ? "decimal" : "text"}
        enterKeyHint="next"
        aria-label={label}
        disabled={disabled}
        autoComplete="off"
        spellCheck={false}
        onChange={(e) => set(key, e.target.value)}
      />
  );

  const money = (key: string, section: LayoutSection, where: string, given?: Record<string, number>) => {
    const columns = sectionColumns(form, section);
    return (
      <div className="grid gap-1" style={moneyGrid(columns.length)}>
        {columns.map((c) =>
          given ? (
            <span key={c.id} className="px-2 py-1.5 text-right font-mono text-sm">
              {given[c.id] === undefined ? "" : formatMoney(given[c.id])}
            </span>
          ) : (
            cell(`${key}.${c.id}`, `${where}, ${c.label}`, "text-right font-mono", { placeholder: c.label, money: true })
          )
        )}
      </div>
    );
  };

  const total = (section: LayoutSection, column: string) => {
    const keys = [...(section.lines ?? []).filter((l) => !l.given).map((l) => l.id), ...Array.from({ length: section.rows ?? 0 }, (_, i) => `${section.id}.${i}`)];
    const printed = (section.lines ?? []).reduce((sum, l) => sum + (l.given?.[column] ?? 0), 0);
    return keys.reduce((sum, key) => sum + (parseMoney(values[`${key}.${column}`] ?? "") ?? 0), printed);
  };

  const renderSection = (section: LayoutSection) => {
    const columns = sectionColumns(form, section);
    const name = section.title ?? (section.side ? (section.side === "debit" ? "Debit side" : "Credit side") : form.title);
    const wide = columns.length > 2;
    const rowClass = wide ? "grid gap-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]" : `grid gap-1 ${form.dates ? "sm:grid-cols-[minmax(0,1fr)_auto]" : "grid-cols-[minmax(0,1fr)_auto]"}`;
    const moneyClass = wide ? "" : columns.length === 1 ? "w-28" : "w-44 sm:w-52";
    return (
      <div key={section.id} className="space-y-1.5" role="group" aria-label={name}>
        {section.title ? <p className="pt-1 text-sm font-semibold">{section.title}</p> : null}
        {(section.lines ?? []).map((line) => (
          <div key={line.id} className={`${wide ? rowClass : "grid grid-cols-[minmax(0,1fr)_auto] gap-1"} items-center`} data-line={line.id}>
            <span className="text-sm">
              {line.label}
              {line.hint ? <span className="ml-2 font-mono text-muted">{line.hint}</span> : null}
            </span>
            <div className={moneyClass}>{money(line.id, section, line.label, line.given)}</div>
          </div>
        ))}
        {Array.from({ length: section.rows ?? 0 }, (_, i) => {
          const key = `${section.id}.${i}`;
          const where = `${name}, row ${i + 1}`;
          const details = cell(`${key}.d`, `${where}, ${form.detailsLabel ?? "details"}`, "w-full", { list: listId, placeholder: form.detailsLabel ?? "Details" });
          return form.dates ? (
            <div key={key} className="grid grid-cols-[4.75rem_minmax(0,1fr)] items-start gap-1 border-b border-ink-800 pb-1.5 sm:border-0 sm:pb-0">
              {cell(`${key}.t`, `${where}, date`, "", { placeholder: "Date" })}
              <div className={rowClass}>
                {details}
                <div className={`${moneyClass} max-sm:w-full`}>{money(key, section, where)}</div>
              </div>
            </div>
          ) : (
            <div key={key} className={rowClass}>
              {details}
              <div className={moneyClass}>{money(key, section, where)}</div>
            </div>
          );
        })}
        {section.total ? (
          <div className={`${wide ? rowClass : "grid grid-cols-[minmax(0,1fr)_auto] gap-1"} border-t border-ink-600 pt-1 text-sm`}>
            <span className="text-muted">Total so far</span>
            <div className={moneyClass}>
              <div className="grid gap-1" style={moneyGrid(columns.length)}>
                {columns.map((c) => (
                  <output key={c.id} className="px-2 text-right font-mono" data-total={`${section.id}.${c.id}`}>
                    {formatMoney(total(section, c.id))}
                  </output>
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </div>
    );
  };

  return (
    <div className="space-y-3 rounded-xl border border-ink-800 p-3" onKeyDown={nextCell} data-testid="layout-input">
      <p className="text-center text-sm font-semibold">{form.title}</p>
      <datalist id={listId}>
        {[...new Set([...(form.names ?? []), ...ACCOUNT_NAMES])].sort().map((name) => (
          <option key={name} value={name} />
        ))}
      </datalist>
      {layoutGroups(form).map((group, i) =>
        "sides" in group ? (
          <div key={i} className="grid gap-5 lg:grid-cols-2 lg:divide-x lg:divide-ink-600">
            {group.sides.map((sections, s) => (
              <div key={s} className={`space-y-2 ${s === 1 ? "lg:pl-5" : ""}`}>
                <p className="text-xs uppercase tracking-widest text-muted">{s === 0 ? "Debit" : "Credit"}</p>
                {sections.map(renderSection)}
              </div>
            ))}
          </div>
        ) : (
          renderSection(group.section)
        )
      )}
      <p className="text-xs text-muted">
        Rows can go in any order, and spare rows stay blank.{form.negatives ? " Brackets or a minus sign show a negative: (250)." : ""}
      </p>
    </div>
  );
}
