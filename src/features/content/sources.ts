import { z } from "zod";

/**
 * content/<subject>/sources.json: where a subject's reference PDFs come from
 * (with topics.json, the subject's config: AU-1). Files land in the
 * git-ignored sources/<subject>/<path> and are never committed or served.
 */
export const sourcesSchema = z.object({
  subject: z.string().regex(/^[a-z0-9-]+$/),
  qualification: z.string().min(1),
  code: z.string().min(1),
  note: z.string().optional(),
  files: z
    .array(
      z.object({
        path: z.string().regex(/^[a-z0-9-]+\/[a-z0-9_-]+\.pdf$/, "path like 2026-11/p1_qp.pdf"),
        kind: z.enum(["specification", "sample-assessments", "qp", "ms", "er"]),
        url: z.string().url(),
        series: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/).optional(),
        /** The paper or unit as Pearson names it: P1, P2R (resit), S1, M1, U3 … */
        paper: z.string().regex(/^[A-Z]{1,2}\d+R?$/).optional()
      })
    )
    .min(1)
    .refine((files) => new Set(files.map((f) => f.path)).size === files.length, "file paths must be unique")
});
export type SubjectSources = z.infer<typeof sourcesSchema>;

export type ExtractStep = { pdf: string; text: string; pages: string; needsText: boolean; needsPages: boolean };

/**
 * What `sources:extract` has to do for each fetched PDF: a text file next to
 * it (`.txt`), and optionally page images (`-pages/`) for reading diagrams.
 * `modified(path)` is the file's mtime in ms, or null if it doesn't exist.
 * Outputs older than their PDF are redone.
 */
export function extractionPlan(
  pdfs: string[],
  modified: (path: string) => number | null,
  options: { pages: boolean }
): ExtractStep[] {
  return pdfs.map((pdf) => {
    const stem = pdf.replace(/\.pdf$/, "");
    const text = `${stem}.txt`;
    const pages = `${stem}-pages`;
    const pdfTime = modified(pdf) ?? 0;
    const stale = (path: string) => {
      const t = modified(path);
      return t === null || t < pdfTime;
    };
    return { pdf, text, pages, needsText: stale(text), needsPages: options.pages && stale(pages) };
  });
}
