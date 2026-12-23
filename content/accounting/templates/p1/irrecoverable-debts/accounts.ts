// ID3: the accounts for both. Shared logic: content/accounting/lib/debts.ts.
import { defineTemplate } from "@/features/content/template";
import { id3 } from "../../../lib/debts";

export default defineTemplate({
  id: "ac1-irrecoverable-debts-accounts",
  subject: "accounting",
  paper: 1,
  topic: "irrecoverable-debts",
  specRefs: ["2Q"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "ID3: the accounts for both",
  ...id3
});
