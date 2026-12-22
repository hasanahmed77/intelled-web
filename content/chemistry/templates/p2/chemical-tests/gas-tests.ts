// CT1: gas tests (pattern catalogue: chemical-tests.md). Shared logic: content/chemistry/lib/chemical-tests.ts.
import { defineTemplate } from "@/features/content/template";
import { ct1 } from "../../../lib/chemical-tests";

export default defineTemplate({
  id: "ch2-chemical-tests-gas-tests",
  subject: "chemistry",
  paper: 2,
  topic: "chemical-tests",
  specRefs: ["2L"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "CT1: gas tests",
  ...ct1
});
