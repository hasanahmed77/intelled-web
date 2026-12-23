// OR1: other receivable or other payable?. Shared logic: content/accounting/lib/accruals.ts.
import { defineTemplate } from "@/features/content/template";
import { or1 } from "../../../lib/accruals";

export default defineTemplate({
  id: "ac1-other-receivables-and-payables-classify",
  subject: "accounting",
  paper: 1,
  topic: "other-receivables-and-payables",
  specRefs: ["2R"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "OR1: other receivable or other payable?",
  ...or1
});
