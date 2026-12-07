import { afterAll, describe, expect, it } from "vitest";
import { anonClient, serviceClient, signedInClient } from "./helpers";

// R-3: hit_rate_limit counts hits in Postgres, so every server instance shares the count.

const admin = serviceClient();
const prefix = `it-${Date.now()}`;

async function hit(key: string, limit: number, windowMs: number): Promise<boolean> {
  const { data, error } = await admin.rpc("hit_rate_limit", { p_key: `${prefix}:${key}`, p_limit: limit, p_window_ms: windowMs });
  if (error) throw new Error(error.message);
  return data as boolean;
}

afterAll(async () => {
  await admin.from("rate_limits").delete().like("key", `${prefix}:%`);
});

describe("hit_rate_limit", () => {
  it("allows up to the limit in a window, then refuses", async () => {
    const results = [];
    for (let i = 0; i < 4; i += 1) results.push(await hit("sequential", 3, 60_000));
    expect(results).toEqual([true, true, true, false]);
  });

  it("keys are counted separately", async () => {
    expect(await hit("a", 1, 60_000)).toBe(true);
    expect(await hit("b", 1, 60_000)).toBe(true);
    expect(await hit("a", 1, 60_000)).toBe(false);
  });

  it("opens a new window once the old one has passed", async () => {
    expect(await hit("window", 1, 300)).toBe(true);
    expect(await hit("window", 1, 300)).toBe(false);
    await new Promise((resolve) => setTimeout(resolve, 400));
    expect(await hit("window", 1, 300)).toBe(true);
  });

  it("concurrent hits can't slip past the limit", async () => {
    const results = await Promise.all(Array.from({ length: 20 }, () => hit("concurrent", 5, 60_000)));
    expect(results.filter(Boolean)).toHaveLength(5);
  });

  it("rejects a zero limit or window", async () => {
    await expect(hit("bad", 0, 1000)).rejects.toThrow(/positive/);
  });

  it("visitors and students can't call it or read the counters", async () => {
    const { client: student, userId } = await signedInClient("r3-student@intelled.test");
    try {
      for (const client of [anonClient(), student]) {
        const call = await client.rpc("hit_rate_limit", { p_key: `${prefix}:x`, p_limit: 100, p_window_ms: 1000 });
        expect(call.error).not.toBeNull();
        const read = await client.from("rate_limits").select("key");
        expect(read.error ?? (read.data?.length === 0 ? "empty" : null)).toBeTruthy();
      }
    } finally {
      await admin.auth.admin.deleteUser(userId);
    }
  });
});
