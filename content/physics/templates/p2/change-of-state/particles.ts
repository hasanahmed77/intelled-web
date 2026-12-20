// CS1: particles in solids, liquids and gases (pattern catalogue: change-of-state.md). Shared logic: content/physics/lib/change-of-state.ts.
import { defineTemplate } from "@/features/content/template";
import { cs1 } from "../../../lib/change-of-state";

export default defineTemplate({
  id: "ph2-change-of-state-particles",
  subject: "physics",
  paper: 2,
  topic: "change-of-state",
  specRefs: ["5D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "CS1: particles in solids, liquids and gases",
  ...cs1
});
