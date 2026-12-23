// EP3: sign of total entropy and K from E cell, K from ln K = nFE/RT, total entropy from E cell, effect of concentration on E. Shared logic: content/ial-chemistry/lib/electrodes.ts.
import { defineTemplate } from "@/features/content/template";
import { ep3 } from "../../../lib/electrodes";

export default defineTemplate({
  id: "ich5-electrodes-entropy-k",
  subject: "ial-chemistry",
  paper: 5,
  topic: "electrode-potentials",
  specRefs: ["5A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "EP3: sign of total entropy and K from E cell, K from ln K = nFE/RT, total entropy from E cell, effect of concentration on E",
  ...ep3
});
