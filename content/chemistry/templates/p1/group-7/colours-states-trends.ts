// G71: colours, states and trends (pattern catalogue: group-7.md). Shared logic: content/chemistry/lib/group-7.ts.
import { defineTemplate } from "@/features/content/template";
import { g71 } from "../../../lib/group-7";

export default defineTemplate({
  id: "ch1-group-7-colours-states-trends",
  subject: "chemistry",
  paper: 1,
  topic: "group-7",
  specRefs: ["2C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "G71: colours, states and trends",
  ...g71
});
