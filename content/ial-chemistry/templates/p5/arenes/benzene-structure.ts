// AR1: orbital overlap and delocalised electrons, evidence against the Kekule structure, stabilisation from hydrogenation enthalpies. Shared logic: content/ial-chemistry/lib/arenes.ts.
import { defineTemplate } from "@/features/content/template";
import { ar1 } from "../../../lib/arenes";

export default defineTemplate({
  id: "ich5-arenes-benzene-structure",
  subject: "ial-chemistry",
  paper: 5,
  topic: "arenes",
  specRefs: ["5F"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AR1: orbital overlap and delocalised electrons, evidence against the Kekule structure, stabilisation from hydrogenation enthalpies",
  ...ar1
});
