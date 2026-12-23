// MD7: observations heating nitrates, constant mass, hazards, Ar of a metal from the total gas volume. Shared logic: content/ial-chemistry/lib/quant2.ts.
import { defineTemplate } from "@/features/content/template";
import { md7 } from "../../../lib/quant2";

export default defineTemplate({
  id: "ich6-quant-heating-gases",
  subject: "ial-chemistry",
  paper: 6,
  topic: "quantitative-practicals-ii",
  specRefs: ["6B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MD7: observations heating nitrates, constant mass, hazards, Ar of a metal from the total gas volume",
  ...md7
});
