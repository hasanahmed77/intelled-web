// PT5: recrystallisation steps and reasons, solvent choice, impure melting behaviour, steam distillation. Shared logic: content/ial-chemistry/lib/prep2.ts.
import { defineTemplate } from "@/features/content/template";
import { pt5 } from "../../../lib/prep2";

export default defineTemplate({
  id: "ich6-prep-purification",
  subject: "ial-chemistry",
  paper: 6,
  topic: "preparations-ii",
  specRefs: ["6C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "PT5: recrystallisation steps and reasons, solvent choice, impure melting behaviour, steam distillation",
  ...pt5
});
