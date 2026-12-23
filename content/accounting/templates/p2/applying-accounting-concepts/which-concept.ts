// AC1: which concept, and why. Shared logic: content/accounting/lib/period.ts.
import { defineTemplate } from "@/features/content/template";
import { ac1 } from "../../../lib/period";

export default defineTemplate({
  id: "ac2-applying-accounting-concepts-which-concept",
  subject: "accounting",
  paper: 2,
  topic: "applying-accounting-concepts",
  specRefs: ["5A"],
  difficulties: ["easy", "medium", "hard"],
  status: "approved",
  modelledOn: "AC1: which concept, and why",
  ...ac1
});
