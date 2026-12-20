import { z } from "zod";

/**
 * Topic lists for a subject, built from its Pearson specification.
 * Source of truth: content/<subject>/topics.json.
 */

const specRef = z.string().regex(/^\d{1,2}[A-Z]$/, "spec refs look like 1C or 10K");

export const subjectTopicsSchema = z
  .object({
    subject: z.string().regex(/^[a-z0-9-]+$/),
    /** Shown to students, e.g. "Mathematics B". */
    name: z.string().min(1),
    qualification: z.string().min(1),
    /** Pearson specification code, e.g. "4MB1". */
    code: z.string().min(1),
    specification: z.string().min(1),
    /** Order among subjects in the catalogue (lower first; default 0). */
    sortOrder: z.number().int().optional(),
    /** Worksheets built per topic, paper and difficulty. */
    worksheetsPerDifficulty: z.number().int().positive(),
    papers: z
      .array(
        z.object({
          id: z.number().int().positive(),
          name: z.string().min(1),
          /** Short label for the catalogue, e.g. "P1", "S1", "U3" (default "P<id>"). */
          short: z.string().regex(/^[A-Z]{1,2}\d{1,2}$/).optional(),
          /** Pearson's unit code, e.g. "WMA11" (unitised qualifications). */
          code: z.string().min(1).optional(),
          durationMinutes: z.number().int().positive(),
          marks: z.number().int().positive(),
          questions: z.string().min(1),
          /** Questions in one practice worksheet for this paper. */
          questionsPerWorksheet: z.number().int().positive()
        })
      )
      .min(1),
    sections: z
      .array(
        z.object({
          id: z.number().int().positive(),
          title: z.string().min(1),
          points: z.array(z.object({ ref: specRef, title: z.string().min(1) })).min(1)
        })
      )
      .min(1),
    topics: z
      .array(
        z.object({
          id: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "topic ids are kebab-case"),
          label: z.string().min(1),
          section: z.number().int().positive(),
          specRefs: z.array(specRef).min(1),
          papers: z.array(z.number().int().positive()).min(1)
        })
      )
      .min(1)
  })
  .superRefine((data, ctx) => {
    const issue = (message: string) => ctx.addIssue({ code: z.ZodIssueCode.custom, message });

    const sectionIds = new Set(data.sections.map((s) => s.id));
    const paperIds = new Set(data.papers.map((p) => p.id));
    const allRefs = new Map<string, number>();
    for (const section of data.sections) {
      for (const point of section.points) {
        if (!point.ref.startsWith(String(section.id)) || !/^[A-Z]$/.test(point.ref.slice(String(section.id).length))) {
          issue(`spec point ${point.ref} is listed under section ${section.id}`);
        }
        if (allRefs.has(point.ref)) issue(`spec point ${point.ref} is listed twice`);
        allRefs.set(point.ref, section.id);
      }
    }

    const topicIds = new Set<string>();
    const covered = new Map<string, string>();
    for (const topic of data.topics) {
      if (topicIds.has(topic.id)) issue(`topic id ${topic.id} is used twice`);
      topicIds.add(topic.id);
      if (!sectionIds.has(topic.section)) issue(`topic ${topic.id} has unknown section ${topic.section}`);
      for (const paper of topic.papers) {
        if (!paperIds.has(paper)) issue(`topic ${topic.id} lists unknown paper ${paper}`);
      }
      for (const ref of topic.specRefs) {
        if (!allRefs.has(ref)) issue(`topic ${topic.id} uses unknown spec point ${ref}`);
        const owner = covered.get(ref);
        if (owner) issue(`spec point ${ref} is in both ${owner} and ${topic.id}`);
        covered.set(ref, topic.id);
      }
    }

    for (const ref of allRefs.keys()) {
      if (!covered.has(ref)) issue(`spec point ${ref} is not in any topic`);
    }
    for (const paper of data.papers) {
      if (!data.topics.some((t) => t.papers.includes(paper.id))) issue(`paper ${paper.id} has no topics`);
    }
  });

export type SubjectTopics = z.infer<typeof subjectTopicsSchema>;
export type Topic = SubjectTopics["topics"][number];

/** Topics a student can pick for one paper, in syllabus order. */
export function topicsForPaper(data: SubjectTopics, paper: number): Topic[] {
  return data.topics.filter((t) => t.papers.includes(paper));
}
