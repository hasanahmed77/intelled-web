// HL1: ΔH from enthalpies of formation, ΔfH from enthalpies of combustion. Shared logic: content/ial-chemistry/lib/energetics.ts.
import { defineTemplate } from "@/features/content/template";
import { hl1 } from "../../../lib/energetics";

export default defineTemplate({
  id: "ich2-hess-hess-cycles",
  subject: "ial-chemistry",
  paper: 2,
  topic: "hess-law-and-bond-enthalpies",
  specRefs: ["2B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "HL1: ΔH from enthalpies of formation, ΔfH from enthalpies of combustion",
  ...hl1
});
