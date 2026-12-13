// IL1: evaluate a log, or find an unknown base or argument (pattern catalogue: logarithms.md). Shared logic: content/further-pure/lib/logs.ts.
import { defineTemplate } from "@/features/content/template";
import { il1 } from "../../../lib/logs";

export default defineTemplate({
  id: "fp1-logarithms-evaluate",
  subject: "further-pure",
  paper: 1,
  topic: "logarithms",
  specRefs: ["1B"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "IL1: evaluate a log, or find an unknown base or argument",
  ...il1
});
