// IL2: solve by changing every log to one base (pattern catalogue: logarithms.md). Shared logic: content/further-pure/lib/logs.ts.
import { defineTemplate } from "@/features/content/template";
import { il2 } from "../../../lib/logs";

export default defineTemplate({
  id: "fp2-logarithms-change-of-base",
  subject: "further-pure",
  paper: 2,
  topic: "logarithms",
  specRefs: ["1B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "IL2: solve by changing every log to one base",
  ...il2
});
