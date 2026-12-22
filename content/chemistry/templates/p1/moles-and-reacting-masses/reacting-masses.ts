// MR3–MR4: reacting masses and percentage yield (pattern catalogue: moles-and-reacting-masses.md). Shared logic: content/chemistry/lib/moles-and-reacting-masses.ts.
import { defineTemplate } from "@/features/content/template";
import { mr3 } from "../../../lib/moles-and-reacting-masses";

export default defineTemplate({
  id: "ch1-moles-and-reacting-masses-reacting-masses",
  subject: "chemistry",
  paper: 1,
  topic: "moles-and-reacting-masses",
  specRefs: ["1H"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "MR3–MR4: reacting masses and percentage yield",
  ...mr3
});
