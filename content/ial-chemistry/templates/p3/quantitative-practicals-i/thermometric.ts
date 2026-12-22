// MD4: end point from extrapolated lines, why extrapolate, concentration from the end point, enthalpy of neutralisation. Shared logic: content/ial-chemistry/lib/quant1.ts.
import { defineTemplate } from "@/features/content/template";
import { md4 } from "../../../lib/quant1";

export default defineTemplate({
  id: "ich3-quant-thermometric",
  subject: "ial-chemistry",
  paper: 3,
  topic: "quantitative-practicals-i",
  specRefs: ["3C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MD4: end point from extrapolated lines, why extrapolate, concentration from the end point, enthalpy of neutralisation",
  ...md4
});
