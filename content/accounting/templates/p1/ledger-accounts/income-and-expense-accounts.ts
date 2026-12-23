// LA4: accounts closed to the income statement. Shared logic: content/accounting/lib/ledgers.ts.
import { defineTemplate } from "@/features/content/template";
import { la4 } from "../../../lib/ledgers";

export default defineTemplate({
  id: "ac1-ledger-accounts-income-and-expense-accounts",
  subject: "accounting",
  paper: 1,
  topic: "ledger-accounts",
  specRefs: ["2I"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "LA4: accounts closed to the income statement",
  ...la4
});
