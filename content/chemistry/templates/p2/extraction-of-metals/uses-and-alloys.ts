// EX2: uses of metals and alloys (C) (pattern catalogue: extraction-of-metals.md). Shared logic: content/chemistry/lib/extraction-of-metals.ts.
import { defineTemplate } from "@/features/content/template";
import { ex2 } from "../../../lib/extraction-of-metals";

export default defineTemplate({
  id: "ch2-extraction-of-metals-uses-and-alloys",
  subject: "chemistry",
  paper: 2,
  topic: "extraction-of-metals",
  specRefs: ["2G"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "EX2: uses of metals and alloys (C)",
  ...ex2
});
