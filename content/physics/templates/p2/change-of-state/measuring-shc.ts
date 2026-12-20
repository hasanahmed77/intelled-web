// CS4: measuring specific heat capacity (pattern catalogue: change-of-state.md). Shared logic: content/physics/lib/change-of-state.ts.
import { defineTemplate } from "@/features/content/template";
import { cs4 } from "../../../lib/change-of-state";

export default defineTemplate({
  id: "ph2-change-of-state-measuring-shc",
  subject: "physics",
  paper: 2,
  topic: "change-of-state",
  specRefs: ["5D"],
  difficulties: ["medium", "hard"],
  status: "approved",
  modelledOn: "CS4: measuring specific heat capacity",
  ...cs4
});
