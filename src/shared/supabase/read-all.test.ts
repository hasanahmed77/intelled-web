import { describe, expect, it } from "vitest";
import { PAGE_SIZE, readAll } from "@/shared/supabase/read-all";

const table = (n: number) => Array.from({ length: n }, (_, i) => i);

describe("readAll", () => {
  it("reads every page until a short one", async () => {
    const rows = table(2 * PAGE_SIZE + 5);
    const calls: Array<[number, number]> = [];
    const { data, error } = await readAll((from, to) => {
      calls.push([from, to]);
      return Promise.resolve({ data: rows.slice(from, to + 1), error: null });
    });
    expect(error).toBeNull();
    expect(data).toEqual(rows);
    expect(calls).toEqual([[0, 999], [1000, 1999], [2000, 2999]]);
  });

  it("asks once more after an exactly full page", async () => {
    const rows = table(PAGE_SIZE);
    let calls = 0;
    const { data } = await readAll((from, to) => {
      calls++;
      return Promise.resolve({ data: rows.slice(from, to + 1), error: null });
    });
    expect(data).toHaveLength(PAGE_SIZE);
    expect(calls).toBe(2);
  });

  it("stops at an error", async () => {
    const { data, error } = await readAll(() => Promise.resolve({ data: null, error: { message: "boom" } }));
    expect(data).toEqual([]);
    expect(error).toEqual({ message: "boom" });
  });
});
