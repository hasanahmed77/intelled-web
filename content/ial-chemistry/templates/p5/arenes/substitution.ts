// AR2: reagents for nitration, halogenation and Friedel-Crafts, the electrophile and its formation, mechanism stages, yield. Shared logic: content/ial-chemistry/lib/arenes.ts.
import { defineTemplate } from "@/features/content/template";
import { ar2 } from "../../../lib/arenes";

export default defineTemplate({
  id: "ich5-arenes-substitution",
  subject: "ial-chemistry",
  paper: 5,
  topic: "arenes",
  specRefs: ["5F"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AR2: reagents for nitration, halogenation and Friedel-Crafts, the electrophile and its formation, mechanism stages, yield",
  ...ar2
});
