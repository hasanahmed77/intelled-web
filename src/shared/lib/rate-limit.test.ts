import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const { assertRateLimit } = await import("./rate-limit");

const params = { key: "test:user-1", limit: 2, windowMs: 60_000, message: "Slow down." };

afterEach(() => vi.restoreAllMocks());

describe("assertRateLimit", () => {
  it("passes the key, limit and window to the counter", async () => {
    const hit = vi.fn(async () => true);
    await assertRateLimit(params, hit);
    expect(hit).toHaveBeenCalledWith("test:user-1", 2, 60_000);
  });

  it("throws the message when the counter says the limit is reached", async () => {
    await expect(assertRateLimit(params, async () => false)).rejects.toThrow("Slow down.");
  });

  it("allows the hit (and logs, without the user id) when the counter fails", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    await expect(
      assertRateLimit(params, async () => {
        throw new Error("database down");
      })
    ).resolves.toBeUndefined();
    expect(log).toHaveBeenCalledOnce();
    expect(String(log.mock.calls[0][0])).not.toContain("user-1");
  });
});
