// MD1: end-point colours, effect of rinsing apparatus, mean of concordant titres, water of crystallisation by titration. Shared logic: content/ial-chemistry/lib/quant1.ts.
import { defineTemplate } from "@/features/content/template";
import { md1 } from "../../../lib/quant1";

export default defineTemplate({
  id: "ich3-quant-titrations",
  subject: "ial-chemistry",
  paper: 3,
  topic: "quantitative-practicals-i",
  specRefs: ["3C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MD1: end-point colours, effect of rinsing apparatus, mean of concordant titres, water of crystallisation by titration",
  ...md1
});
