// G73: reactivity and electronic configuration (C) (pattern catalogue: group-7.md). Shared logic: content/chemistry/lib/group-7.ts.
import { defineTemplate } from "@/features/content/template";
import { g73 } from "../../../lib/group-7";

export default defineTemplate({
  id: "ch2-group-7-reactivity-and-electrons",
  subject: "chemistry",
  paper: 2,
  topic: "group-7",
  specRefs: ["2D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "G73: reactivity and electronic configuration (C)",
  ...g73
});
