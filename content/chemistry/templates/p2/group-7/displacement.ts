// G72: displacement reactions (pattern catalogue: group-7.md). Shared logic: content/chemistry/lib/group-7.ts.
import { defineTemplate } from "@/features/content/template";
import { g72 } from "../../../lib/group-7";

export default defineTemplate({
  id: "ch2-group-7-displacement",
  subject: "chemistry",
  paper: 2,
  topic: "group-7",
  specRefs: ["2C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "G72: displacement reactions",
  ...g72
});
