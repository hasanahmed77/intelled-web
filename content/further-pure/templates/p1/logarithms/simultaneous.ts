// IL4: simultaneous equations with logs (pattern catalogue: logarithms.md). Shared logic: content/further-pure/lib/logs-equations.ts.
import { defineTemplate } from "@/features/content/template";
import { il4 } from "../../../lib/logs-equations";

export default defineTemplate({
  id: "fp1-logarithms-simultaneous",
  subject: "further-pure",
  paper: 1,
  topic: "logarithms",
  specRefs: ["1B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "IL4: simultaneous equations with logs",
  ...il4
});
