#!/usr/bin/env node
/**
 * Downloads a subject's reference PDFs (specification, past papers, mark
 * schemes, examiner reports) listed in content/<subject>/sources.json into
 * the git-ignored sources/<subject>/ folder, and writes manifest.json with
 * size and SHA-256 for each file.
 *
 *   node scripts/fetch-sources.mjs maths-b [--dry-run]
 *
 * Files already present with a matching checksum in the manifest are skipped.
 * Every download must be a real PDF (starts with %PDF) or the run fails.
 */
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

const subject = process.argv[2];
const dryRun = process.argv.includes("--dry-run");
if (!subject) {
  console.error("Usage: node scripts/fetch-sources.mjs <subject> [--dry-run]");
  process.exit(1);
}

const root = process.cwd();
const list = JSON.parse(await readFile(join(root, "content", subject, "sources.json"), "utf8"));
const outDir = join(root, "sources", subject);
const manifestPath = join(outDir, "manifest.json");
const previous = existsSync(manifestPath) ? JSON.parse(await readFile(manifestPath, "utf8")) : { files: [] };
const known = new Map(previous.files.map((f) => [f.path, f]));

const sha256 = (buf) => createHash("sha256").update(buf).digest("hex");
const results = [];
let failed = 0;

for (const entry of list.files) {
  const target = join(outDir, entry.path);
  const prior = known.get(entry.path);
  if (prior && existsSync(target) && sha256(await readFile(target)) === prior.sha256) {
    results.push(prior);
    console.log(`skip   ${entry.path}`);
    continue;
  }
  if (dryRun) {
    console.log(`would  ${entry.path}  <-  ${entry.url}`);
    continue;
  }
  try {
    const res = await fetch(entry.url, { redirect: "follow" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.subarray(0, 4).toString("latin1") !== "%PDF") throw new Error("not a PDF");
    await mkdir(dirname(target), { recursive: true });
    await writeFile(`${target}.part`, buf);
    await rename(`${target}.part`, target);
    const record = { ...entry, bytes: buf.length, sha256: sha256(buf), fetchedAt: new Date().toISOString() };
    results.push(record);
    console.log(`fetch  ${entry.path}  ${(buf.length / 1024).toFixed(0)} KB`);
  } catch (error) {
    failed += 1;
    console.error(`FAIL   ${entry.path}  ${error.message}`);
  }
}

if (!dryRun) {
  await mkdir(outDir, { recursive: true });
  await writeFile(manifestPath, JSON.stringify({ subject, files: results }, null, 2) + "\n");
  const total = results.reduce((sum, f) => sum + f.bytes, 0);
  console.log(`\n${results.length}/${list.files.length} files, ${(total / 1024 / 1024).toFixed(1)} MB, ${failed} failed`);
}
process.exit(failed ? 1 : 0);
