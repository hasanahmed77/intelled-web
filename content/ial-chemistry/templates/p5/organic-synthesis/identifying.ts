// OS2: empirical formula from percentages, which test or data tells two isomers apart, test results for a compound. Shared logic: content/ial-chemistry/lib/synthesis.ts.
import { defineTemplate } from "@/features/content/template";
import { os2 } from "../../../lib/synthesis";

export default defineTemplate({
  id: "ich5-synth-identifying",
  subject: "ial-chemistry",
  paper: 5,
  topic: "organic-synthesis",
  specRefs: ["5H"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "OS2: empirical formula from percentages, which test or data tells two isomers apart, test results for a compound",
  ...os2
});
