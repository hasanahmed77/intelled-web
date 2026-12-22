// Tidies maths built from parts: 1x → x, "+ 0" and "0x" dropped, "+ -3" → "+ (-3)".
// Changes only the words a student reads; answer specs are left alone.
import type { Template } from "@/features/content/template";

const NAME = "[a-zA-Z]|\\\\(?:sin|cos|tan|ln|log|lambda|mu|pi|theta|sqrt|mathbf|sec|cot|cosec|left)";
const START = "(?<![\\d.\\w}^_])";

function neatMaths(m: string): string {
  return m
    .replace(new RegExp(`${START}1(?=${NAME})`, "g"), "")
    .replace(/(?<=^|[=+-] |[=+{-]|\\left\()1(?=\((?!\)))/g, "")
    .replace(/ [+-] 0(?:[a-zA-Z](?:\^\{?\d+\}?)?)(?= [+=-]|$|[)}\]]|\\)/g, "")
    .replace(/(?<=^|= )0[a-zA-Z] \+ /g, "").replace(/(?<=^|= )0[a-zA-Z] - /g, "-")
    .replace(/(?<=[a-zA-Z})]) [+-] 0(?= =|$|[)}\]]|\\right|, )/g, "")
    .replace(/([+-]) -(\d+(?:\.\d+)?)(?![\d.]|[a-zA-Z\\(^])/g, "$1 (-$2)")
    .replace(/\+ -(?=\\frac)/g, "- ")
    .replace(/(?<=^|\d|= )\(([a-zA-Z])\)/g, "$1");
}
/** Tidies the inline maths in a piece of text. */
export const neatText = (text: string) => text.replace(/\\\(([\s\S]*?)\\\)/g, (_, m: string) => `\\(${neatMaths(m)}\\)`);

const SHOWN = new Set(["stem", "label", "markScheme", "explanation", "feedback"]);
function walk(value: unknown, shown: boolean): unknown {
  if (typeof value === "string") return shown ? neatText(value) : value;
  if (Array.isArray(value)) return value.map((v) => walk(v, shown));
  if (value === null || typeof value !== "object") return value;
  return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, k === "answer" || k === "match" || k === "diagram" ? v : walk(v, SHOWN.has(k))]));
}
/** The same pattern with its question text tidied. */
export function neatly<P, T extends Pick<Template<P>, "build">>(pattern: T & Pick<Template<P>, "build">): T {
  return { ...pattern, build: (params: P, difficulty: Parameters<Template<P>["build"]>[1]) => walk(pattern.build(params, difficulty), false) as ReturnType<Template<P>["build"]> };
}
