// CR1: capital or revenue?. Shared logic: content/accounting/lib/expenditure.ts.
import { defineTemplate } from "@/features/content/template";
import { cr1 } from "../../../lib/expenditure";

export default defineTemplate({
  id: "ac1-capital-and-revenue-expenditure-classify",
  subject: "accounting",
  paper: 1,
  topic: "capital-and-revenue-expenditure",
  specRefs: ["2J"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "CR1: capital or revenue?",
  ...cr1
});
