// FO5: thinking and braking distance (values given, no graph) (pattern catalogue: forces.md). Shared logic: content/physics/lib/forces.ts.
import { defineTemplate } from "@/features/content/template";
import { fo5 } from "../../../lib/forces";

export default defineTemplate({
  id: "ph1-forces-stopping-distance",
  subject: "physics",
  paper: 1,
  topic: "forces",
  specRefs: ["1F"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "FO5: thinking and braking distance (values given, no graph)",
  ...fo5
});
