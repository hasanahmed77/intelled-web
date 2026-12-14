// TI2: exact values from one given ratio, with the quadrant (pattern catalogue: trig-ratios-and-identities.md). Shared logic: content/further-pure/lib/trig-identities.ts.
import { defineTemplate } from "@/features/content/template";
import { ti2 } from "../../../lib/trig-identities";

export default defineTemplate({
  id: "fp1-trig-ratios-and-identities-from-one-ratio",
  subject: "further-pure",
  paper: 1,
  topic: "trig-ratios-and-identities",
  specRefs: ["10E", "10F"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "TI2: exact values from one given ratio, with the quadrant",
  ...ti2
});
