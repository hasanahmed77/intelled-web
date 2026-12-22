// OR2: the figure for the income statement. Shared logic: content/accounting/lib/accruals.ts.
import { defineTemplate } from "@/features/content/template";
import { or2 } from "../../../lib/accruals";

export default defineTemplate({
  id: "ac1-other-receivables-and-payables-income-statement-figure",
  subject: "accounting",
  paper: 1,
  topic: "other-receivables-and-payables",
  specRefs: ["2S"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "OR2: the figure for the income statement",
  ...or2
});
