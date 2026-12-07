import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";

// AU-3: sources:extract on a one-page fixture PDF. Needs poppler (pdftotext, pdftoppm).
const hasPoppler = spawnSync("pdftotext", ["-v"]).error === undefined;

/** A minimal valid one-page PDF showing `text`. */
function pdf(text: string): Buffer {
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 300 200] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>",
    (() => {
      const stream = `BT /F1 18 Tf 20 100 Td (${text}) Tj ET`;
      return `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`;
    })(),
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>"
  ];
  let out = "%PDF-1.4\n";
  const offsets: number[] = [];
  objects.forEach((body, i) => {
    offsets.push(out.length);
    out += `${i + 1} 0 obj\n${body}\nendobj\n`;
  });
  const xref = out.length;
  out += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const o of offsets) out += `${String(o).padStart(10, "0")} 00000 n \n`;
  out += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(out, "latin1");
}

const root = mkdtempSync(join(tmpdir(), "extract-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));

function run(...args: string[]) {
  return execFileSync("npx", ["tsx", "scripts/extract-sources.ts", "fixture", "--root", root, ...args], { encoding: "utf8" });
}

describe.skipIf(!hasPoppler)("sources:extract", () => {
  const dir = join(root, "sources", "fixture", "2026-11");
  const paper = join(dir, "p1_qp.pdf");

  it("writes text next to each PDF, then skips it while it's up to date", () => {
    mkdirSync(dir, { recursive: true });
    writeFileSync(paper, pdf("Find n of A union B"));
    expect(run()).toContain("1 extracted");
    expect(readFileSync(join(dir, "p1_qp.txt"), "utf8")).toContain("Find n of A union B");
    expect(run()).toContain("0 extracted, 1 up to date");
  }, 60_000);

  it("redoes text when the PDF is newer, and makes page images with --pages", () => {
    const later = statSync(join(dir, "p1_qp.txt")).mtimeMs / 1000 + 10;
    utimesSync(paper, later, later);
    const out = run("--pages");
    expect(out).toContain("p1_qp.pdf text pages");
    expect(readdirSync(join(dir, "p1_qp-pages")).filter((f) => f.endsWith(".png"))).toHaveLength(1);
    expect(existsSync(join(dir, "p1_qp.txt"))).toBe(true);
  }, 60_000);
});
