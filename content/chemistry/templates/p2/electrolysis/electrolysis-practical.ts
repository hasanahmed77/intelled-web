// EL3: electrolysis practical (C) (pattern catalogue: electrolysis.md). Shared logic: content/chemistry/lib/electrolysis.ts.
import { defineTemplate } from "@/features/content/template";
import { el3 } from "../../../lib/electrolysis";

export default defineTemplate({
  id: "ch2-electrolysis-electrolysis-practical",
  subject: "chemistry",
  paper: 2,
  topic: "electrolysis",
  specRefs: ["1N"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "EL3: electrolysis practical (C)",
  ...el3
});
