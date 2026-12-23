// HL2: ΔH from mean bond enthalpies, an unknown bond enthalpy, why values differ. Shared logic: content/ial-chemistry/lib/energetics.ts.
import { defineTemplate } from "@/features/content/template";
import { minusSigns } from "../../../lib/common";
import { hl2 } from "../../../lib/energetics";

export default defineTemplate({
  id: "ich2-hess-bond-enthalpies",
  subject: "ial-chemistry",
  paper: 2,
  topic: "hess-law-and-bond-enthalpies",
  specRefs: ["2B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "HL2: ΔH from mean bond enthalpies, an unknown bond enthalpy, why values differ",
  ...minusSigns(hl2)
});
