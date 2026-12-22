// CT3: tests for anions and water (pattern catalogue: chemical-tests.md). Shared logic: content/chemistry/lib/chemical-tests.ts.
import { defineTemplate } from "@/features/content/template";
import { ct3 } from "../../../lib/chemical-tests";

export default defineTemplate({
  id: "ch2-chemical-tests-anion-and-water-tests",
  subject: "chemistry",
  paper: 2,
  topic: "chemical-tests",
  specRefs: ["2L"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "CT3: tests for anions and water",
  ...ct3
});
