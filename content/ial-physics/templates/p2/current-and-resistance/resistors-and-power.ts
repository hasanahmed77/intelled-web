// CR2: series and parallel resistors, power. Shared logic: content/ial-physics/lib/current.ts.
import { defineTemplate } from "@/features/content/template";
import { cr2 } from "../../../lib/current";

export default defineTemplate({
  id: "iph2-current-and-resistance-resistors-and-power",
  subject: "ial-physics",
  paper: 2,
  topic: "current-and-resistance",
  specRefs: ["2F"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "CR2: series and parallel resistors, power",
  ...cr2
});
