// ID2: work out the provision. Shared logic: content/accounting/lib/debts.ts.
import { defineTemplate } from "@/features/content/template";
import { id2 } from "../../../lib/debts";

export default defineTemplate({
  id: "ac1-irrecoverable-debts-provision",
  subject: "accounting",
  paper: 1,
  topic: "irrecoverable-debts",
  specRefs: ["2Q"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "ID2: work out the provision",
  ...id2
});
