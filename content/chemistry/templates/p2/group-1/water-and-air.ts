// G11: reactions with water and air (pattern catalogue: group-1.md). Shared logic: content/chemistry/lib/group-1.ts.
import { defineTemplate } from "@/features/content/template";
import { g11 } from "../../../lib/group-1";

export default defineTemplate({
  id: "ch2-group-1-water-and-air",
  subject: "chemistry",
  paper: 2,
  topic: "group-1",
  specRefs: ["2A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "G11: reactions with water and air",
  ...g11
});
