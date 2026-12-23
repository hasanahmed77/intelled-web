// AR3: phenol with bromine water, why phenol is more reactive than benzene, phenol compared with an alkene. Shared logic: content/ial-chemistry/lib/arenes.ts.
import { defineTemplate } from "@/features/content/template";
import { ar3 } from "../../../lib/arenes";

export default defineTemplate({
  id: "ich5-arenes-phenol",
  subject: "ial-chemistry",
  paper: 5,
  topic: "arenes",
  specRefs: ["5F"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AR3: phenol with bromine water, why phenol is more reactive than benzene, phenol compared with an alkene",
  ...ar3
});
