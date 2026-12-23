// MS1: molecular ion, fragment formulae with charge, which isomer gives a peak, molecular formula from combustion and M+. Shared logic: content/ial-chemistry/lib/spectra.ts.
import { defineTemplate } from "@/features/content/template";
import { ms1 } from "../../../lib/spectra";

export default defineTemplate({
  id: "ich2-spectra-mass-spectra",
  subject: "ial-chemistry",
  paper: 2,
  topic: "mass-spectra-and-ir",
  specRefs: ["2L"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MS1: molecular ion, fragment formulae with charge, which isomer gives a peak, molecular formula from combustion and M+",
  ...ms1
});
