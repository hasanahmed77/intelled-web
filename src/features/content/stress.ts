/**
 * Stress check for a template: generate many seeds per difficulty and count distinct questions and
 * failures. content:check samples a few seeds; this finds the rare seed that breaks a template and
 * the difficulty that keeps repeating itself. Pure (no files), so scripts and tests share it.
 */
import { contentHash } from "@/features/content/check-content";
import { generateQuestion, type Difficulty, type Template } from "@/features/content/template";

export type StressResult = { difficulty: Difficulty; distinct: number; errors: number; firstError: string | null };

export const MIN_DISTINCT = 5;

export function stressTemplate(template: Template<unknown>, seeds = 300): StressResult[] {
  return template.difficulties.map((difficulty) => {
    const seen = new Set<string>();
    let errors = 0;
    let firstError: string | null = null;
    for (let seed = 1; seed <= seeds; seed += 1) {
      try {
        seen.add(contentHash(generateQuestion(template, { seed, difficulty }).content));
      } catch (e) {
        errors += 1;
        firstError ??= `seed ${seed}: ${(e as Error).message.split("\n").slice(0, 3).join(" ")}`;
      }
    }
    return { difficulty, distinct: seen.size, errors, firstError };
  });
}

/** Problems that should stop approval: any failing seed, or too little variety at a difficulty. */
export function stressProblems(templateId: string, results: StressResult[]): string[] {
  return results.flatMap((r) => [
    ...(r.errors ? [`${templateId} ${r.difficulty}: ${r.errors} failing seed(s), first ${r.firstError}`] : []),
    ...(r.distinct < MIN_DISTINCT ? [`${templateId} ${r.difficulty}: only ${r.distinct} distinct question(s)`] : [])
  ]);
}
