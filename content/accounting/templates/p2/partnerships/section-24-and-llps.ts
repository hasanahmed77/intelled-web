// PA2: Section 24, and limited liability partnerships. Shared logic: content/accounting/lib/partners.ts.
import { defineTemplate } from "@/features/content/template";
import { pa2 } from "../../../lib/partners";

export default defineTemplate({
  id: "ac2-partnerships-section-24-and-llps",
  subject: "accounting",
  paper: 2,
  topic: "partnerships",
  specRefs: ["4C"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "PA2: Section 24, and limited liability partnerships",
  ...pa2
});
