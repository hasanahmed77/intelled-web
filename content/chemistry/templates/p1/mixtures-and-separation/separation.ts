// MS2: choosing and using separation methods (pattern catalogue: mixtures-and-separation.md). Shared logic: content/chemistry/lib/mixtures-and-separation.ts.
import { defineTemplate } from "@/features/content/template";
import { ms2 } from "../../../lib/mixtures-and-separation";

export default defineTemplate({
  id: "ch1-mixtures-and-separation-separation",
  subject: "chemistry",
  paper: 1,
  topic: "mixtures-and-separation",
  specRefs: ["1D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MS2: choosing and using separation methods",
  ...ms2
});
