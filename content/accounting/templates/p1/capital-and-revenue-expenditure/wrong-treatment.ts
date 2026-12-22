// CR3: effect of the wrong treatment. Shared logic: content/accounting/lib/expenditure.ts.
import { defineTemplate } from "@/features/content/template";
import { cr3 } from "../../../lib/expenditure";

export default defineTemplate({
  id: "ac1-capital-and-revenue-expenditure-wrong-treatment",
  subject: "accounting",
  paper: 1,
  topic: "capital-and-revenue-expenditure",
  specRefs: ["2K"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "CR3: effect of the wrong treatment",
  ...cr3
});
