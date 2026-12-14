import furtherPure from "../../../content/further-pure/topics.json";
import mathsB from "../../../content/maths-b/topics.json";

/**
 * Syllabus section titles per subject, from each subject's topic list, so the catalogue can group
 * topics the way the specification does. A new subject adds its topics.json here; until then its
 * topics are grouped under "Section n".
 */
const SOURCES: Array<{ subject: string; sections: Array<{ id: number; title: string }> }> = [mathsB, furtherPure];

export function sectionTitles(): Record<string, Record<number, string>> {
  return Object.fromEntries(SOURCES.map((s) => [s.subject, Object.fromEntries(s.sections.map((x) => [x.id, x.title]))]));
}
