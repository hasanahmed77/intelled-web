// TR1: colours of vanadium and chromium species, the zinc reduction sequence, redox or not, mass of zinc for a reduction. Shared logic: content/ial-chemistry/lib/trx.ts.
import { defineTemplate } from "@/features/content/template";
import { tr1 } from "../../../lib/trx";

export default defineTemplate({
  id: "ich5-trx-vanadium-chromium",
  subject: "ial-chemistry",
  paper: 5,
  topic: "transition-metal-reactions",
  specRefs: ["5D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "TR1: colours of vanadium and chromium species, the zinc reduction sequence, redox or not, mass of zinc for a reduction",
  ...tr1
});
