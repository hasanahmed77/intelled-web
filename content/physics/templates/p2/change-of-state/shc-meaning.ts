// CS6: what specific heat capacity means (pattern catalogue: change-of-state.md). Shared logic: content/physics/lib/change-of-state.ts.
import { defineTemplate } from "@/features/content/template";
import { cs6 } from "../../../lib/change-of-state";

export default defineTemplate({
  id: "ph2-change-of-state-shc-meaning",
  subject: "physics",
  paper: 2,
  topic: "change-of-state",
  specRefs: ["5D"],
  difficulties: ["easy", "medium"],
  status: "approved",
  modelledOn: "CS6: what specific heat capacity means",
  ...cs6
});
