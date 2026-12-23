// BR3: bank reconciliation statement. Shared logic: content/accounting/lib/bankrec.ts.
import { defineTemplate } from "@/features/content/template";
import { br3 } from "../../../lib/bankrec";

export default defineTemplate({
  id: "ac1-bank-reconciliation-statement",
  subject: "accounting",
  paper: 1,
  topic: "bank-reconciliation",
  specRefs: ["3I"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "BR3: bank reconciliation statement",
  ...br3
});
