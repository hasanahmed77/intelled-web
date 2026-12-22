// LA3: a customer's or supplier's account. Shared logic: content/accounting/lib/ledgers.ts.
import { defineTemplate } from "@/features/content/template";
import { la3 } from "../../../lib/ledgers";

export default defineTemplate({
  id: "ac1-ledger-accounts-personal-accounts",
  subject: "accounting",
  paper: 1,
  topic: "ledger-accounts",
  specRefs: ["2I"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "LA3: a customer's or supplier's account",
  ...la3
});
