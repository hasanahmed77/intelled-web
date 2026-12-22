// GA3: carbon dioxide and climate (pattern catalogue: gases-in-the-atmosphere.md). Shared logic: content/chemistry/lib/gases-in-the-atmosphere.ts.
import { defineTemplate } from "@/features/content/template";
import { ga3 } from "../../../lib/gases-in-the-atmosphere";

export default defineTemplate({
  id: "ch1-gases-in-the-atmosphere-carbon-dioxide-and-climate",
  subject: "chemistry",
  paper: 1,
  topic: "gases-in-the-atmosphere",
  specRefs: ["2E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "GA3: carbon dioxide and climate",
  ...ga3
});
