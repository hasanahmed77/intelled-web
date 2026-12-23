// MD3: percentage uncertainty of apparatus, which apparatus is more precise, accuracy and precision, evaluating methods. Shared logic: content/ial-chemistry/lib/quant1.ts.
import { defineTemplate } from "@/features/content/template";
import { md3 } from "../../../lib/quant1";

export default defineTemplate({
  id: "ich3-quant-uncertainty",
  subject: "ial-chemistry",
  paper: 3,
  topic: "quantitative-practicals-i",
  specRefs: ["3C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MD3: percentage uncertainty of apparatus, which apparatus is more precise, accuracy and precision, evaluating methods",
  ...md3
});
