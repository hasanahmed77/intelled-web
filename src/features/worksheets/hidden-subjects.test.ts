import { readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { isHiddenSubject } from "./hidden-subjects";

describe("hidden subjects", () => {
  it("shows only the maths subjects", () => {
    const subjects = readdirSync("content", { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
    expect(subjects.filter((s) => !isHiddenSubject(s)).sort()).toEqual(["further-pure", "ial-maths", "maths-b"]);
  });
});
