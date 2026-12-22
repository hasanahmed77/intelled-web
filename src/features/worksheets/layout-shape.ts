import type { LayoutColumn, LayoutForm, LayoutSection } from "@/features/marking/types";

/** How an accounting layout is arranged on screen (M-25), shared by the input and the results. */

export function sectionColumns(form: LayoutForm, section: LayoutSection): LayoutColumn[] {
  return section.columns ? form.columns.filter((c) => section.columns?.includes(c.id)) : form.columns;
}

/** The first cell to fill in, which the box's label points at. */
export function firstKey(form: LayoutForm): string | undefined {
  for (const section of form.sections) {
    const line = (section.lines ?? []).find((l) => !l.given);
    if (line) return `${line.id}.${sectionColumns(form, section)[0].id}`;
    if (section.rows) return `${section.id}.0.${form.dates ? "t" : "d"}`;
  }
  return undefined;
}

type Group = { section: LayoutSection } | { sides: [LayoutSection[], LayoutSection[]] };

/** Runs of debit and credit sections become two columns; everything else is stacked in order. */
export function layoutGroups(form: LayoutForm): Group[] {
  const groups: Group[] = [];
  for (const section of form.sections) {
    if (!section.side) {
      groups.push({ section });
      continue;
    }
    const last = groups.at(-1);
    const sides: [LayoutSection[], LayoutSection[]] = last && "sides" in last ? last.sides : [[], []];
    if (!last || !("sides" in last)) groups.push({ sides });
    sides[section.side === "debit" ? 0 : 1].push(section);
  }
  return groups;
}

/** Up to three money cells on a line; four or more wrap to three a line on a phone-width card. */
export const moneyGrid = (columns: number) => ({ gridTemplateColumns: `repeat(${columns > 4 ? 3 : columns === 4 ? 2 : columns}, minmax(0, 1fr))` });
