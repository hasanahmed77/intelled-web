// CA1: which side of the control account?. Shared logic: content/accounting/lib/control.ts.
import { defineTemplate } from "@/features/content/template";
import { ca1 } from "../../../lib/control";

export default defineTemplate({
  id: "ac1-control-accounts-which-side",
  subject: "accounting",
  paper: 1,
  topic: "control-accounts",
  specRefs: ["3D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "CA1: which side of the control account?",
  ...ca1
});
