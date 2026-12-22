// AC1: dichromate colour, classifying alcohols, products by distillation or reflux, tests and oxidation equations with [O]. Shared logic: content/ial-chemistry/lib/alcohols.ts.
import { defineTemplate } from "@/features/content/template";
import { ac1 } from "../../../lib/alcohols";

export default defineTemplate({
  id: "ich2-alcohols-oxidation-tests",
  subject: "ial-chemistry",
  paper: 2,
  topic: "alcohols",
  specRefs: ["2K"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AC1: dichromate colour, classifying alcohols, products by distillation or reflux, tests and oxidation equations with [O]",
  ...ac1
});
