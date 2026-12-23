// BR1: purpose and terms. Shared logic: content/accounting/lib/bankrec.ts.
import { defineTemplate } from "@/features/content/template";
import { br1 } from "../../../lib/bankrec";

export default defineTemplate({
  id: "ac1-bank-reconciliation-terms-and-purpose",
  subject: "accounting",
  paper: 1,
  topic: "bank-reconciliation",
  specRefs: ["3H"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "BR1: purpose and terms",
  ...br1
});
