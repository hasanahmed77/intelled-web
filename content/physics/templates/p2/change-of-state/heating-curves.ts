// CS2: heating and cooling curves (described in words) (pattern catalogue: change-of-state.md). Shared logic: content/physics/lib/change-of-state.ts.
import { defineTemplate } from "@/features/content/template";
import { cs2 } from "../../../lib/change-of-state";

export default defineTemplate({
  id: "ph2-change-of-state-heating-curves",
  subject: "physics",
  paper: 2,
  topic: "change-of-state",
  specRefs: ["5D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "CS2: heating and cooling curves (described in words)",
  ...cs2
});
