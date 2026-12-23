// TF2: observations for functional group tests, every positive result for a compound, which compound fits three results. Shared logic: content/ial-chemistry/lib/qual1.ts.
import { defineTemplate } from "@/features/content/template";
import { tf2 } from "../../../lib/qual1";

export default defineTemplate({
  id: "ich3-qual-organic-tests",
  subject: "ial-chemistry",
  paper: 3,
  topic: "qualitative-tests-i",
  specRefs: ["3B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "TF2: observations for functional group tests, every positive result for a compound, which compound fits three results",
  ...tf2
});
