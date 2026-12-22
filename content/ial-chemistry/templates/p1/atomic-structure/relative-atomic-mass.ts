// AS2: relative atomic mass from isotope abundances, and missing abundances. Shared logic: content/ial-chemistry/lib/atomic.ts.
import { defineTemplate } from "@/features/content/template";
import { as2 } from "../../../lib/atomic";

export default defineTemplate({
  id: "ich1-atomic-relative-atomic-mass",
  subject: "ial-chemistry",
  paper: 1,
  topic: "atomic-structure",
  specRefs: ["1D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AS2: relative atomic mass from isotope abundances, and missing abundances",
  ...as2
});
