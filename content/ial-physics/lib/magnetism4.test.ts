import { describe, expect, it } from "vitest";
import { forceDirection } from "./magnetism4";

describe("forceDirection works out F = qv × B", () => {
  it("matches known cases", () => {
    // Positive charge moving right, field into the page: pushed up (Fleming's left-hand rule).
    expect(forceDirection(1, "to the right", "into the page")).toBe("towards the top of the page");
    expect(forceDirection(1, "to the right", "out of the page")).toBe("towards the bottom of the page");
    // An electron is pushed the other way.
    expect(forceDirection(-1, "to the right", "into the page")).toBe("towards the bottom of the page");
    expect(forceDirection(-1, "to the right", "out of the page")).toBe("towards the top of the page");
    // Positive charge moving up the page, field out of the page: pushed right.
    expect(forceDirection(1, "towards the top of the page", "out of the page")).toBe("to the right");
    expect(forceDirection(-1, "to the left", "into the page")).toBe("towards the top of the page");
  });
});
