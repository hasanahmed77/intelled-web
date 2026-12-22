// EX1: extraction methods (C) (pattern catalogue: extraction-of-metals.md). Shared logic: content/chemistry/lib/extraction-of-metals.ts.
import { defineTemplate } from "@/features/content/template";
import { ex1 } from "../../../lib/extraction-of-metals";

export default defineTemplate({
  id: "ch2-extraction-of-metals-extraction-methods",
  subject: "chemistry",
  paper: 2,
  topic: "extraction-of-metals",
  specRefs: ["2G"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "EX1: extraction methods (C)",
  ...ex1
});
