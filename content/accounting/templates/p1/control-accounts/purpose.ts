// CA3: purpose of control accounts. Shared logic: content/accounting/lib/control.ts.
import { defineTemplate } from "@/features/content/template";
import { ca3 } from "../../../lib/control";

export default defineTemplate({
  id: "ac1-control-accounts-purpose",
  subject: "accounting",
  paper: 1,
  topic: "control-accounts",
  specRefs: ["3C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "CA3: purpose of control accounts",
  ...ca3
});
