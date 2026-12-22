// MS3: chromatography and Rf values (pattern catalogue: mixtures-and-separation.md). Shared logic: content/chemistry/lib/mixtures-and-separation.ts.
import { defineTemplate } from "@/features/content/template";
import { ms3 } from "../../../lib/mixtures-and-separation";

export default defineTemplate({
  id: "ch2-mixtures-and-separation-chromatography",
  subject: "chemistry",
  paper: 2,
  topic: "mixtures-and-separation",
  specRefs: ["1D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MS3: chromatography and Rf values",
  ...ms3
});
