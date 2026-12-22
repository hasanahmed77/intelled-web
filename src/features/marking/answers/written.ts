import type { CheckResult, PointStatus, WrittenPoint, WrittenSpec } from "@/features/marking/types";
import { mayBeOpposite } from "./opposites";

/**
 * Written ("explain") answers, marked point by point against the mark scheme.
 *
 * A point is described by phrasings: each phrasing is a list of concepts that
 * must all appear in one sentence, and each concept is a list of alternatives
 * separated by "|". A word ending in "*" matches any ending ("vibrat*": vibrate,
 * vibrates, vibration). Other words match the same word with a common ending
 * (move, moves, moved, moving).
 *
 *   accept: [["particle*|molecule*", "move faster|speed up|more kinetic energy"]]
 *
 * A phrasing in full isn't enough when the sentence may say the opposite of the point's text
 * ("a shorter wavelength" for "a longer wavelength", see opposites.ts): that point is unsure.
 *
 * The rules say each point is met, not met, unsure or unmatched (see PointStatus).
 * Every point except "not met" is for a second opinion (pointsToCheck,
 * src/features/written-marking/); this file never asks for one.
 */

const NEGATIONS = new Set(["not", "no", "never", "nothing", "none", "cannot", "cant", "dont", "doesnt", "isnt", "arent", "wasnt", "werent", "wont", "without"]);

/** Fewer words than this and a point that isn't met is simply not met (nothing worth a second opinion). */
const MIN_WORDS_FOR_SECOND_OPINION = 4;

export function normalizeWritten(s: string): string {
  return s
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/'/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function words(s: string): string[] {
  return s.split(/[^a-z0-9*]+/).filter(Boolean);
}

/** Sentences (or clauses split at ; and line breaks) as word lists. */
export function sentences(text: string): string[][] {
  return normalizeWritten(text)
    .split(/[.!?;\n]+/)
    .map(words)
    .filter((w) => w.length > 0);
}

function stem(word: string): string {
  for (const ending of ["ing", "ed", "es", "s", "ly", "er"]) {
    if (word.length - ending.length >= 3 && word.endsWith(ending)) {
      const base = word.slice(0, -ending.length);
      return base.endsWith("i") ? `${base.slice(0, -1)}y` : base;
    }
  }
  return word.endsWith("e") && word.length > 3 ? word.slice(0, -1) : word;
}

function wordMatches(pattern: string, word: string): boolean {
  if (pattern.endsWith("*")) return word.startsWith(pattern.slice(0, -1));
  return word === pattern || stem(word) === stem(pattern);
}

/** Where `phrase` (several words) appears in `sentence`, as word positions; empty if it doesn't. */
function find(phrase: string[], sentence: string[]): number[] {
  const found: number[] = [];
  for (let i = 0; i + phrase.length <= sentence.length; i++) {
    if (phrase.every((p, j) => wordMatches(p, sentence[i + j]))) found.push(i);
  }
  return found;
}

/** Each concept is "a|b c|d": alternatives, each one or more words. */
function alternatives(concept: string): string[][] {
  return concept
    .split("|")
    .map((alt) => normalizeWritten(alt).split(" ").map((w) => w.replace(/[^a-z0-9*]/g, "")).filter(Boolean))
    .filter((alt) => alt.length > 0);
}

function conceptIn(concept: string, sentence: string[]): boolean {
  return alternatives(concept).some((alt) => find(alt, sentence).length > 0);
}

/** The concepts' own negation words don't count as negating them ("no resultant force"). */
function negated(phrasing: string[], sentence: string[]): boolean {
  const own = new Set(phrasing.flatMap((c) => alternatives(c).flat()));
  return sentence.some((w) => NEGATIONS.has(w) && !own.has(w));
}

type Match = "full" | "negated" | "partial" | "none";

function matchPhrasing(phrasing: string[], sentence: string[]): Match {
  const hits = phrasing.filter((c) => conceptIn(c, sentence)).length;
  if (hits === phrasing.length) return negated(phrasing, sentence) ? "negated" : "full";
  // half or more of a phrasing of two or more concepts: close, but the rules can't tell
  return phrasing.length >= 2 && hits * 2 >= phrasing.length ? "partial" : "none";
}

/**
 * Whether an answer reads like a genuine attempt in words, so it's worth a second opinion:
 * enough words, not one word repeated, and words rather than keyboard mashing. Spam (pasted
 * keywords over and over, random letters) is simply not met, and never costs an AI call.
 */
export function looksLikeAnAnswer(all: string[][]): boolean {
  const words = all.flat();
  if (words.length < MIN_WORDS_FOR_SECOND_OPINION) return false;
  const counts = new Map<string, number>();
  for (const w of words) counts.set(w, (counts.get(w) ?? 0) + 1);
  if (counts.size < 3) return false;
  if (words.length >= 12 && counts.size / words.length < 0.35) return false;
  if (Math.max(...counts.values()) > Math.max(4, words.length * 0.3)) return false;
  const wordLike = words.filter((w) => /^[0-9]+$/.test(w) || (w.length <= 20 && /[aeiouy]/.test(w))).length;
  return wordLike / words.length >= 0.8;
}

export function pointStatus(point: WrittenPoint, text: string): PointStatus {
  const all = sentences(text);
  if (all.length === 0) return "not-met";
  if ((point.reject ?? []).some((phrasing) => all.some((s) => matchPhrasing(phrasing, s) === "full"))) return "not-met";

  let best: Match = "none";
  const pointWords = words(normalizeWritten(point.text));
  for (const phrasing of point.accept) {
    for (const sentence of all) {
      const m = matchPhrasing(phrasing, sentence);
      if (m === "full" && !mayBeOpposite(pointWords, sentence, phrasing.flatMap((c) => alternatives(c).flat()))) return "met";
      if (m === "full" || m === "negated" || (m === "partial" && best === "none")) best = m === "full" ? "negated" : m;
    }
  }
  // anything short of a clear match is worth a second opinion only if the answer reads like an attempt
  if (!looksLikeAnAnswer(all)) return "not-met";
  if (best === "negated" || best === "partial") return "unsure";
  const anyConcept = point.accept.some((phrasing) => phrasing.some((c) => all.some((s) => conceptIn(c, s))));
  return anyConcept ? "unsure" : "unmatched";
}

export function pointStatuses(spec: WrittenSpec, text: string): Record<string, PointStatus> {
  return Object.fromEntries(spec.points.map((p) => [p.id, pointStatus(p, text)]));
}

/**
 * The points worth a second opinion: all but those the rules turned down. A point the rules call met
 * is checked too, because matching words can't tell a right idea from the same words used wrongly.
 * None for an answer that doesn't read like an attempt (too short, or spam).
 */
export function pointsToCheck(spec: WrittenSpec, statuses: Record<string, PointStatus>, text: string): WrittenPoint[] {
  return looksLikeAnAnswer(sentences(text)) ? spec.points.filter((p) => statuses[p.id] !== "not-met") : [];
}

export function checkWritten(spec: WrittenSpec, raw: string): CheckResult {
  if (!raw.trim()) return { correct: false, reason: "empty", points: Object.fromEntries(spec.points.map((p) => [p.id, "not-met" as const])) };
  const points = pointStatuses(spec, raw);
  return Object.values(points).every((s) => s === "met") ? { correct: true, points } : { correct: false, reason: "wrong", points };
}

export function validateWritten(spec: WrittenSpec): string[] {
  const problems: string[] = [];
  if (spec.points.length === 0) problems.push("a written answer needs at least one mark-scheme point");
  const ids = spec.points.map((p) => p.id);
  if (new Set(ids).size !== ids.length) problems.push("written answer has duplicate point ids");
  for (const point of spec.points) {
    if (!point.text.trim()) problems.push(`point ${point.id} has no text`);
    if (point.accept.length === 0) problems.push(`point ${point.id} has no accepted phrasings`);
    for (const phrasing of [...point.accept, ...(point.reject ?? [])]) {
      if (phrasing.length === 0 || phrasing.some((c) => alternatives(c).length === 0)) {
        problems.push(`point ${point.id} has an empty phrasing or concept`);
      }
    }
    // the model answer must earn every point on the rules alone, so the self-check needs no AI
    if (pointStatus(point, spec.modelAnswer) !== "met") problems.push(`the model answer doesn't meet point ${point.id} by the rules`);
  }
  return problems;
}
