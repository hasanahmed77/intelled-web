// AS1: protons, neutrons and electrons in atoms and ions; isotopes. Shared logic: content/ial-chemistry/lib/atomic.ts.
import { defineTemplate } from "@/features/content/template";
import { as1 } from "../../../lib/atomic";

export default defineTemplate({
  id: "ich1-atomic-particles",
  subject: "ial-chemistry",
  paper: 1,
  topic: "atomic-structure",
  specRefs: ["1D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AS1: protons, neutrons and electrons in atoms and ions; isotopes",
  ...as1
});
