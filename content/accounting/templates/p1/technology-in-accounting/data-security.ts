// TE2: keeping data safe. Shared logic: content/accounting/lib/technology.ts.
import { defineTemplate } from "@/features/content/template";
import { te2 } from "../../../lib/technology";

export default defineTemplate({
  id: "ac1-technology-in-accounting-data-security",
  subject: "accounting",
  paper: 1,
  topic: "technology-in-accounting",
  specRefs: ["1E"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "TE2: keeping data safe",
  ...te2
});
