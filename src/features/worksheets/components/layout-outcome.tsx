import { canonicalLayout, formatMoney, layoutNoteText } from "@/features/marking/answers/layout";
import type { AnswerInput, LayoutForm, LayoutResult, LayoutSection, LayoutSpec } from "@/features/marking/types";
import { layoutGroups, sectionColumns } from "@/features/worksheets/layout-shape";

/** One filled-in layout as a table per section; with `result`, each row is marked and explained. */
function LayoutTable({ form, values, result }: { form: LayoutForm; values: Record<string, string>; result?: LayoutResult }) {
  // `below`: under the totals of a side (the balance brought down), so no second heading
  const renderSection = (section: LayoutSection, below = false) => {
    const columns = sectionColumns(form, section);
    const filled = (key: string) => ["d", "t", ...columns.map((c) => c.id)].some((c) => values[`${key}.${c}`]?.trim());
    const rows = [
      ...(section.lines ?? []).map((line) => ({ key: line.id, label: line.label, given: line.given })),
      ...Array.from({ length: section.rows ?? 0 }, (_, i) => `${section.id}.${i}`)
        .filter(filled)
        .map((key) => ({ key, label: values[`${key}.d`]?.trim() || "(no details)", given: undefined }))
    ];
    if (below && rows.length === 0) return null;
    return (
      <table key={section.id} className="w-full text-sm">
        <thead className={below ? "sr-only" : "text-xs text-muted"}>
          <tr>
            {result ? <th className="w-5"><span className="sr-only">Mark</span></th> : null}
            <th className="py-1 text-left font-medium">{section.title ?? (section.side ? (section.side === "debit" ? "Debit" : "Credit") : (form.detailsLabel ?? "Details"))}</th>
            {columns.map((c) => (
              <th key={c.id} className="py-1 pl-2 text-right font-medium">
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length + 2} className="py-1 text-muted">
                (blank)
              </td>
            </tr>
          ) : null}
          {rows.map(({ key, label, given }) => {
            const outcome = given ? undefined : result?.rows[key];
            const ok = outcome?.ok === true;
            return (
              <tr key={key} className="border-t border-ink-800 align-top" {...(result && !given ? { "data-testid": "layout-row", "data-right": ok ? "true" : "false" } : {})}>
                {result ? (
                  <td className={`py-1 ${ok ? "text-emerald-400" : "text-red-400"}`}>
                    {given ? null : <span aria-label={ok ? "Right" : "Not right"}>{ok ? "✓" : "✗"}</span>}
                  </td>
                ) : null}
                <td className="py-1">
                  {values[`${key}.t`]?.trim() ? <span className="mr-2 text-muted">{values[`${key}.t`]}</span> : null}
                  {label}
                  {outcome?.own ? <span className="ml-2 text-xs text-accent">own figure</span> : null}
                  {outcome?.note ? <span className="block text-xs text-amber-300">{layoutNoteText(outcome.note)}</span> : null}
                  {result && !given && !outcome ? <span className="block text-xs text-muted">(blank)</span> : null}
                </td>
                {columns.map((c) => (
                  <td key={c.id} className="py-1 pl-2 text-right font-mono">
                    {given ? (given[c.id] === undefined ? "" : formatMoney(given[c.id])) : values[`${key}.${c.id}`]}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    );
  };
  return (
    <div className="space-y-3 overflow-x-auto">
      <p className="text-center text-sm font-semibold">{form.title}</p>
      {layoutGroups(form).map((group, i) =>
        "sides" in group ? (
          <div key={i} className="grid gap-4 lg:grid-cols-2">
            {group.sides.map((sections, s) => (
              <div key={s} className="space-y-2">
                {sections.map((section, n) => renderSection(section, n > 0))}
              </div>
            ))}
          </div>
        ) : (
          renderSection(group.section)
        )
      )}
    </div>
  );
}

/** An accounting layout after marking (M-25): the student's rows, what was missing, and the correct layout. */
export function LayoutOutcome({ spec, given, result, correct }: { spec: LayoutSpec; given: AnswerInput | undefined; result?: LayoutResult; correct: boolean }) {
  const values = given && typeof given === "object" && !Array.isArray(given) ? given : {};
  const matched = new Set(Object.values(result?.rows ?? {}).map((r) => r.entry));
  const missing = spec.entries.filter((e) => !matched.has(e.id)).length;
  const blank = Object.keys(result?.rows ?? {}).length === 0;
  return (
    <div className="space-y-4" data-testid="layout-result">
      {blank ? <p className="text-sm text-muted">(blank)</p> : <LayoutTable form={spec.form} values={values} result={result} />}
      {!blank && missing > 0 ? (
        <p className="text-sm text-amber-300">
          {missing} {missing === 1 ? "entry is" : "entries are"} missing.
        </p>
      ) : null}
      {!correct ? (
        <details className="rounded-xl bg-ink-950/60 p-3 text-sm" open>
          <summary className="cursor-pointer text-muted">Correct layout</summary>
          <div className="mt-3">
            <LayoutTable form={spec.form} values={canonicalLayout(spec)} />
          </div>
        </details>
      ) : null}
    </div>
  );
}
