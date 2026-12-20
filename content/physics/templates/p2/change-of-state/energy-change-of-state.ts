// CS5: energy during a change of state (pattern catalogue: change-of-state.md). Shared logic: content/physics/lib/change-of-state.ts.
import { defineTemplate } from "@/features/content/template";
import { cs5 } from "../../../lib/change-of-state";

export default defineTemplate({
  id: "ph2-change-of-state-energy-change-of-state",
  subject: "physics",
  paper: 2,
  topic: "change-of-state",
  specRefs: ["5D"],
  difficulties: ["medium", "hard"],
  status: "approved",
  modelledOn: "CS5: energy during a change of state",
  ...cs5
});
