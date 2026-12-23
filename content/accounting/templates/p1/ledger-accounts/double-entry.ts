// LA2: double entry. Shared logic: content/accounting/lib/ledgers.ts.
import { defineTemplate } from "@/features/content/template";
import { la2 } from "../../../lib/ledgers";

export default defineTemplate({
  id: "ac1-ledger-accounts-double-entry",
  subject: "accounting",
  paper: 1,
  topic: "ledger-accounts",
  specRefs: ["2I"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "LA2: double entry",
  ...la2
});
