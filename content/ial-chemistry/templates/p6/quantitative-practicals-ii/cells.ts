// MD8: E cell from two half-cells, salt bridges, what is needed for an accurate E cell, the negative electrode over time. Shared logic: content/ial-chemistry/lib/quant2.ts.
import { defineTemplate } from "@/features/content/template";
import { md8 } from "../../../lib/quant2";

export default defineTemplate({
  id: "ich6-quant-cells",
  subject: "ial-chemistry",
  paper: 6,
  topic: "quantitative-practicals-ii",
  specRefs: ["6B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MD8: E cell from two half-cells, salt bridges, what is needed for an accurate E cell, the negative electrode over time",
  ...md8
});
