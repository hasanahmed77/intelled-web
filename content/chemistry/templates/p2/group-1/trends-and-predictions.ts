// G12: trends and predictions (pattern catalogue: group-1.md). Shared logic: content/chemistry/lib/group-1.ts.
import { defineTemplate } from "@/features/content/template";
import { g12 } from "../../../lib/group-1";

export default defineTemplate({
  id: "ch2-group-1-trends-and-predictions",
  subject: "chemistry",
  paper: 2,
  topic: "group-1",
  specRefs: ["2A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "G12: trends and predictions",
  ...g12
});
