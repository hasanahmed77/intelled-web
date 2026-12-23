// AC3: put the figure right. Shared logic: content/accounting/lib/period.ts.
import { defineTemplate } from "@/features/content/template";
import { ac3 } from "../../../lib/period";

export default defineTemplate({
  id: "ac2-applying-accounting-concepts-put-it-right",
  subject: "accounting",
  paper: 2,
  topic: "applying-accounting-concepts",
  specRefs: ["5A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AC3: put the figure right",
  ...ac3
});
