// FO2: resultant force (directions chosen, no arrows drawn) (pattern catalogue: forces.md). Shared logic: content/physics/lib/forces.ts.
import { defineTemplate } from "@/features/content/template";
import { fo2 } from "../../../lib/forces";

export default defineTemplate({
  id: "ph1-forces-resultant-force",
  subject: "physics",
  paper: 1,
  topic: "forces",
  specRefs: ["1D"],
  difficulties: ["easy", "hard"],
  status: "approved",
  modelledOn: "FO2: resultant force (directions chosen, no arrows drawn)",
  ...fo2
});
