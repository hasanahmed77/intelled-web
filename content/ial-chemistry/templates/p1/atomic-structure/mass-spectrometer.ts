// AS3: mass spectrometer stages, deflection, 2+ ions and diatomic molecular-ion peaks. Shared logic: content/ial-chemistry/lib/atomic.ts.
import { defineTemplate } from "@/features/content/template";
import { as3 } from "../../../lib/atomic";

export default defineTemplate({
  id: "ich1-atomic-mass-spectrometer",
  subject: "ial-chemistry",
  paper: 1,
  topic: "atomic-structure",
  specRefs: ["1D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AS3: mass spectrometer stages, deflection, 2+ ions and diatomic molecular-ion peaks",
  ...as3
});
