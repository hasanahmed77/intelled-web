// CA2: prepare a control account. Shared logic: content/accounting/lib/control.ts.
import { defineTemplate } from "@/features/content/template";
import { ca2 } from "../../../lib/control";

export default defineTemplate({
  id: "ac1-control-accounts-prepare",
  subject: "accounting",
  paper: 1,
  topic: "control-accounts",
  specRefs: ["3D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "CA2: prepare a control account",
  ...ca2
});
