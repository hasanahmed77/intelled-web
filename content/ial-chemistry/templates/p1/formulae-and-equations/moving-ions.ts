// FE3: coloured ions moving to the electrodes, and the experiment that shows it. Shared logic: content/ial-chemistry/lib/equations.ts.
import { defineTemplate } from "@/features/content/template";
import { fe3 } from "../../../lib/equations";

export default defineTemplate({
  id: "ich1-equations-moving-ions",
  subject: "ial-chemistry",
  paper: 1,
  topic: "formulae-and-equations",
  specRefs: ["1A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "FE3: coloured ions moving to the electrodes, and the experiment that shows it",
  ...fe3
});
