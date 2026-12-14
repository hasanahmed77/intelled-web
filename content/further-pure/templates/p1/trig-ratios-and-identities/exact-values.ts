// TI1: exact trigonometric ratios of any angle (pattern catalogue: trig-ratios-and-identities.md). Shared logic: content/further-pure/lib/trig-identities.ts.
import { defineTemplate } from "@/features/content/template";
import { ti1 } from "../../../lib/trig-identities";

export default defineTemplate({
  id: "fp1-trig-ratios-and-identities-exact-values",
  subject: "further-pure",
  paper: 1,
  topic: "trig-ratios-and-identities",
  specRefs: ["10B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "TI1: exact trigonometric ratios of any angle",
  ...ti1
});
