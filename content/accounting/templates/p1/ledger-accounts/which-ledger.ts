// LA1: which ledger?. Shared logic: content/accounting/lib/ledgers.ts.
import { defineTemplate } from "@/features/content/template";
import { la1 } from "../../../lib/ledgers";

export default defineTemplate({
  id: "ac1-ledger-accounts-which-ledger",
  subject: "accounting",
  paper: 1,
  topic: "ledger-accounts",
  specRefs: ["2H"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "LA1: which ledger?",
  ...la1
});
