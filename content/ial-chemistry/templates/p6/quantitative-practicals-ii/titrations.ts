// MD5: starch timing and colour, indicator from pH ranges, percentage of copper in brass, Ka from half-neutralisation. Shared logic: content/ial-chemistry/lib/quant2.ts.
import { defineTemplate } from "@/features/content/template";
import { md5 } from "../../../lib/quant2";

export default defineTemplate({
  id: "ich6-quant-titrations",
  subject: "ial-chemistry",
  paper: 6,
  topic: "quantitative-practicals-ii",
  specRefs: ["6B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MD5: starch timing and colour, indicator from pH ranges, percentage of copper in brass, Ka from half-neutralisation",
  ...md5
});
