// IR2: credit sales and purchases from control accounts. Shared logic: content/accounting/lib/incomplete.ts.
import { defineTemplate } from "@/features/content/template";
import { ir2 } from "../../../lib/incomplete";

export default defineTemplate({
  id: "ac2-incomplete-records-credit-sales-and-purchases",
  subject: "accounting",
  paper: 2,
  topic: "incomplete-records",
  specRefs: ["4I"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "IR2: credit sales and purchases from control accounts",
  ...ir2
});
