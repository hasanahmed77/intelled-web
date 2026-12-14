// TI3: rewriting an equation with the identities (pattern catalogue: trig-ratios-and-identities.md). Shared logic: content/further-pure/lib/trig-identities.ts.
import { defineTemplate } from "@/features/content/template";
import { ti3 } from "../../../lib/trig-identities";

export default defineTemplate({
  id: "fp1-trig-ratios-and-identities-rewrite",
  subject: "further-pure",
  paper: 1,
  topic: "trig-ratios-and-identities",
  specRefs: ["10E", "10F"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "TI3: rewriting an equation with the identities",
  ...ti3
});
