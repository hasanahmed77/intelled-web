// MD2: heating to constant mass, loose lids, molar mass from a gas volume, low gas volumes, composition of a mixture from mass loss. Shared logic: content/ial-chemistry/lib/quant1.ts.
import { defineTemplate } from "@/features/content/template";
import { md2 } from "../../../lib/quant1";

export default defineTemplate({
  id: "ich3-quant-mass-gas",
  subject: "ial-chemistry",
  paper: 3,
  topic: "quantitative-practicals-i",
  specRefs: ["3C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MD2: heating to constant mass, loose lids, molar mass from a gas volume, low gas volumes, composition of a mixture from mass loss",
  ...md2
});
