// CR2: total capital and revenue expenditure. Shared logic: content/accounting/lib/expenditure.ts.
import { defineTemplate } from "@/features/content/template";
import { cr2 } from "../../../lib/expenditure";

export default defineTemplate({
  id: "ac1-capital-and-revenue-expenditure-totals",
  subject: "accounting",
  paper: 1,
  topic: "capital-and-revenue-expenditure",
  specRefs: ["2J"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "CR2: total capital and revenue expenditure",
  ...cr2
});
