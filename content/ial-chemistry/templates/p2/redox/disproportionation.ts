// RC2: identify disproportionation; oxidation numbers before and after, and why it is disproportionation. Shared logic: content/ial-chemistry/lib/redox.ts.
import { defineTemplate } from "@/features/content/template";
import { rc2 } from "../../../lib/redox";

export default defineTemplate({
  id: "ich2-redox-disproportionation",
  subject: "ial-chemistry",
  paper: 2,
  topic: "redox",
  specRefs: ["2D"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "RC2: identify disproportionation; oxidation numbers before and after, and why it is disproportionation",
  ...rc2
});
