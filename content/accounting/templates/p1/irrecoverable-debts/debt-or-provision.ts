// ID1: irrecoverable debt or provision?. Shared logic: content/accounting/lib/debts.ts.
import { defineTemplate } from "@/features/content/template";
import { id1 } from "../../../lib/debts";

export default defineTemplate({
  id: "ac1-irrecoverable-debts-debt-or-provision",
  subject: "accounting",
  paper: 1,
  topic: "irrecoverable-debts",
  specRefs: ["2P"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "ID1: irrecoverable debt or provision?",
  ...id1
});
