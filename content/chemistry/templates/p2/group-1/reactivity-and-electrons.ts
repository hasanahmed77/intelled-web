// G13: reactivity and electronic configuration (C) (pattern catalogue: group-1.md). Shared logic: content/chemistry/lib/group-1.ts.
import { defineTemplate } from "@/features/content/template";
import { g13 } from "../../../lib/group-1";

export default defineTemplate({
  id: "ch2-group-1-reactivity-and-electrons",
  subject: "chemistry",
  paper: 2,
  topic: "group-1",
  specRefs: ["2B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "G13: reactivity and electronic configuration (C)",
  ...g13
});
