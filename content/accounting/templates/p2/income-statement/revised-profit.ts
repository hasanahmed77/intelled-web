// IS3: corrected profit. Shared logic: content/accounting/lib/final.ts.
import { defineTemplate } from "@/features/content/template";
import { is3 } from "../../../lib/final";

export default defineTemplate({
  id: "ac2-income-statement-revised-profit",
  subject: "accounting",
  paper: 2,
  topic: "income-statement",
  specRefs: ["4A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "IS3: corrected profit",
  ...is3
});
