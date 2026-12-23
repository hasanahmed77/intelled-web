// TM2: coordination number, dative bonds, shapes and angles, cis-trans and optical isomers, cisplatin, chelate effect. Shared logic: content/ial-chemistry/lib/tm.ts.
import { defineTemplate } from "@/features/content/template";
import { tm2 } from "../../../lib/tm";

export default defineTemplate({
  id: "ich5-tm-ligands-shapes",
  subject: "ial-chemistry",
  paper: 5,
  topic: "transition-metal-complexes",
  specRefs: ["5C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "TM2: coordination number, dative bonds, shapes and angles, cis-trans and optical isomers, cisplatin, chelate effect",
  ...tm2
});
