// IS2: income statement with adjustments. Shared logic: content/accounting/lib/final.ts.
import { defineTemplate } from "@/features/content/template";
import { is2 } from "../../../lib/final";

export default defineTemplate({
  id: "ac2-income-statement-with-adjustments",
  subject: "accounting",
  paper: 2,
  topic: "income-statement",
  specRefs: ["4A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "IS2: income statement with adjustments",
  ...is2
});
