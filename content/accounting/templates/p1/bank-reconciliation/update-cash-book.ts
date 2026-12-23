// BR2: update the cash book. Shared logic: content/accounting/lib/bankrec.ts.
import { defineTemplate } from "@/features/content/template";
import { br2 } from "../../../lib/bankrec";

export default defineTemplate({
  id: "ac1-bank-reconciliation-update-cash-book",
  subject: "accounting",
  paper: 1,
  topic: "bank-reconciliation",
  specRefs: ["3H"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "BR2: update the cash book",
  ...br2
});
