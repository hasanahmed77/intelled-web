/**
 * Splits an explanation into steps for display, one per line: at line breaks, at sentence
 * ends, before ", so …" and after a colon that introduces maths. Never inside inline LaTeX.
 */
export function explanationSteps(text: string): string[] {
  const steps: string[] = [];
  for (const line of text.split("\n")) {
    let current = "";
    let inMath = false;
    for (let i = 0; i < line.length; i++) {
      const rest = line.slice(i);
      if (rest.startsWith("\\(")) inMath = true;
      if (rest.startsWith("\\)")) inMath = false;
      if (!inMath) {
        const sentenceEnd = /^[.;!?] +(?=[A-Z\\])/.exec(rest);
        const colon = /^: +(?=\\\()/.exec(rest);
        const so = /^, (?=so )/.exec(rest);
        const cut = sentenceEnd ?? colon ?? so;
        if (cut) {
          current += so ? "" : cut[0].trimEnd();
          push(steps, current);
          current = "";
          i += cut[0].length - 1;
          continue;
        }
      }
      current += line[i];
    }
    push(steps, current);
  }
  return steps;
}

function push(steps: string[], step: string) {
  const s = step.trim();
  if (s) steps.push(s.charAt(0).toUpperCase() + s.slice(1));
}

/** "M1 for …" → { code: "M1", text: "for …" }; lines without a mark code have code null. */
export function markSchemeLine(line: string): { code: string | null; text: string } {
  const m = /^((?:[MABP]|SC)\d+(?:ft)?)(?:\s+|$)/.exec(line);
  return m ? { code: m[1], text: line.slice(m[0].length) } : { code: null, text: line };
}
