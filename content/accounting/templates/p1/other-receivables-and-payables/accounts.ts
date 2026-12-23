// OR3: expense and income accounts. Shared logic: content/accounting/lib/accruals.ts.
import { defineTemplate } from "@/features/content/template";
import { or3 } from "../../../lib/accruals";

export default defineTemplate({
  id: "ac1-other-receivables-and-payables-accounts",
  subject: "accounting",
  paper: 1,
  topic: "other-receivables-and-payables",
  specRefs: ["2S"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "OR3: expense and income accounts",
  ...or3
});
