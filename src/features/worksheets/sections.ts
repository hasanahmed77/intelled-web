import accounting from "../../../content/accounting/topics.json";
import chemistry from "../../../content/chemistry/topics.json";
import furtherPure from "../../../content/further-pure/topics.json";
import ialChemistry from "../../../content/ial-chemistry/topics.json";
import ialMaths from "../../../content/ial-maths/topics.json";
import ialPhysics from "../../../content/ial-physics/topics.json";
import mathsB from "../../../content/maths-b/topics.json";
import physics from "../../../content/physics/topics.json";

/**
 * Catalogue layout per subject, from each subject's topic list: syllabus section titles (so the
 * catalogue groups topics the way the specification does) and short paper labels ("P1", or a
 * unit's "S1", "M1"). A new subject adds its topics.json here; until then its topics are grouped
 * under "Section n" and its papers are labelled "P<n>".
 */
type Layout = {
  subject: string;
  sections: Array<{ id: number; title: string }>;
  papers: Array<{ id: number; short?: string }>;
};
const SOURCES: Layout[] = [mathsB, furtherPure, ialMaths, physics, chemistry, ialChemistry, ialPhysics, accounting];

export function sectionTitles(): Record<string, Record<number, string>> {
  return Object.fromEntries(
    SOURCES.map((s) => [
      s.subject,
      Object.fromEntries(s.sections.map((x) => [x.id, x.title])),
    ]),
  );
}

/** Short paper labels per subject, only where the topic list gives one. */
export function paperLabels(): Record<string, Record<number, string>> {
  return Object.fromEntries(
    SOURCES.map((s) => [
      s.subject,
      Object.fromEntries(
        s.papers.filter((p) => p.short).map((p) => [p.id, p.short as string]),
      ),
    ]),
  );
}

