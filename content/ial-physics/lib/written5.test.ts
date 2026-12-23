import { describe, expect, it } from "vitest";
import { pointStatus } from "@/features/marking/answers/written";
import { FUSION } from "./nuclear5";
import { PRESSURE } from "./thermal5";
import { RESONANCE } from "./shm5";

const status = (points: Array<{ id: string }>, id: string, answer: string) => pointStatus(points.find((p) => p.id === id) as never, answer);

// Without a second opinion, "met" is final: these wrong or off-point answers must not be met.
describe("Unit 5 written points refuse answers that miss the point", () => {
  it("fusion: high temperature alone is not the reason", () => {
    expect(status(FUSION, "hot", "The high temperature makes the strong force stronger.")).not.toBe("met");
    expect(status(FUSION, "hot", "The very high temperature gives the nuclei enough kinetic energy to get close together.")).toBe("met");
  });
  it("fusion: density must be about collisions", () => {
    expect(status(FUSION, "dense", "High density slows the nuclei down so that they can join.")).not.toBe("met");
    expect(status(FUSION, "dense", "The nuclei move fast enough to get within range.")).not.toBe("met");
    expect(status(FUSION, "dense", "A high density means collisions between nuclei are frequent.")).toBe("met");
  });
  it("kinetic theory: hitting the walls is not a change of momentum", () => {
    expect(status(PRESSURE, "momentum", "They hit the walls more times every second, so there is more force on each square metre.")).not.toBe("met");
    expect(status(PRESSURE, "momentum", "Each molecule changes momentum when it rebounds off the wall, so the wall exerts a force on it.")).toBe("met");
    expect(status(PRESSURE, "rate", "They hit the walls more times every second, so there is more force on each square metre.")).toBe("met");
  });
  it("resonance: a periodic driving force", () => {
    expect(status(RESONANCE, "driven", "There was no driving force, the bridge oscillated freely.")).toBe("not-met");
    expect(status(RESONANCE, "driven", "The wind produced a periodic force on the chimney so it made forced oscillations.")).toBe("met");
  });
});
