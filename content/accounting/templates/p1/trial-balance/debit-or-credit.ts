// TB1: debit or credit balance?. Shared logic: content/accounting/lib/trial.ts.
import { defineTemplate } from "@/features/content/template";
import { tb1 } from "../../../lib/trial";

export default defineTemplate({
  id: "ac1-trial-balance-debit-or-credit",
  subject: "accounting",
  paper: 1,
  topic: "trial-balance",
  specRefs: ["3B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "TB1: debit or credit balance?",
  ...tb1
});
