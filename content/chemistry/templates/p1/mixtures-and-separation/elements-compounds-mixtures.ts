// MS1: elements, compounds and mixtures; purity from melting points (pattern catalogue: mixtures-and-separation.md). Shared logic: content/chemistry/lib/mixtures-and-separation.ts.
import { defineTemplate } from "@/features/content/template";
import { ms1 } from "../../../lib/mixtures-and-separation";

export default defineTemplate({
  id: "ch1-mixtures-and-separation-elements-compounds-mixtures",
  subject: "chemistry",
  paper: 1,
  topic: "mixtures-and-separation",
  specRefs: ["1C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MS1: elements, compounds and mixtures; purity from melting points",
  ...ms1
});
