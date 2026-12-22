// EL2: half-equations (C) (pattern catalogue: electrolysis.md). Shared logic: content/chemistry/lib/electrolysis.ts.
import { defineTemplate } from "@/features/content/template";
import { el2 } from "../../../lib/electrolysis";

export default defineTemplate({
  id: "ch2-electrolysis-half-equations",
  subject: "chemistry",
  paper: 2,
  topic: "electrolysis",
  specRefs: ["1N"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "EL2: half-equations (C)",
  ...el2
});
